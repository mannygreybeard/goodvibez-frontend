"use client";

import { saveRulesYaml } from "@/lib/api-client.client";
import { ConfigTabs } from "@/components/admin/config-tabs";

interface AdminConfigClientProps {
  orgSlug: string;
  rulesYaml: string;
  config: Record<string, unknown>;
}

export function AdminConfigClient({ orgSlug, rulesYaml, config }: AdminConfigClientProps) {
  const handleSaveRules = async (yaml: string) => {
    await saveRulesYaml(orgSlug, yaml);
  };

  return (
    <ConfigTabs
      orgSlug={orgSlug}
      rulesYaml={rulesYaml}
      config={config}
      onSaveRules={handleSaveRules}
    />
  );
}
