import type { ReactNode } from 'react';
import { HeaderV1 } from '@neup/components/layout/header.v1';
import { Header } from '@/components/header';

// Render the shared package header across every home route.
export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <HeaderV1><Header /></HeaderV1>
      {children}
    </>
  );
}
