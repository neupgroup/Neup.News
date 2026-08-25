import { ManagementHeader } from '@/components/management-header';
import { DashboardNav } from '@/components/dashboard-nav';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function ManageEditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <ManagementHeader />
      <div className="container grid flex-1 gap-8 py-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden self-start lg:flex lg:w-[240px] lg:flex-col lg:sticky lg:top-24 lg:h-[calc(100vh-6rem)]">
          <ScrollArea className="h-full rounded-2xl border border-border/60 bg-card/80 px-4 py-5 shadow-sm">
            <DashboardNav />
          </ScrollArea>
        </aside>
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
