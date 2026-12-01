'use server';
import {NextResponse} from 'next/server';
import { listArticlesByUser } from '@/lib/db';
import { logError } from '@/lib/actions/log-error';
import { ensureAccount } from '@neup/shared/account/self';


export async function GET(
  request: Request,
  {params}: {params: Promise<{userId: string}>}
) {
  try {
    await ensureAccount();
    const {userId} = await params;

    if (!userId) {
      return NextResponse.json(
        {message: 'User ID is required'},
        {status: 400}
      );
    }

    const posts = await listArticlesByUser(userId, true);

    return NextResponse.json(posts);
  } catch (error) {
    const caughtError = error instanceof Error ? error : new Error(String(error));
    await logError({ message: caughtError.message, stack: caughtError.stack, context: 'GET /bridge/api/v1/news/user/[userId]' });
    return NextResponse.json(
      {message: 'Internal Server Error'},
      {status: 500}
    );
  }
}
