import { ManagementHeader } from '@/components/management-header';
import { DashboardNav } from '@/components/dashboard-nav';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function ManageLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen w-full flex-col bg-background">
            <ManagementHeader />
            <div className="container grid lg:grid-cols-[240px_1fr] flex-1 gap-12">
                <aside className="hidden w-[240px] flex-col lg:flex sticky top-16 h-[calc(100vh-4rem)]">
                   <ScrollArea className="h-full">
                    <DashboardNav />
                   </ScrollArea>
                </aside>
                <main className="flex w-full flex-1 flex-col overflow-hidden">
                    {children}
                </main>
            </div>
        </div>
    );
}