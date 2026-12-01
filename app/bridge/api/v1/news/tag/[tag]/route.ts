'use server';
import {NextResponse} from 'next/server';
import { ucFirst } from '@/lib/utils';
import { listArticlesByTag } from '@/lib/db';
import { logError } from '@/lib/actions/log-error';
import { ensureAccount } from '@neup/shared/account/self';

export async function GET(
  request: Request,
  {params}: {params: Promise<{tag: string}>}
) {
  try {
    await ensureAccount();
    const {tag} = await params;

    if (!tag) {
      return NextResponse.json(
        {message: 'Tag is required'},
        {status: 400}
      );
    }
    
    // Capitalize the first letter of the tag to match the casing in the database
    const formattedTag = ucFirst(tag);

    const posts = await listArticlesByTag(formattedTag, true);

    return NextResponse.json(posts);
  } catch (error) {
    const caughtError = error instanceof Error ? error : new Error(String(error));
    await logError({ message: caughtError.message, stack: caughtError.stack, context: 'GET /bridge/api/v1/news/tag/[tag]' });
    return NextResponse.json(
      {message: 'Internal Server Error'},
      {status: 500}
    );
  }
}
