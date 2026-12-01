import { NextResponse } from 'next/server';
import { listTrendingArticles } from '@/lib/db';
import { logError } from '@/lib/actions/log-error';
import { ensureAccount } from '@neup/shared/account/self';

export async function GET(request: Request) {
  try {
    await ensureAccount();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const vendorId = searchParams.get('vendorId');
    
    const posts = await listTrendingArticles({ userId, vendorId, hours: 24, limit: 20 });

    return NextResponse.json(posts);

  } catch (error) {
    const caughtError = error instanceof Error ? error : new Error(String(error));
    await logError({ message: caughtError.message, stack: caughtError.stack, context: 'GET /bridge/api/news/trending' });
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
