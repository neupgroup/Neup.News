import { Suspense } from 'react';
import type { ReactNode } from 'react';
import { HeaderAddSidebarV1 } from '@neup/components/layout/header.addSidebar.v1';
import { DashboardNav } from '@/components/dashboard-nav';
import { ManagementHeader } from '@/components/management-header';
import { ScrollArea } from '@neup/components/ui/scroll-area';

// Render management navigation within the shared layout sidebar.
function ManageSidebar() {
  return (
    <ScrollArea className="h-full py-4">
      <DashboardNav />
    </ScrollArea>
  );
}

// Share the management header and navigation across every management route.
export default function ManageLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <HeaderAddSidebarV1
        header={<ManagementHeader />}
        sidebar={<ManageSidebar />}
      >
        {children}
      </HeaderAddSidebarV1>
    </Suspense>
  );
}
