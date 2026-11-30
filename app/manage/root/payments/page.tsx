import { DashboardHeader } from "@/components/dashboard-header";
import { Button } from '@neup/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@neup/components/ui/card';
import { PlusCircle } from "lucide-react";

export default function ManagePaymentsPage() {
  return (
    <div>
      <DashboardHeader
        title="Payment & Plan Management"
        description="Configure subscription plans and manage premium features."
      >
        <Button>
          <PlusCircle />
          Add New Plan
        </Button>
      </DashboardHeader>

      <div className="mt-8 grid gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Available Plans</CardTitle>
            <CardDescription>
              Manage the subscription tiers available to users.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">No plans have been configured yet.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Feature Gating</CardTitle>
            <CardDescription>
              Define which features are available for each subscription plan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Feature gating rules will be configured here.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
