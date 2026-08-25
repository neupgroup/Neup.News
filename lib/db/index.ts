import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import type { AppError, Post, Source } from '@/types';
import { extractDescription } from '@/lib/news-content';

const postWithTagsInclude = Prisma.validator<Prisma.PostInclude>()({
  postTags: {
    include: {
      tag: true,
    },
    orderBy: {
      position: 'asc',
    },
  },
});

type PostRecord = Prisma.PostGetPayload<{
  include: typeof postWithTagsInclude;
}>;

type AuthorRecord = {
  id: string;
  name: string | null;
  avatarUrl: string | null;
};

function normalizeTagName(tag: string) {
  const trimmed = tag.trim();
  if (!trimmed) {
    return '';
  }

  return trimmed
    .split(/\s+/)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function normalizeTagSlug(tag: string) {
  return tag.trim().toLowerCase().replace(/\s+/g, '-');
}

function uniqueTagInputs(tags: string[]) {
  const seen = new Set<string>();
  const uniqueTags: Array<{ name: string; slug: string }> = [];

  for (const tag of tags) {
    const name = normalizeTagName(tag);
    const slug = normalizeTagSlug(tag);

    if (!name || seen.has(slug)) {
      continue;
    }

    seen.add(slug);
    uniqueTags.push({ name, slug });
  }

  return uniqueTags;
}

function toPost(record: PostRecord, author?: Post['author']): Post {
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    post: record.post,
    tags: record.postTags.map(postTag => postTag.tag.name),
    category: record.category,
    draftedBy: record.draftedBy,
    ownedBy: record.ownedBy,
    createdOn: record.createdOn,
    publishedOn: record.publishedOn ?? undefined,
    coverImage: record.coverImage ?? undefined,
    imageHint: record.imageHint ?? undefined,
    views: record.views,
    author,
  };
}

async function getAuthorsByIds(userIds: string[]) {
  if (userIds.length === 0) {
    return new Map<string, AuthorRecord>();
  }

  const users = await prisma.user.findMany({
    where: {
      id: {
        in: userIds,
      },
    },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
    },
  });

  return new Map(users.map(user => [user.id, user]));
}

function toAuthor(user: AuthorRecord | undefined, userId: string | null | undefined) {
  if (!userId) {
    return undefined;
  }

  return {
    id: userId,
    name: user?.name || 'Unknown Author',
    avatarUrl: user?.avatarUrl || '',
  };
}

async function mapPosts(records: PostRecord[], includeAuthors = false) {
  if (!includeAuthors) {
    return records.map(record => toPost(record));
  }

  const authorIds = [...new Set(records.map(record => record.draftedBy).filter(Boolean))];
  const authors = await getAuthorsByIds(authorIds);

  return records.map(record => toPost(record, toAuthor(authors.get(record.draftedBy), record.draftedBy)));
}

async function setPostTags(tx: Prisma.TransactionClient, postId: string, tags: string[]) {
  const normalizedTags = uniqueTagInputs(tags.length > 0 ? tags : ['General']);

  await tx.postTag.deleteMany({
    where: {
      postId,
    },
  });

  if (normalizedTags.length === 0) {
    return;
  }

  const tagIds: Array<{ tagId: string; position: number }> = [];

  for (const [position, tag] of normalizedTags.entries()) {
    const savedTag = await tx.tag.upsert({
      where: {
        slug: tag.slug,
      },
      update: {
        name: tag.name,
      },
      create: {
        name: tag.name,
        slug: tag.slug,
      },
      select: {
        id: true,
      },
    });

    tagIds.push({ tagId: savedTag.id, position });
  }

  await tx.postTag.createMany({
    data: tagIds.map(tag => ({
      postId,
      tagId: tag.tagId,
      position: tag.position,
    })),
  });
}

export async function listPosts() {
  const posts = await prisma.post.findMany({
    include: postWithTagsInclude,
    orderBy: {
      createdOn: 'desc',
    },
  });

  return mapPosts(posts);
}

export async function listRecentPosts(limit = 10) {
  const posts = await prisma.post.findMany({
    include: postWithTagsInclude,
    orderBy: {
      createdOn: 'desc',
    },
    take: limit,
  });

  return mapPosts(posts);
}

export async function getPostById(id: string, includeAuthor = false) {
  const post = await prisma.post.findUnique({
    where: { id },
    include: postWithTagsInclude,
  });

  if (!post) {
    return null;
  }

  const [mappedPost] = await mapPosts([post], includeAuthor);
  return mappedPost ?? null;
}

export async function getPostByIdAndIncrementViews(id: string) {
  const post = await prisma.$transaction(async tx => {
    const existingPost = await tx.post.findUnique({
      where: { id },
    });

    if (!existingPost) {
      return null;
    }

    return tx.post.update({
      where: { id },
      data: {
        views: {
          increment: 1,
        },
      },
      include: postWithTagsInclude,
    });
  });

  if (!post) {
    return null;
  }

  const [mappedPost] = await mapPosts([post]);
  return mappedPost ?? null;
}

export async function listPostsByCategory(category: string, includeAuthors = false) {
  const posts = await prisma.post.findMany({
    where: { category },
    include: postWithTagsInclude,
    orderBy: {
      createdOn: 'desc',
    },
  });

  return mapPosts(posts, includeAuthors);
}

export async function listPostsByTag(tag: string, includeAuthors = false) {
  const posts = await prisma.post.findMany({
    where: {
      postTags: {
        some: {
          tag: {
            slug: normalizeTagSlug(tag),
          },
        },
      },
    },
    include: postWithTagsInclude,
    orderBy: {
      createdOn: 'desc',
    },
  });

  return mapPosts(posts, includeAuthors);
}

export async function listPostsByUser(userId: string, includeAuthors = false) {
  const posts = await prisma.post.findMany({
    where: {
      draftedBy: userId,
    },
    include: postWithTagsInclude,
    orderBy: {
      createdOn: 'desc',
    },
  });

  return mapPosts(posts, includeAuthors);
}

export async function listPostsByAccount(
  accountId: string,
  filters?: { category?: string | null; tag?: string | null }
) {
  const posts = await prisma.post.findMany({
    where: {
      ownedBy: accountId,
      ...(filters?.category ? { category: filters.category } : {}),
      ...(filters?.tag
        ? {
            postTags: {
              some: {
                tag: {
                  slug: normalizeTagSlug(filters.tag),
                },
              },
            },
          }
        : {}),
    },
    include: postWithTagsInclude,
    orderBy: {
      createdOn: 'desc',
    },
  });

  return mapPosts(posts);
}

export async function listTrendingPosts(filters?: {
  userId?: string | null;
  vendorId?: string | null;
  hours?: number;
  limit?: number;
}) {
  const since = new Date(Date.now() - (filters?.hours ?? 24) * 60 * 60 * 1000);

  const posts = await prisma.post.findMany({
    where: {
      publishedOn: {
        gte: since,
      },
      ...(filters?.userId ? { draftedBy: filters.userId } : {}),
      ...(filters?.vendorId ? { ownedBy: filters.vendorId } : {}),
    },
    include: postWithTagsInclude,
    orderBy: [
      {
        views: 'desc',
      },
      {
        publishedOn: 'desc',
      },
    ],
    take: filters?.limit ?? 20,
  });

  return mapPosts(posts);
}

export async function createPost(input: {
  title: string;
  post: string;
  tags?: string[];
  category?: string;
  draftedBy?: string;
  ownedBy?: string;
  coverImage?: string | null;
  imageHint?: string | null;
  publish?: boolean;
  publishedOn?: Date | null;
}) {
  const createdPost = await prisma.$transaction(async tx => {
    const post = await tx.post.create({
      data: {
        title: input.title,
        post: input.post,
        description: extractDescription(input.post),
        category: input.category || 'General',
        draftedBy: input.draftedBy || 'user-1',
        ownedBy: input.ownedBy || 'vendor-1',
        coverImage: input.coverImage || null,
        imageHint: input.imageHint || null,
        publishedOn: input.publish ? input.publishedOn ?? new Date() : null,
      },
    });

    await setPostTags(tx, post.id, input.tags ?? ['General']);

    return post;
  });

  return createdPost.id;
}

export async function updatePost(
  id: string,
  input: {
    title?: string;
    post?: string;
    tags?: string[];
    category?: string;
    draftedBy?: string;
    ownedBy?: string;
    coverImage?: string | null;
    imageHint?: string | null;
    publish?: boolean;
    publishedOn?: Date | null;
  }
) {
  const updatedPost = await prisma.$transaction(async tx => {
    const existingPost = await tx.post.findUnique({
      where: { id },
      select: {
        id: true,
        publishedOn: true,
      },
    });

    if (!existingPost) {
      return null;
    }

    await tx.post.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.post !== undefined
          ? {
              post: input.post,
              description: extractDescription(input.post),
            }
          : {}),
        ...(input.category !== undefined ? { category: input.category || 'General' } : {}),
        ...(input.draftedBy !== undefined ? { draftedBy: input.draftedBy || 'user-1' } : {}),
        ...(input.ownedBy !== undefined ? { ownedBy: input.ownedBy || 'vendor-1' } : {}),
        ...(input.coverImage !== undefined ? { coverImage: input.coverImage || null } : {}),
        ...(input.imageHint !== undefined ? { imageHint: input.imageHint || null } : {}),
        ...(input.publish === true
          ? {
              publishedOn: input.publishedOn ?? existingPost.publishedOn ?? new Date(),
            }
          : {}),
        ...(input.publish === false ? { publishedOn: null } : {}),
      },
    });

    if (input.tags !== undefined) {
      await setPostTags(tx, id, input.tags);
    }

    return existingPost.id;
  });

  return updatedPost;
}

export async function deletePost(id: string) {
  const existingPost = await prisma.post.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingPost) {
    return false;
  }

  await prisma.post.delete({
    where: { id },
  });

  return true;
}

export async function listSources(): Promise<Source[]> {
  const sources = await prisma.source.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });

  return sources.map(source => ({
    id: source.id,
    name: source.name,
    url: source.url,
    createdAt: source.createdAt,
  }));
}

export async function createSource(input: { name: string; url: string }) {
  const source = await prisma.source.create({
    data: {
      name: input.name,
      url: input.url,
    },
    select: {
      id: true,
    },
  });

  return source.id;
}

export async function logMedia(input: { url: string; alt: string; articleId: string }) {
  await prisma.media.create({
    data: {
      url: input.url,
      alt: input.alt,
      articleId: input.articleId,
    },
  });
}

export async function createErrorLog(input: { message: string; stack?: string; context?: string }) {
  await prisma.appError.create({
    data: {
      message: input.message,
      stack: input.stack,
      context: input.context || 'unknown',
    },
  });
}

export async function listErrors(): Promise<AppError[]> {
  const errors = await prisma.appError.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });

  return errors.map(error => ({
    id: error.id,
    message: error.message,
    stack: error.stack ?? undefined,
    context: error.context,
    timestamp: error.createdAt,
    resolved: error.resolved,
  }));
}

export async function getErrorById(id: string): Promise<AppError | null> {
  const error = await prisma.appError.findUnique({
    where: { id },
  });

  if (!error) {
    return null;
  }

  return {
    id: error.id,
    message: error.message,
    stack: error.stack ?? undefined,
    context: error.context,
    timestamp: error.createdAt,
    resolved: error.resolved,
  };
}

export async function markErrorResolved(id: string) {
  await prisma.appError.update({
    where: { id },
    data: {
      resolved: true,
    },
  });
}

export async function deleteErrorById(id: string) {
  await prisma.appError.delete({
    where: { id },
  });
}

export async function getAuthorDetails(userId: string) {
  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
    },
  });

  return toAuthor(user ?? undefined, userId);
}
