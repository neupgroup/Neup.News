import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Newspaper, Settings, User } from "lucide-react";
import Link from 'next/link';

export function ManagementHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background shadow-lg shadow-black/10 dark:shadow-black/30">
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
                    variant="ghost"
                    className="relative h-8 w-8 rounded-full"
                >
                    <Avatar className="h-8 w-8">
                        <AvatarImage src="https://picsum.photos/seed/1/40/40" alt="Kishor Kumar" />
                        <AvatarFallback>KK</AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">Kishor Kumar</p>
                        <p className="text-xs leading-none text-muted-foreground">
                            @neupkishor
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
    </header>
  );
}
