import 'server-only';

import { cookies } from 'next/headers';
import { getAccountBasics } from '@neup/logica/account/lookup';
import { verifyNeupIdToken } from '@neup/logica/account/token/verify';
import { prisma } from '@neup/core/database/prisma';

export type CurrentAccount = {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  neupId: string;
  type: string;
  status: string;
};

// Read the NeupID auth token from a bearer header or the shared auth cookie.
async function getAuthToken(request?: Request): Promise<string | null> {
  const authorization = request?.headers.get('authorization');
  const bearerToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  if (bearerToken) return bearerToken;

  const requestCookie = request?.headers.get('cookie')
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('auth='))
    ?.slice('auth='.length);
  if (requestCookie) {
    try { return decodeURIComponent(requestCookie).trim() || null; } catch { return requestCookie.trim() || null; }
  }

  try { return (await cookies()).get('auth')?.value?.trim() || null; } catch { return null; }
}

// Verify the NeupID token and synchronize its account identity locally.
export async function getCurrentAccount(request?: Request): Promise<CurrentAccount | null> {
  const token = await getAuthToken(request);
  if (!token) return null;

  const verification = await verifyNeupIdToken(token);
  if (!verification.valid) return null;

  const { aid, nid, guest } = verification.payload;
  if (!aid || !nid || guest === true || guest === 1) return null;

  const existing = await prisma.account.findUnique({ where: { id: aid } });
  let type = existing?.type ?? null;
  let name = existing?.displayName ?? null;
  let avatarUrl = existing?.displayImage ?? null;

  try {
    const basics = await getAccountBasics({
      authAccountToken: token,
      fields: ['accountType', 'displayName', 'displayImage', 'neupid'],
    });
    if (basics.ok && basics.body.success) {
      type = basics.body.accountType?.trim() || type;
      name = basics.body.displayName?.trim() || name;
      avatarUrl = basics.body.displayImage?.trim() || avatarUrl;
    }
  } catch {
    // A previously synchronized account can still sign in if profile lookup is unavailable.
  }

  if (!type) return null;

  const account = await prisma.account.upsert({
    where: { id: aid },
    create: {
      id: aid,
      neupId: nid,
      type,
      displayName: name || nid,
      displayImage: avatarUrl,
      status: 'active',
    },
    update: {
      neupId: nid,
      type,
      displayName: name || nid,
      displayImage: avatarUrl,
    },
    select: {
      id: true,
      neupId: true,
      type: true,
      status: true,
      displayName: true,
      displayImage: true,
    },
  });

  return {
    id: account.id,
    name: account.displayName,
    avatarUrl: account.displayImage,
    neupId: account.neupId || nid,
    type: account.type,
    status: account.status,
  };
}
