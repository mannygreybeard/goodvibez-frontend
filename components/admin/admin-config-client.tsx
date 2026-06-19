"use client";

import { saveRulesYaml } from "@/lib/api-client.client";
import { ConfigTabs } from "@/components/admin/config-tabs";
import type { PromptRecord } from "@/lib/api-create-client";

interface AdminConfigClientProps {
  orgSlug: string;
  rulesYaml: string;
  config: Record<string, unknown>;
  prompts: PromptRecord[];
}

export function AdminConfigClient({ orgSlug, rulesYaml, config, prompts }: AdminConfigClientProps) {
  const handleSaveRules = async (yaml: string) => {
    await saveRulesYaml(orgSlug, yaml);
  };

  return (
    <ConfigTabs
      orgSlug={orgSlug}
      rulesYaml={rulesYaml}
      config={config}
      prompts={prompts}
      onSaveRules={handleSaveRules}
    />
  );
}
