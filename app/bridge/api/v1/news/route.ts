'use server';
import {NextResponse} from 'next/server';
import { createPost } from '@/lib/db';
import { logError } from '@/lib/actions/log-error';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      title,
      post,
      tags,
      category,
      draftedBy,
      ownedBy,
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
      draftedBy,
      ownedBy,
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
