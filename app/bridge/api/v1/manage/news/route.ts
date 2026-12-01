import { NextResponse } from 'next/server';
import { listManagedArticles } from '@/lib/db';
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

// Return the management feed using the standard API envelope.
export async function GET(request: Request) {
  try {
    if (!await ensureAccount(getAuthToken(request))) {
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

    const articles = await listManagedArticles({ status: statusValue as 'published' | 'draft' | undefined, limit: limitValue, offset: offsetValue });
    return NextResponse.json({ success: true, result: { articles, limit: limitValue, offset: offsetValue } });
  } catch (error) {
    const caughtError = error instanceof Error ? error : new Error(String(error));
    await logError({ message: caughtError.message, stack: caughtError.stack, context: 'GET /bridge/api/v1/manage/news' });
    return NextResponse.json({ success: false, error: { code: 'internal_error', description: 'Unable to load the news management feed.' } }, { status: 500 });
  }
}
