'use server';
import {NextResponse} from 'next/server';
import { deletePost, getPostById, updatePost } from '@/lib/db';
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

export async function GET(
  request: Request,
  {params}: {params: Promise<{id: string}>}
) {
  try {
    const {id} = await params;
    const account = await ensureAccount(getAuthToken(request));

    if (!id) {
      return NextResponse.json(
        {message: 'Article ID is required'},
        {status: 400}
      );
    }

    const post = await getPostById(id, true);

    if (!post) {
      return NextResponse.json({message: 'Article not found'}, {status: 404});
    }

    if (!post.publishedOn && !account) {
      return NextResponse.json({message: 'Article not found'}, {status: 404});
    }

    return NextResponse.json(post);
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
  {params}: {params: Promise<{id: string}>}
) {
  try {
    const {id} = await params;
    const account = await ensureAccount(getAuthToken(request));
    if (!account) return NextResponse.json({ success: false, error: { code: 'authentication_required', description: 'Sign in with a NeupID account to update articles.' } }, { status: 401 });
    const body = await request.json();

    if (!id) {
      return NextResponse.json(
        {message: 'Article ID is required'},
        {status: 400}
      );
    }

    const existingPost = await getPostById(id);

    if (!existingPost) {
      return NextResponse.json({message: 'Article not found'}, {status: 404});
    }

    const { publish } = body;
    await updatePost(id, {
      title: body.title,
      post: body.post,
      tags: body.tags,
      category: body.category,
      coverImage: body.coverImage,
      imageHint: body.imageHint,
      publish,
      publishedOn:
        publish === true
          ? body.publishedOn
            ? new Date(body.publishedOn)
            : existingPost.publishedOn ?? new Date()
          : null,
    });

    return NextResponse.json({message: 'Article updated successfully', id});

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
  {params}: {params: Promise<{id: string}>}
) {
    try {
        const {id} = await params;
        if (!await ensureAccount(getAuthToken(request))) return NextResponse.json({ success: false, error: { code: 'authentication_required', description: 'Sign in with a NeupID account to delete articles.' } }, { status: 401 });

        if (!id) {
            return NextResponse.json({message: 'Article ID is required'}, {status: 400});
        }

        const deleted = await deletePost(id);

        if (!deleted) {
            return NextResponse.json({message: 'Article not found'}, {status: 404});
        }

        return NextResponse.json({message: 'Article deleted successfully'});

    } catch (error) {
        const caughtError = error instanceof Error ? error : new Error(String(error));
        await logError({ message: caughtError.message, stack: caughtError.stack, context: 'DELETE /bridge/api/v1/news/[id]' });
        return NextResponse.json({message: 'Internal Server Error'}, {status: 500});
    }
}
