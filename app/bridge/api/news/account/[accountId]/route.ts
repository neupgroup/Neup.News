import { NextResponse } from 'next/server';
import { listArticlesByAccount } from '@/lib/db';
import { logError } from '@/lib/actions/log-error';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ accountId: string }> }
) {
  try {
    const { accountId } = await params;
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const tag = searchParams.get('tag');


    if (!accountId) {
      return NextResponse.json({ message: 'Account ID is required' }, { status: 400 });
    }
    const posts = await listArticlesByAccount(accountId, { category, tag });

    return NextResponse.json(posts);

  } catch (error) {
    const caughtError = error instanceof Error ? error : new Error(String(error));
    await logError({ message: caughtError.message, stack: caughtError.stack, context: 'GET /bridge/api/news/account/[accountId]' });
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
