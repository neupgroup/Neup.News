import Link from 'next/link';
import { DashboardHeader } from '@/components/dashboard-header';
import { Button } from '@neup/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@neup/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@neup/components/ui/avatar';
import { ensureAccount } from '@neup/shared/account/self';

export const dynamic = 'force-dynamic';

// Show the real signed-in account details available from NeupID.
export default async function ManageAccountPage() {
  const account = await ensureAccount();

  if (!account) {
    return (
      <div>
        <DashboardHeader title="Account" description="View your NeupID account information." />
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Sign in required</CardTitle>
            <CardDescription>Sign in with NeupID to view your account information.</CardDescription>
          </CardHeader>
          <CardContent><Button asChild><Link href="/manage">Sign in</Link></Button></CardContent>
        </Card>
      </div>
    );
  }

  const displayName = account.displayName || account.neupId || 'Account';

  return (
    <div>
      <DashboardHeader title="Account" description="View the profile information provided by your NeupID account." />
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>NeupID profile</CardTitle>
          <CardDescription>These details are synchronized from your signed-in account.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={account.displayImage || undefined} alt={displayName} />
              <AvatarFallback>{displayName.charAt(0) || 'N'}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-lg font-semibold">{displayName}</p>
              <p className="text-sm text-muted-foreground">@{account.neupId || 'Unavailable'}</p>
            </div>
          </div>
          <dl className="grid gap-5 sm:grid-cols-2">
            <div><dt className="text-sm text-muted-foreground">Account ID</dt><dd className="mt-1 break-all font-medium">{account.id}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Account type</dt><dd className="mt-1 font-medium">{account.type || 'Unavailable'}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Status</dt><dd className="mt-1 font-medium capitalize">{account.status}</dd></div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
