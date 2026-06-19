import { Shield } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import { getRulesYaml, getOrgConfig, getAdminPrompts } from "@/lib/api-client";
import { AdminConfigClient } from "@/components/admin/admin-config-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function OrgAdminPage() {
  const org = await getOrgContext();
  const [rulesYaml, config, prompts] = await Promise.all([
    getRulesYaml(org.slug),
    getOrgConfig(org.slug),
    getAdminPrompts(org.slug),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-vibe-green/10">
          <Shield className="h-5 w-5 text-vibe-green" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Organization Admin</h1>
          <p className="text-muted-foreground">
            Configure stack, security, rules, and integrations for {org.displayName}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Configuration</CardTitle>
          <CardDescription>
            Manage organization policies, templates, and SSO settings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AdminConfigClient
            orgSlug={org.slug}
            rulesYaml={rulesYaml}
            config={config}
            prompts={prompts}
          />
        </CardContent>
      </Card>
    </div>
  );
}
