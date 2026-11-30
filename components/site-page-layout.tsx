import { Suspense } from 'react';
import type { ReactNode } from 'react';
import { Header } from '@/components/header';

// Keep the public site header and route content in one shared page shell.
export default function SitePageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Suspense fallback={null}>
        <Header />
      </Suspense>
      {children}
    </div>
  );
}
