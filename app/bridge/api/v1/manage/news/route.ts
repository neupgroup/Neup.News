import { NextResponse } from 'next/server';
import { listManagedPosts } from '@/lib/db';
import { logError } from '@/lib/actions/log-error';
import { getCurrentAccount } from '@/lib/auth/current-account';

// Return the management feed using the standard API envelope.
export async function GET(request: Request) {
  try {
    if (!await getCurrentAccount(request)) {
      return NextResponse.json({ success: false, error: { code: 'authentication_required', description: 'Sign in with a NeupID account to access newsroom stories.' } }, { status: 401 });
    }

    const url = new URL(request.url);
    const statusValue = url.searchParams.get('status');
    const limitValue = Number(url.searchParams.get('limit') ?? 20);
    const offsetValue = Number(url.searchParams.get('offset') ?? 0);

    if (statusValue && statusValue !== 'published' && statusValue !== 'draft') {
      return NextResponse.json({ success: false, error: { code: 'invalid_status', description: 'status must be published or draft.' } }, { status: 400 });
    }
    if (!Number.isInteger(limitValue) || limitValue < 1 || limitValue > 100 || !Number.isInteger(offsetValue) || offsetValue < 0) {
      return NextResponse.json({ success: false, error: { code: 'invalid_pagination', description: 'limit must be 1–100 and offset must be zero or greater.' } }, { status: 400 });
    }

    const posts = await listManagedPosts({ status: statusValue as 'published' | 'draft' | undefined, limit: limitValue, offset: offsetValue });
    return NextResponse.json({ success: true, result: { posts, limit: limitValue, offset: offsetValue } });
  } catch (error) {
    const caughtError = error instanceof Error ? error : new Error(String(error));
    await logError({ message: caughtError.message, stack: caughtError.stack, context: 'GET /bridge/api/v1/manage/news' });
    return NextResponse.json({ success: false, error: { code: 'internal_error', description: 'Unable to load the news management feed.' } }, { status: 500 });
  }
}
