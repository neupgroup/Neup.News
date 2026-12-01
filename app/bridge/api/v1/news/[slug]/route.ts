'use server';
import {NextResponse} from 'next/server';
import { deleteArticle, getArticleBySlug, updateArticle as updateArticleRecord } from '@/lib/db';
import { logError } from '@/lib/actions/log-error';
import { ensureAccount } from '@neup/shared/account/self';
import { normalizeNonbreakingSpaces } from '@/lib/news-content/normalize';

// Read the account token from the bridge request before synchronizing the account.
function getAuthToken(request: Request): string | null {
  const bearerToken = request.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  if (bearerToken) return bearerToken;

  const cookie = request.headers.get('cookie')?.split(';').map((part) => part.trim()).find((part) => part.startsWith('auth_account=') || part.startsWith('auth='));
  if (!cookie) return null;

  const value = cookie.slice(cookie.indexOf('=') + 1);
  try { return decodeURIComponent(value).trim() || null; } catch { return value.trim() || null; }
}

export async function GET(
  request: Request,
  {params}: {params: Promise<{slug: string}>}
) {
  try {
    const {slug} = await params;
    const account = await ensureAccount(getAuthToken(request));

    if (!slug) {
      return NextResponse.json(
        {message: 'Article slug is required'},
        {status: 400}
      );
    }

    const post = await getArticleBySlug(slug, true);

    if (!post) {
      return NextResponse.json({message: 'Article not found'}, {status: 404});
    }

    if (post.status !== 'published' && !account) {
      return NextResponse.json({message: 'Article not found'}, {status: 404});
    }

    return NextResponse.json({ success: true, result: post });
  } catch (error) {
    const caughtError = error instanceof Error ? error : new Error(String(error));
    await logError({ message: caughtError.message, stack: caughtError.stack, context: 'GET /bridge/api/v1/news/[id]' });
    return NextResponse.json(
      {message: 'Internal Server Error'},
      {status: 500}
    );
  }
}


export async function PUT(
  request: Request,
  {params}: {params: Promise<{slug: string}>}
) {
  try {
    const {slug} = await params;
    const account = await ensureAccount(getAuthToken(request));
    if (!account) return NextResponse.json({ success: false, error: { code: 'authentication_required', description: 'Sign in with a NeupID account to update articles.' } }, { status: 401 });
    const body = await request.json();

    if (!slug) {
      return NextResponse.json(
        {message: 'Article slug is required'},
        {status: 400}
      );
    }

    const existingPost = await getArticleBySlug(slug);

    if (!existingPost) {
      return NextResponse.json({message: 'Article not found'}, {status: 404});
    }

    const { publish } = body;
    const updatedSlug = await updateArticleRecord(slug, {
      title: typeof body.title === 'string' ? normalizeNonbreakingSpaces(body.title) : body.title,
      content: typeof body.content === 'string' ? normalizeNonbreakingSpaces(body.content) : body.content,
      excerpt: typeof body.excerpt === 'string' ? normalizeNonbreakingSpaces(body.excerpt) : body.excerpt,
      summary: typeof body.summary === 'string' ? normalizeNonbreakingSpaces(body.summary) : body.summary,
      tags: body.tags,
      accountId: account.id,
      featuredImage: body.featuredImage,
      publish,
      publishedOn:
        publish === true
          ? body.publishedOn
            ? new Date(body.publishedOn)
            : existingPost.publishedOn ?? new Date()
          : null,
    });

    const article = updatedSlug ? await getArticleBySlug(updatedSlug) : null;
    return NextResponse.json({ success: true, result: { slug: article?.slug }, message: 'Article updated successfully' });

  } catch (error) {
    const caughtError = error instanceof Error ? error : new Error(String(error));
    await logError({ message: caughtError.message, stack: caughtError.stack, context: 'PUT /bridge/api/v1/news/[id]' });
    return NextResponse.json(
      {message: 'Internal Server Error'},
      {status: 500}
    );
  }
}

export async function DELETE(
  request: Request,
  {params}: {params: Promise<{slug: string}>}
) {
    try {
        const {slug} = await params;
        if (!await ensureAccount(getAuthToken(request))) return NextResponse.json({ success: false, error: { code: 'authentication_required', description: 'Sign in with a NeupID account to delete articles.' } }, { status: 401 });

        if (!slug) {
            return NextResponse.json({message: 'Article slug is required'}, {status: 400});
        }

        const deleted = await deleteArticle(slug);

        if (!deleted) {
            return NextResponse.json({message: 'Article not found'}, {status: 404});
        }

        return NextResponse.json({ success: true, result: {}, message: 'Article deleted successfully' });

    } catch (error) {
        const caughtError = error instanceof Error ? error : new Error(String(error));
        await logError({ message: caughtError.message, stack: caughtError.stack, context: 'DELETE /bridge/api/v1/news/[id]' });
        return NextResponse.json({message: 'Internal Server Error'}, {status: 500});
    }
}
