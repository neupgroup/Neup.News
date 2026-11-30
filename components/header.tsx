import { Newspaper, Search } from 'lucide-react';
import { Button } from '@neup/components/ui/button';
import { Input } from '@neup/components/ui/input';
import { ThemeToggle } from './theme-toggle';
import Link from 'next/link';
import { HeaderV1 } from '@neup/components/layout/header.v1';
import { Userbar } from '@neup/components/elements/userbar';
import { ensureAccount } from '@neup/shared/account/self';

// Render the public header with the signed-in account when one is available.
export async function Header() {
  const account = await ensureAccount();

  return (
    <HeaderV1>
      <div className="container flex h-16 items-center justify-between gap-6">
        <Link href="/home" className="flex items-center gap-2">
          <Newspaper className="h-7 w-7 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">
            Neup.News
          </h1>
        </Link>
        <div className="flex-1 max-w-2xl">
           <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
             <Input placeholder="Search for topics, locations & sources" className="pl-10 bg-secondary/50 focus:bg-background" />
           </div>
        </div>
        <div className="flex items-center gap-2">
           <Button type="ghost" variant="tertiary">For you</Button>
           <Button type="ghost" variant="tertiary">Following</Button>
            <Link href="/manage">
               <Button type="ghost" variant="tertiary">Manage</Button>
            </Link>
           <ThemeToggle />
            {account ? (
              <Link href="/profile" aria-label="Open profile">
                <Userbar displayName={account.displayName || account.neupId || 'Account'} displayImage={account.displayImage} neupid={account.neupId || ''} />
              </Link>
            ) : (
              <Link href="/manage" className="text-sm font-medium hover:underline">Sign in</Link>
            )}
        </div>
      </div>
    </HeaderV1>
  );
}
