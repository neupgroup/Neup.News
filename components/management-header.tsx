import { Button } from '@neup/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@neup/components/ui/dropdown-menu';
import { Newspaper, Settings, User } from "lucide-react";
import Link from 'next/link';
import { Userbar } from '@neup/components/elements/userbar';
import { ensureAccount } from '@neup/shared/account/self';

// Render the newsroom account menu from the verified NeupID profile.
export async function ManagementHeader() {
  const account = await ensureAccount();

  return (
      <div className="container flex h-16 items-center justify-between py-4">
        <Link href="/manage" className="flex items-center gap-2">
          <Newspaper className="h-7 w-7 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">
            Neup.News
          </h1>
        </Link>
        
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="ghost"
                    variant="tertiary"
                    className="relative h-8 w-8 rounded-full"
                >
                    <Userbar displayName={account?.displayName || account?.neupId || 'Account'} displayImage={account?.displayImage} neupid={account?.neupId || ''} />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{account?.displayName || 'Account'}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                            {account?.neupId ? `@${account.neupId}` : 'Sign in with NeupID'}
                        </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <Link href="/profile">
                        <DropdownMenuItem>
                            <User className="mr-2 h-4 w-4" />
                            <span>Profile</span>
                        </DropdownMenuItem>
                    </Link>
                    <Link href="/manage/account">
                        <DropdownMenuItem>
                            <User className="mr-2 h-4 w-4" />
                            <span>Account</span>
                        </DropdownMenuItem>
                    </Link>
                    <Link href="/manage/settings">
                        <DropdownMenuItem>
                            <Settings className="mr-2 h-4 w-4" />
                            <span>Settings</span>
                        </DropdownMenuItem>
                    </Link>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                    Log out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>

      </div>
  );
}
