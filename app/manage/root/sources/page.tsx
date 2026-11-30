import { DashboardHeader } from "@/components/dashboard-header";
import { AddSourceForm } from "@/components/manage/root/sources/add-source-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@neup/components/ui/card';
import { Source } from "@/types";
import { format } from "date-fns";
import { listSources } from "@/lib/db";

export const dynamic = 'force-dynamic';

async function getSources(): Promise<Source[]> {
    return listSources();
}

export default async function ManageSourcesPage() {
    const sources = await getSources();

    return (
        <div>
            <DashboardHeader
                title="News Sources"
                description="Manage external news portals to fetch articles from."
            />
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Existing Sources</CardTitle>
                            <CardDescription>
                                The list of news portals that are being indexed.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                             {sources.length === 0 && (
                                <p className="text-muted-foreground">No sources added yet.</p>
                             )}
                             <div className="space-y-4">
                                {sources.map(source => (
                                    <div key={source.id} className="flex justify-between items-center p-3 rounded-md border">
                                        <div>
                                            <p className="font-semibold">{source.name}</p>
                                            <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">{source.url}</a>
                                        </div>
                                        <p className="text-sm text-muted-foreground">Added on {format(source.createdAt, 'PPP')}</p>
                                    </div>
                                ))}
                             </div>
                        </CardContent>
                    </Card>
                </div>
                <aside className="lg:col-span-1">
                    <div className="sticky top-20">
                      <AddSourceForm />
                    </div>
                </aside>
            </div>
        </div>
    );
}
