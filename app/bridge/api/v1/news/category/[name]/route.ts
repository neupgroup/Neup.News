'use server';
import {NextResponse} from 'next/server';
import { listArticlesByCategory } from '@/lib/db';
import { logError } from '@/lib/actions/log-error';


export async function GET(
  request: Request,
  {params}: {params: Promise<{name: string}>}
) {
  try {
    const {name} = await params;

    if (!name) {
      return NextResponse.json(
        {message: 'Category name is required'},
        {status: 400}
      );
    }

    const posts = await listArticlesByCategory(name, true);

    return NextResponse.json(posts);
  } catch (error) {
    const caughtError = error instanceof Error ? error : new Error(String(error));
    await logError({ message: caughtError.message, stack: caughtError.stack, context: 'GET /bridge/api/v1/news/category/[name]' });
    return NextResponse.json(
      {message: 'Internal Server Error'},
      {status: 500}
    );
  }
}
