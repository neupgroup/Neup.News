import type { ReactNode } from 'react';
import SitePageLayout from '@/components/site-page-layout';

// Apply the shared public site shell to every topics route.
export default function TopicsLayout({ children }: { children: ReactNode }) {
  return <SitePageLayout>{children}</SitePageLayout>;
}
