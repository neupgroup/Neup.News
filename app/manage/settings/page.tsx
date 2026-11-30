import { DashboardHeader } from "@/components/dashboard-header";
import { ThemeSettings } from "@/components/manage/settings/theme-settings";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@neup/components/ui/card';

export default function SettingsPage() {
  return (
    <div>
      <DashboardHeader
        title="Settings"
        description="Manage your account and application settings."
      />
      <div className="mt-8 grid gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>
              Customize the look and feel of the application.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ThemeSettings />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
