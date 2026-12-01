import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@neup/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@neup/components/ui/card';

// Provide the initial publisher creation page.
export default function CreatePublisherPage() {
  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 md:px-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-1">
          <h1 className="text-3xl font-bold md:text-4xl">Create publisher</h1>
          <p className="text-muted-foreground">Add a publisher to your news platform.</p>
        </div>
        <Link href="/publishers">
          <Button variant="outline">
            <ArrowLeft />
            Back to publishers
          </Button>
        </Link>
      </header>

      <Card className="mt-8 max-w-2xl">
        <CardHeader>
          <CardTitle>Publisher details</CardTitle>
          <CardDescription>Publisher creation fields will be added here.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">The publisher form is not available yet.</p>
        </CardContent>
      </Card>
    </main>
  );
}
