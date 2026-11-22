import type { ReactNode } from 'react';
import SitePageLayout from '@/components/site-page-layout';

// Apply the shared public site shell to every home route.
export default function HomeLayout({ children }: { children: ReactNode }) {
  return <SitePageLayout>{children}</SitePageLayout>;
}
