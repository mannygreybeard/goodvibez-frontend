import { PlatformAdminClient } from "@/components/admin/platform-admin-client";
import { PlatformAdminHeader } from "@/components/layout/platform-admin-header";

export default function PlatformAdminPage() {
  return (
    <div className="min-h-screen bg-background">
      <PlatformAdminHeader />
      <main className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Organizations</h1>
          <p className="text-muted-foreground">
            Provision and manage tenant organizations
          </p>
        </div>
        <PlatformAdminClient />
      </main>
    </div>
  );
}
