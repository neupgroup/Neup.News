'use server';
import {NextResponse} from 'next/server';
import { createPost } from '@/lib/db';
import { logError } from '@/lib/actions/log-error';
import { ensureAccount } from '@neup/shared/account/self';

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
    const {
      title,
      post,
      tags,
      category,
      publish,
      coverImage,
      imageHint,
    } = body;

    if (!title || !post) {
      return NextResponse.json(
        {message: 'Title and post content are required'},
        {status: 400}
      );
    }
    const id = await createPost({
      title,
      post,
      tags,
      category,
      draftedBy: account.id,
      ownedBy: account.id,
      coverImage,
      imageHint,
      publish,
    });

    return NextResponse.json({message: 'Article created', id}, {status: 201});
  } catch (error) {
    const caughtError = error instanceof Error ? error : new Error(String(error));
    await logError({ message: caughtError.message, stack: caughtError.stack, context: 'POST /bridge/api/v1/news' });
    return NextResponse.json(
      {message: 'Internal Server Error'},
      {status: 500}
    );
  }
}
