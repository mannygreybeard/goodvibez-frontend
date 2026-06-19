"use client";

import { ConfigTabs } from "@/components/admin/config-tabs";
import type { PromptRecord } from "@/lib/api-create-client";

interface AdminConfigClientProps {
  orgSlug: string;
  orgDisplayName: string;
  config: Record<string, unknown>;
  prompts: PromptRecord[];
}

export function AdminConfigClient({
  orgSlug,
  orgDisplayName,
  config,
  prompts,
}: AdminConfigClientProps) {
  return (
    <ConfigTabs
      orgSlug={orgSlug}
      orgDisplayName={orgDisplayName}
      config={config}
      prompts={prompts}
    />
  );
}
