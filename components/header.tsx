import { Newspaper, Search } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ThemeToggle } from './theme-toggle';
import Link from 'next/link';

export function Header() {
  return (
    <header className="sticky top-0 z-10 w-full border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-lg shadow-black/10 dark:shadow-black/30">
      <div className="container flex h-16 items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2">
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
           <Button variant="ghost">For you</Button>
           <Button variant="ghost">Following</Button>
            <Link href="/manage">
               <Button variant="ghost">Manage</Button>
            </Link>
           <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
