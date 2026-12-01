import type { ReactNode } from 'react';
import { HeaderV1 } from '@neup/components/layout/header.v1';
import { Header } from '@/components/header';

// Share the public site header across all public routes.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <HeaderV1><Header /></HeaderV1>
      {children}
    </>
  );
}
