import Link from 'next/link';
import SitePageLayout from '@/components/site-page-layout';

// Show a not-found page for routes that do not exist.
export default function NotFound() {
  return (
    <SitePageLayout>
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
        <p className="text-sm font-semibold text-muted-foreground">404</p>
        <h1 className="text-3xl font-bold">Page not found</h1>
        <p className="text-muted-foreground">The page you’re looking for doesn’t exist.</p>
        <Link href="/home" className="text-primary underline underline-offset-4">
          Go to home
        </Link>
      </main>
    </SitePageLayout>
  );
}
