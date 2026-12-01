import { Newspaper, Search } from 'lucide-react';
import { Button } from '@neup/components/ui/button';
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
        <nav aria-label="Main navigation" className="ml-auto flex shrink-0 items-center gap-2 whitespace-nowrap">
           <Link href="/search" className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium hover:bg-accent hover:text-accent-foreground">
             <Search className="h-4 w-4" />
             Search
           </Link>
           <Button type="ghost" variant="tertiary" className="h-10 shrink-0 whitespace-nowrap px-4 font-medium tracking-tight">For you</Button>
           <Button type="ghost" variant="tertiary" className="h-10 shrink-0 whitespace-nowrap px-4 font-medium tracking-tight">Following</Button>
            {account ? (
              <Link href="/profile" aria-label="Open profile">
                <Userbar displayName={account.displayName || account.neupId || 'Account'} displayImage={account.displayImage} neupid={account.neupId || ''} />
              </Link>
            ) : (
              <Link href="/manage" className="text-sm font-medium hover:underline">Sign in</Link>
            )}
        </nav>
    </div>
  );
}
