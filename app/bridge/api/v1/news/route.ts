'use server';
import {NextResponse} from 'next/server';
import { createArticle as createArticleRecord, getArticleBySlug } from '@/lib/db';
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

export async function POST(request: Request) {
  try {
    const account = await ensureAccount(getAuthToken(request));
    if (!account) {
      return NextResponse.json({ success: false, error: { code: 'authentication_required', description: 'Sign in with a NeupID account to create articles.' } }, { status: 401 });
    }

    const body = await request.json();
    const title = typeof body.title === 'string' ? normalizeNonbreakingSpaces(body.title) : body.title;
    const content = typeof body.content === 'string' ? normalizeNonbreakingSpaces(body.content) : body.content;
    const excerpt = typeof body.excerpt === 'string' ? normalizeNonbreakingSpaces(body.excerpt) : body.excerpt;
    const summary = typeof body.summary === 'string' ? normalizeNonbreakingSpaces(body.summary) : body.summary;
    const { tags, language, publish, featuredImage } = body;

    if (!title || !content) {
      return NextResponse.json(
        {message: 'Title and post content are required'},
        {status: 400}
      );
    }
    const slug = await createArticleRecord({
      title,
      content,
      excerpt,
      summary,
      tags,
      language,
      accountId: account.id,
      featuredImage,
      publish,
    });

    const article = await getArticleBySlug(slug);
    return NextResponse.json({ success: true, result: { slug: article?.slug }, message: 'Article created' }, {status: 201});
  } catch (error) {
    const caughtError = error instanceof Error ? error : new Error(String(error));
    await logError({ message: caughtError.message, stack: caughtError.stack, context: 'POST /bridge/api/v1/news' });
    return NextResponse.json(
      {message: 'Internal Server Error'},
      {status: 500}
    );
  }
}
