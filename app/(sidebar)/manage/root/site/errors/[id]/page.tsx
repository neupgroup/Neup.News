import { notFound } from 'next/navigation';
import { DashboardHeader } from "@/components/dashboard-header";
import { getErrorById } from '@/lib/db';
import { ErrorDetailsActions } from '@/components/manage/root/site/error-details-actions';

export const dynamic = 'force-dynamic';

export default async function ErrorDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const error = await getErrorById(id);

    if (!error) {
        notFound();
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            <div className="lg:col-span-3 lg:border-r lg:pr-12">
                <DashboardHeader
                    title="Error Details"
                    description={`Details for error ID: ${error.id}`}
                />
                <div className="mt-8">
                    <div className="space-y-4">
                        <div>
                            <h3 className="font-semibold">Message</h3>
                            <p>{error.message}</p>
                        </div>
                        <div>
                            <h3 className="font-semibold">Stack Trace</h3>
                            <pre className="bg-secondary text-secondary-foreground p-4 rounded-md overflow-auto text-sm">{error.stack}</pre>
                        </div>
                        <div>
                            <h3 className="font-semibold">Context</h3>
                            <p>{error.context}</p>
                        </div>
                        <div>
                            <h3 className="font-semibold">Timestamp</h3>
                            <p>{error.timestamp.toLocaleString()}</p>
                        </div>
                        <ErrorDetailsActions id={error.id} resolved={error.resolved} />
                    </div>
                </div>
            </div>
            <aside className="lg:col-span-1" />
        </div>
    );
}
