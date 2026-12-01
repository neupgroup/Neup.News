import { Newspaper, Search } from 'lucide-react';
import { Button } from '@neup/components/ui/button';
import { Input } from '@neup/components/ui/input';
import Link from 'next/link';
import { Userbar } from '@neup/components/elements/userbar';
import { ensureAccount } from '@neup/shared/account/self';

// Render the public header with the signed-in account when one is available.
export async function Header() {
  const account = await ensureAccount();

  return (
    <div className="flex h-full min-w-0 w-full items-center justify-between gap-4">
        <Link href="/home" className="flex shrink-0 items-center gap-2">
          <Newspaper className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Neup.News
          </h1>
        </Link>
        <div className="mx-2 min-w-0 max-w-2xl flex-1">
           <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
             <Input placeholder="Search for topics, locations & sources" className="pl-10 bg-secondary/50 focus:bg-background" />
           </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
           <Button type="ghost" variant="tertiary" className="font-medium tracking-tight">For you</Button>
           <Button type="ghost" variant="tertiary" className="font-medium tracking-tight">Following</Button>
            {account ? (
              <Link href="/profile" aria-label="Open profile">
                <Userbar displayName={account.displayName || account.neupId || 'Account'} displayImage={account.displayImage} neupid={account.neupId || ''} />
              </Link>
            ) : (
              <Link href="/manage" className="text-sm font-medium hover:underline">Sign in</Link>
            )}
        </div>
    </div>
  );
}
