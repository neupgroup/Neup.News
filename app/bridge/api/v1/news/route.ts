'use server';
import {NextResponse} from 'next/server';
import { createPost } from '@/lib/db';
import { logError } from '@/lib/actions/log-error';
import { getCurrentAccount } from '@/lib/auth/current-account';

export async function POST(request: Request) {
  try {
    const account = await getCurrentAccount(request);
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
