import type { ReactNode } from 'react';
import SitePageLayout from '@/components/site-page-layout';

// Apply the shared public site shell to every profile route.
export default function ProfileLayout({ children }: { children: ReactNode }) {
  return <SitePageLayout>{children}</SitePageLayout>;
}
