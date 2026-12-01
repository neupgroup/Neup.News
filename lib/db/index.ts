import { Prisma, prisma } from '@neup/core/database/prisma';
import { getAccountBasics } from '@neup/logica/account/lookup';
import type { ArticleView, Source } from '@/types';
import { extractDescription } from '@/lib/news-content';
import { normalizeNonbreakingSpaces } from '@/lib/news-content/normalize';

const articleInclude = Prisma.validator<Prisma.ArticleInclude>()({
  variations: { orderBy: [{ language: 'asc' }, { lastUpdated: 'desc' }] },
  tags: { include: { tag: true } },
});

type ArticleRecord = Prisma.ArticleGetPayload<{ include: typeof articleInclude }>;
type AuthorRecord = { id: string; type: string; neupId: string | null; displayName: string | null; displayImage: string | null };

// Normalize tag names before saving them to the shared tag table.
function normalizeTagName(tag: string) {
  return tag.trim().split(/\s+/).filter(Boolean).map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(' ');
}

// Convert titles and tags to lowercase, hyphen-separated slugs.
function slugify(value: string) {
  return value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'article';
}

// Parse either a UUID or the canonical slug--UUID article route value.
function getArticleId(slugOrId: string) {
  const separator = slugOrId.lastIndexOf('--');
  return separator < 0 ? slugOrId : slugOrId.slice(separator + 2);
}

// Select the original-language variation, falling back to the first available translation.
function getOriginalVariation(record: ArticleRecord) {
  return record.variations.find(variation => variation.language === record.originalLanguage) ?? record.variations[0];
}

// Convert the normalized article record into the legacy view shape used by current UI and API clients.
function toArticleView(record: ArticleRecord, author?: ArticleView['author']): ArticleView | null {
  const variation = getOriginalVariation(record);
  if (!variation) return null;

  return {
    slug: `${variation.slug}--${record.id}`,
    title: variation.title,
    excerpt: variation.excerpt,
    summary: variation.summary,
    content: variation.content,
    tags: record.tags.map(articleTag => articleTag.tag.name),
    language: variation.language,
    accountId: record.accountId,
    publishedOn: variation.publishedOn ?? undefined,
    lastUpdated: record.lastUpdated,
    featuredImage: record.featuredImage ?? undefined,
    status: record.status,
    author,
  };
}

// Load account display details for article authors.
async function getAuthorsByIds(accountIds: string[]) {
  if (accountIds.length === 0) return new Map<string, AuthorRecord>();
  const accounts = await prisma.account.findMany({
    where: { id: { in: accountIds } },
    select: { id: true, type: true, neupId: true, displayName: true, displayImage: true },
  });

  const authors = new Map(accounts.map(account => [account.id, account]));
  const remoteAuthors = await Promise.all(accountIds.map(async accountId => {
    try {
      const response = await getAccountBasics({
        accountId,
        fields: ['accountType', 'displayName', 'displayImage', 'neupid'],
      });
      if (!response.ok || !response.body.success) return null;

      const profile = response.body;
      const existing = authors.get(accountId);
      const accountType = profile.accountType?.trim() || existing?.type;
      if (!accountType) return null;

      const author = {
        id: accountId,
        type: accountType,
        neupId: profile.neupid?.trim() || existing?.neupId || null,
        displayName: profile.displayName?.trim() || existing?.displayName || null,
        displayImage: profile.displayImage?.trim() || existing?.displayImage || null,
      };
      authors.set(accountId, author);

      await prisma.account.upsert({
        where: { id: accountId },
        create: {
          ...author,
          status: 'active',
        },
        update: {
          type: author.type,
          neupId: author.neupId,
          displayName: author.displayName,
          displayImage: author.displayImage,
        },
      });

      return author;
    } catch {
      return null;
    }
  }));

  for (const author of remoteAuthors) {
    if (author) authors.set(author.id, author);
  }
  return authors;
}

// Shape a stored account record for article views.
function toAuthor(account: AuthorRecord | undefined, accountId: string | null | undefined) {
  if (!accountId) return undefined;
  return {
    id: accountId,
    name: account?.displayName || 'Unknown Author',
    avatarUrl: account?.displayImage || '',
    accountType: account?.type || null,
    neupId: account?.neupId || null,
  };
}

// Convert article records and optionally attach account profile details.
async function mapArticles(records: ArticleRecord[], includeAuthors = false) {
  const authors = includeAuthors ? await getAuthorsByIds([...new Set(records.map(record => record.accountId))]) : null;
  return records.map(record => toArticleView(record, authors ? toAuthor(authors.get(record.accountId), record.accountId) : undefined))
    .filter((article): article is ArticleView => article !== null);
}

// Replace an article's tag links and create missing tag names.
async function setArticleTags(tx: Prisma.TransactionClient, articleId: string, tags: string[]) {
  await tx.articleTag.deleteMany({ where: { articleId } });
  const names = [...new Set(tags.map(normalizeTagName).filter(Boolean))];
  for (const name of names) {
    const tag = await tx.tag.upsert({ where: { name }, update: {}, create: { name }, select: { id: true } });
    await tx.articleTag.create({ data: { articleId, tagId: tag.id } });
  }
}

// Load articles with their translations and tags.
export async function listArticles() {
  return mapArticles(await prisma.article.findMany({ where: { status: 'published' }, include: articleInclude, orderBy: { lastUpdated: 'desc' } }), true);
}

// Load the most recently updated articles.
export async function listRecentArticles(limit = 10) {
  return mapArticles(await prisma.article.findMany({ where: { status: 'published' }, include: articleInclude, orderBy: { lastUpdated: 'desc' }, take: limit }), true);
}

// Return a bounded article management feed with optional publication-state filtering.
export async function listManagedArticles(filters: { status?: 'published' | 'draft'; limit: number; offset: number }) {
  return mapArticles(await prisma.article.findMany({
    where: filters.status ? { status: filters.status } : undefined,
    include: articleInclude,
    orderBy: { lastUpdated: 'desc' },
    take: filters.limit,
    skip: filters.offset,
  }), true);
}

// Load an article by UUID or canonical slug and UUID.
export async function getArticleBySlug(slugOrId: string, includeAuthor = false) {
  const id = getArticleId(slugOrId);
  const record = await prisma.article.findUnique({ where: { id }, include: articleInclude });
  if (!record) return null;
  const article = (await mapArticles([record], includeAuthor))[0] ?? null;
  if (article && slugOrId.includes('--') && article.slug !== slugOrId) return null;
  return article;
}

// Load an article by UUID or canonical slug and UUID.
// Load an article without changing its data; view counts are not part of the new schema.
export async function getArticleBySlugForView(slug: string) {
  const article = await getArticleBySlug(slug, true);
  return article?.status === 'published' ? article : null;
}

// Filter articles by the legacy category route; categories are no longer stored in this schema.
export async function listArticlesByCategory(category: string, includeAuthors = true) {
  return listArticlesByTag(category, includeAuthors);
}

// Filter articles by tag name.
export async function listArticlesByTag(tag: string, includeAuthors = true) {
  const name = normalizeTagName(tag);
  const records = await prisma.article.findMany({
    where: { status: 'published', tags: { some: { tag: { name: { equals: name, mode: 'insensitive' } } } } },
    include: articleInclude,
    orderBy: { lastUpdated: 'desc' },
  });
  return mapArticles(records, includeAuthors);
}

// Filter articles by the account that owns them.
export async function listArticlesByAccount(accountId: string, filters?: { category?: string | null; tag?: string | null }) {
  const topic = filters?.tag ?? filters?.category;
  const records = await prisma.article.findMany({
    where: {
      accountId,
      status: 'published',
      ...(topic ? { tags: { some: { tag: { name: { equals: normalizeTagName(topic), mode: 'insensitive' } } } } } : {}),
    },
    include: articleInclude,
    orderBy: { lastUpdated: 'desc' },
  });
  return mapArticles(records, true);
}

// Filter articles owned by an account, retaining the legacy route signature.
export async function listArticlesByUser(accountId: string, includeAuthors = true) {
  const records = await prisma.article.findMany({
    where: { accountId, status: 'published' },
    include: articleInclude,
    orderBy: { lastUpdated: 'desc' },
  });
  return mapArticles(records, includeAuthors);
}

// Filter recent published articles by account and publication time.
export async function listTrendingArticles(filters?: { userId?: string | null; vendorId?: string | null; hours?: number; limit?: number }) {
  const since = new Date(Date.now() - (filters?.hours ?? 24) * 60 * 60 * 1000);
  const records = await prisma.article.findMany({
    where: {
      status: 'published',
      ...(filters?.vendorId ? { accountId: filters.vendorId } : filters?.userId ? { accountId: filters.userId } : {}),
      variations: { some: { status: 'published', publishedOn: { gte: since } } },
    },
    include: articleInclude,
    orderBy: { lastUpdated: 'desc' },
    take: filters?.limit ?? 20,
  });
  return mapArticles(records, true);
}

// Create an article, its original-language variation, tag links, and optional draft record.
export async function createArticle(input: {
  title: string;
  content: string;
  excerpt?: string | null;
  summary?: string | null;
  tags?: string[];
  accountId: string;
  featuredImage?: string | null;
  language?: string;
  publish?: boolean;
  publishedOn?: Date | null;
}) {
  const language = input.language || 'en';
  const status = input.publish ? 'published' : 'draft';
  const title = normalizeNonbreakingSpaces(input.title);
  const content = normalizeNonbreakingSpaces(input.content);
  const excerpt = input.excerpt == null ? extractDescription(content) : normalizeNonbreakingSpaces(input.excerpt);
  const summary = input.summary == null ? excerpt : normalizeNonbreakingSpaces(input.summary);
  const article = await prisma.$transaction(async tx => {
    const created = await tx.article.create({
      data: {
        accountId: input.accountId,
        featuredImage: input.featuredImage || null,
        originalLanguage: language,
        status,
      },
    });
    const variation = await tx.articleVariations.create({
      data: {
        articleId: created.id,
        language,
        title,
        slug: `${slugify(title)}-${created.id}`,
        excerpt,
        summary,
        content,
        status,
        publishedOn: input.publish ? input.publishedOn ?? new Date() : null,
      },
    });
    await setArticleTags(tx, created.id, input.tags ?? []);
    if (!input.publish) {
      await tx.articleDrafts.create({
        data: {
          ownerId: input.accountId,
          articleId: created.id,
          variationId: variation.id,
          slug: variation.slug,
          title,
          excerpt,
          summary,
          content,
          status: 'draft',
        },
      });
    }
    return { id: created.id, slug: variation.slug };
  });
  return `${article.slug}--${article.id}`;
}

// Update an article's original-language variation, tag links, and draft snapshot.
export async function updateArticle(slug: string, input: {
  title?: string;
  content?: string;
  excerpt?: string | null;
  summary?: string | null;
  tags?: string[];
  accountId?: string;
  featuredImage?: string | null;
  publish?: boolean;
  publishedOn?: Date | null;
}) {
  const articleId = getArticleId(slug);
  return prisma.$transaction(async tx => {
    const article = await tx.article.findUnique({ where: { id: articleId }, include: { variations: true } });
    if (!article) return null;
    const variation = article.variations.find(item => item.language === article.originalLanguage) ?? article.variations[0];
    if (!variation) return null;
    const title = input.title === undefined ? variation.title : normalizeNonbreakingSpaces(input.title);
    const content = input.content === undefined ? variation.content : normalizeNonbreakingSpaces(input.content);
    const excerpt = input.excerpt == null ? (input.content !== undefined ? extractDescription(content) : variation.excerpt) : normalizeNonbreakingSpaces(input.excerpt);
    const summary = input.summary == null ? excerpt : normalizeNonbreakingSpaces(input.summary);
    const status = input.publish === true ? 'published' : input.publish === false ? 'draft' : article.status;
    const publishedOn = input.publish === true ? input.publishedOn ?? variation.publishedOn ?? new Date() : input.publish === false ? null : variation.publishedOn;
    const slug = `${slugify(title)}-${article.id}`;

    await tx.article.update({
      where: { id: articleId },
      data: {
        ...(input.accountId !== undefined ? { accountId: input.accountId } : {}),
        ...(input.featuredImage !== undefined ? { featuredImage: input.featuredImage || null } : {}),
        status,
      },
    });
    await tx.articleVariations.update({
      where: { id: variation.id },
      data: { title, slug, content, excerpt, summary, status, publishedOn },
    });
    if (input.tags !== undefined) await setArticleTags(tx, articleId, input.tags);

    if (status === 'draft') {
      const ownerId = input.accountId ?? article.accountId;
      const draft = await tx.articleDrafts.findFirst({ where: { variationId: variation.id }, select: { id: true } });
      const draftData = { ownerId, articleId, variationId: variation.id, slug, title, excerpt, summary, content, status: 'draft' };
      if (draft) await tx.articleDrafts.update({ where: { id: draft.id }, data: draftData });
      else await tx.articleDrafts.create({ data: draftData });
    } else {
      await tx.articleDrafts.deleteMany({ where: { variationId: variation.id } });
    }
    return `${slug}--${articleId}`;
  });
}

// Delete an article and cascade its variations and tags.
export async function deleteArticle(slug: string) {
  const articleId = getArticleId(slug);
  const article = await prisma.article.findUnique({ where: { id: articleId }, select: { id: true } });
  if (!article) return false;
  await prisma.article.delete({ where: { id: articleId } });
  return true;
}

// Preserve the existing source-management interface.
export async function listSources(): Promise<Source[]> {
  const sources = await prisma.source.findMany({ orderBy: { createdAt: 'desc' } });
  return sources.map(source => ({ id: source.id, name: source.name, url: source.url, createdAt: source.createdAt }));
}

// Create a news source and return its id.
export async function createSource(input: { name: string; url: string }) {
  return (await prisma.source.create({ data: { name: input.name, url: input.url }, select: { id: true } })).id;
}

// Store media against an article while the media table remains in the schema.
export async function logMedia(input: { url: string; alt: string; articleSlug: string }) {
  await prisma.media.create({ data: { url: input.url, alt: input.alt, articleId: getArticleId(input.articleSlug) } });
}

// Load the account display details used on article pages.
export async function getAuthorDetails(accountId: string) {
  if (!accountId) return null;
  const account = (await getAuthorsByIds([accountId])).get(accountId);
  return toAuthor(account ?? undefined, accountId);
}

