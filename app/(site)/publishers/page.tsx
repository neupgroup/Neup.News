import Link from 'next/link';
import { ArrowRight, PlusCircle } from 'lucide-react';
import { Button } from '@neup/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@neup/components/ui/card';

// Show the publisher management landing page.
export default function PublishersPage() {
  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 md:px-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-1">
          <h1 className="text-3xl font-bold md:text-4xl">Publishers</h1>
          <p className="text-muted-foreground">Manage the publishers associated with your news content.</p>
        </div>
      </header>

      <Link href="/publishers/create" className="mt-8 block">
        <Card className="transition-colors hover:bg-accent/50">
          <CardContent className="flex items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <PlusCircle className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-base">Create publisher</CardTitle>
                <CardDescription className="mt-1">Add a publisher to your news platform.</CardDescription>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground" />
          </CardContent>
        </Card>
      </Link>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Your publishers</CardTitle>
          <CardDescription>Publishers you create will appear here.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No publishers to show yet.</p>
        </CardContent>
      </Card>
    </main>
  );
}
