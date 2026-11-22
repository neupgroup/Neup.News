import type { ReactNode } from 'react';
import SitePageLayout from '@/components/site-page-layout';

// Apply the shared public site shell to every story route.
export default function StoryLayout({ children }: { children: ReactNode }) {
  return <SitePageLayout>{children}</SitePageLayout>;
}
