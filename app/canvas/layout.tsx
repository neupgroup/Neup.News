import type { ReactNode } from 'react';
import SitePageLayout from '@/components/site-page-layout';

// Use the same public header and page shell as the homepage.
export default function CanvasLayout({ children }: { children: ReactNode }) {
  return <SitePageLayout>{children}</SitePageLayout>;
}
