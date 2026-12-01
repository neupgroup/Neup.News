import Link from 'next/link';
import { ProfileHeader } from '@/components/profile/profile-header';
import { Card, CardContent, CardHeader, CardTitle } from '@neup/components/ui/card';
import { Button } from '@neup/components/ui/button';
import { cookies } from 'next/headers';
import { getAccountBasics } from '@neup/logica/account/lookup';
import { verifyNeupIdToken } from '@neup/logica/account/token/verify';
import { logger } from '@neup/logica/logger';
import { prisma } from '@neup/core/database/prisma';

type ProfileLookupResult =
  | { state: 'signed_out'; account: null }
  | { state: 'unavailable'; account: null }
  | { state: 'ready'; account: NonNullable<Awaited<ReturnType<typeof prisma.account.findUnique>>> };

export const dynamic = 'force-dynamic';

// Send profile lookup problems to Logica without allowing logger outages to break the page.
async function logProfileProblem(data: Record<string, unknown>) {
  process.env.NEXT_PUBLIC_NEUP_LOGGER_ID ||= process.env.NEUP_LOGGER_PROJECT_ID;
  process.env.NEXT_PUBLIC_NEUP_LOGGER_INGEST_KEY ||= process.env.NEUP_LOGGER_INGEST_KEY;

  try {
    const response = await logger().data(data).error();
    if (!response.ok || !response.body.success) {
      console.error('[profile] Logica logger rejected a profile issue.', response.body.error || response.status);
    }
  } catch (error) {
    console.error('[profile] Failed to send a profile issue to Logica logger.', error);
  }
}

// Look up the cookie owner's current profile from Neup account and sync the local account row.
async function getSignedInProfile(): Promise<ProfileLookupResult> {
  let authToken: string | undefined;
  try {
    const cookieStore = await cookies();
    authToken = cookieStore.get('auth_account')?.value?.trim() || cookieStore.get('auth')?.value?.trim();
  } catch (error) {
    await logProfileProblem({
      message: 'Unable to read the account cookie while loading the profile page.',
      context: 'profile.cookie_read_failed',
      error: error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : String(error),
    });
    return { state: 'unavailable', account: null };
  }

  let verification: Awaited<ReturnType<typeof verifyNeupIdToken>>;
  try {
    verification = await verifyNeupIdToken(authToken);
  } catch (error) {
    await logProfileProblem({
      message: 'Unable to verify the profile page account token.',
      context: 'profile.account_token_verification',
      error: error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : String(error),
    });
    return { state: 'unavailable', account: null };
  }

  if (!verification.valid) {
    if (authToken) {
      await logProfileProblem({
        message: 'The profile page received an invalid account token.',
        context: 'profile.account_token_invalid',
        reason: verification.reason,
      });
    }
    return { state: 'signed_out', account: null };
  }

  const accountId = verification.payload.aid;
  if (!accountId || verification.payload.guest === true || verification.payload.guest === 1) {
    await logProfileProblem({
      message: 'The profile page token is missing an account ID or belongs to a guest account.',
      context: 'profile.account_identity_invalid',
      accountId: accountId || null,
      guest: verification.payload.guest ?? false,
    });
    return { state: 'signed_out', account: null };
  }

  try {
    const response = await getAccountBasics({
      accountId,
      fields: ['accountType', 'displayName', 'displayImage', 'neupid'],
    });
    if (!response.ok || !response.body.success) {
      await logProfileProblem({
        message: 'Neup account lookup failed while loading the profile page.',
        context: 'profile.account_lookup_failed',
        accountId,
        status: response.status,
        error: response.body.error || null,
        reason: response.body.reason || null,
      });
      return { state: 'unavailable', account: null };
    }

    if (!response.body.accountType?.trim()) {
      await logProfileProblem({
        message: 'Neup account lookup did not return the required account type.',
        context: 'profile.account_type_missing',
        accountId,
        neupId: response.body.neupid || null,
      });
      return { state: 'unavailable', account: null };
    }

    const profile = response.body;
    const account = await prisma.account.upsert({
      where: { id: accountId },
      create: {
        id: accountId,
        type: profile.accountType.trim(),
        displayName: profile.displayName?.trim() || profile.neupid?.trim() || 'User',
        displayImage: profile.displayImage,
        neupId: profile.neupid,
        status: 'active',
      },
      update: {
        type: profile.accountType.trim(),
        displayName: profile.displayName?.trim() || profile.neupid?.trim() || 'User',
        displayImage: profile.displayImage,
        neupId: profile.neupid,
      },
    });

    return { state: 'ready', account };
  } catch (error) {
    await logProfileProblem({
      message: 'An error occurred while looking up or syncing the profile account.',
      context: 'profile.account_sync_failed',
      accountId,
      error: error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : String(error),
    });
    return { state: 'unavailable', account: null };
  }
}

// Render the latest NeupID profile or a sign-in/refresh prompt.
export default async function ProfilePage() {
  const profile = await getSignedInProfile();

  if (profile.state === 'signed_out') {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-[1440px] flex-col items-center justify-center px-4 text-center sm:px-6 md:px-8">
        <h1 className="text-3xl font-bold">Your profile</h1>
        <p className="mt-3 max-w-md text-muted-foreground">Sign in with NeupID to view your profile information.</p>
        <Button asChild className="mt-6"><Link href="/manage">Sign in</Link></Button>
      </main>
    );
  }

  if (profile.state === 'unavailable') {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-[1440px] flex-col items-center justify-center px-4 text-center sm:px-6 md:px-8">
        <h1 className="text-3xl font-bold">Profile unavailable</h1>
        <p className="mt-3 max-w-md text-muted-foreground">Neup account could not refresh your profile right now. Please try again shortly.</p>
      </main>
    );
  }

  const account = profile.account;

  const displayName = account.displayName || account.neupId || 'Account';
  const neupId = account.neupId || '';

  return (
    <main className="mx-auto min-h-[60vh] w-full max-w-[1440px] px-4 py-8 sm:px-6 md:px-8">
      <div className="mx-auto max-w-4xl">
      <ProfileHeader
        avatarUrl={account.displayImage}
        name={displayName}
        neupId={neupId}
        accountType={account.type || 'Account type unavailable'}
      />
      <Card className="mt-10">
        <CardHeader><CardTitle>Account information</CardTitle></CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Display name</p>
            <p className="mt-1 font-medium">{displayName}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">NeupID</p>
            <p className="mt-1 font-medium">@{neupId || 'Unavailable'}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Account type</p>
            <p className="mt-1 font-medium">{account.type || 'Unavailable'}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Account status</p>
            <p className="mt-1 font-medium capitalize">{account.status}</p>
          </div>
        </CardContent>
      </Card>
      </div>
    </main>
  );
}
