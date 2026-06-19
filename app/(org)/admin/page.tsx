import { getOrgContext } from "@/lib/org-context";
import { getOrgConfig, getAdminPrompts } from "@/lib/api-client";
import { AdminConfigClient } from "@/components/admin/admin-config-client";

export default async function OrgAdminPage() {
  const org = await getOrgContext();
  const [config, prompts] = await Promise.all([
    getOrgConfig(org.slug),
    getAdminPrompts(org.slug),
  ]);

  return (
    <div className="-m-6 flex min-h-[calc(100vh-4rem)] lg:-m-8">
      <AdminConfigClient
        orgSlug={org.slug}
        orgDisplayName={org.displayName}
        config={config}
        prompts={prompts}
      />
    </div>
  );
}
