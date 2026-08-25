import { DashboardHeader } from "@/components/dashboard-header";
import type { AppError } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { listErrors } from "@/lib/db";

export const dynamic = 'force-dynamic';

async function getErrors() {
    return listErrors();
}


export default async function ManageErrorsPage() {
    const errors = await getErrors();

    return (
        <div>
            <DashboardHeader
                title="Site Errors"
                description="A log of all errors that have occurred in the application."
            />

            <div className="mt-8 grid gap-4">
                {errors.length === 0 && (
                    <Card>
                        <CardContent className="pt-6">
                            <p>No errors have been logged. Everything looks healthy!</p>
                        </CardContent>
                    </Card>
                )}
                {errors.map((error) => (
                    <Card key={error.id}>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <Link href={`/manage/root/site/errors/${error.id}`}>
                                       <CardTitle className="text-lg text-destructive hover:underline cursor-pointer">{error.message}</CardTitle>
                                    </Link>
                                    <CardDescription>
                                        Occurred in "{error.context}" on {format(error.timestamp, 'PPP p')}
                                    </CardDescription>
                                </div>
                                <Badge variant={error.resolved ? "secondary" : "destructive"}>
                                    {error.resolved ? "Resolved" : "Active"}
                                </Badge>
                            </div>
                        </CardHeader>
                    </Card>
                ))}
            </div>
        </div>
    );
}
