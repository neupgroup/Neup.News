import Link from 'next/link';
import { ProfileHeader } from '@/components/profile/profile-header';
import { Card, CardContent, CardHeader, CardTitle } from '@neup/components/ui/card';
import { Button } from '@neup/components/ui/button';
import { ensureAccount } from '@neup/shared/account/self';

// Render the real NeupID profile or a sign-in prompt for anonymous visitors.
export default async function ProfilePage() {
  const account = await ensureAccount();

  if (!account) {
    return (
      <main className="container mx-auto flex min-h-[60vh] max-w-4xl flex-col items-center justify-center px-4 text-center">
        <h1 className="text-3xl font-bold">Your profile</h1>
        <p className="mt-3 max-w-md text-muted-foreground">Sign in with NeupID to view your profile information.</p>
        <Button asChild className="mt-6"><Link href="/manage">Sign in</Link></Button>
      </main>
    );
  }

  const displayName = account.displayName || account.neupId || 'Account';
  const neupId = account.neupId || '';

  return (
    <main className="container mx-auto min-h-[60vh] w-full max-w-4xl px-4 py-8">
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
    </main>
  );
}
