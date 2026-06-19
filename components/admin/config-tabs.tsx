"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { GithubAppIntegrationCard } from "@/components/admin/github-app-integration-card";
import { CiTemplatesRepoCard } from "@/components/admin/ci-templates-repo-card";
import { UsersManager } from "@/components/settings/users-manager";
import { YamlEditor } from "./yaml-editor";
import { PromptsManager } from "./prompts-manager";
import type { PromptRecord } from "@/lib/api-create-client";

interface ConfigTabsProps {
  orgSlug: string;
  rulesYaml: string;
  config: Record<string, unknown>;
  prompts: PromptRecord[];
  onSaveRules?: (yaml: string) => void;
}

export function ConfigTabs({ orgSlug, rulesYaml, config, prompts, onSaveRules }: ConfigTabsProps) {
  return (
    <Tabs defaultValue="general" className="w-full">
      <TabsList className="flex h-auto flex-wrap gap-1">
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="stack">Stack</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="resources">Resources</TabsTrigger>
        <TabsTrigger value="rules">Rules YAML</TabsTrigger>
        <TabsTrigger value="templates">Templates</TabsTrigger>
        <TabsTrigger value="prompts">Prompts</TabsTrigger>
        <TabsTrigger value="sso">SSO</TabsTrigger>
        <TabsTrigger value="integrations">Integrations</TabsTrigger>
        <TabsTrigger value="users">Users</TabsTrigger>
      </TabsList>

      <TabsContent value="general" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="org-name">Organization Name</Label>
            <Input id="org-name" defaultValue={String(config.name ?? "Acme Corp")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="org-slug">Slug</Label>
            <Input id="org-slug" defaultValue={orgSlug} disabled />
          </div>
        </div>
      </TabsContent>

      <TabsContent value="stack" className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Configure allowed languages, frameworks, and required project files.
        </p>
        <div className="flex flex-wrap gap-2">
          {["python", "typescript", "go", "react", "fastapi"].map((lang) => (
            <Badge key={lang} variant="success">{lang}</Badge>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="security" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border p-4">
            <p className="font-medium">SAST Scanning</p>
            <p className="text-sm text-muted-foreground">Required on all submissions</p>
            <Badge variant="success" className="mt-2">Enabled</Badge>
          </div>
          <div className="rounded-lg border p-4">
            <p className="font-medium">Secrets Detection</p>
            <p className="text-sm text-muted-foreground">Block commits with secrets</p>
            <Badge variant="success" className="mt-2">Enabled</Badge>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="resources" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label>Max CPU</Label>
            <Input defaultValue="2" />
          </div>
          <div className="space-y-2">
            <Label>Max Memory</Label>
            <Input defaultValue="4Gi" />
          </div>
          <div className="space-y-2">
            <Label>Max Replicas</Label>
            <Input defaultValue="5" type="number" />
          </div>
        </div>
      </TabsContent>

      <TabsContent value="rules">
        <YamlEditor initialValue={rulesYaml} onSave={onSaveRules} />
      </TabsContent>

      <TabsContent value="templates" className="space-y-4">
        <p className="text-sm text-muted-foreground">
          GitHub Actions workflows are fetched from a templates repo at submit time and injected
          into citizen app repositories. K8s scaffolds from the same repo are exposed to coding agents.
        </p>
        <CiTemplatesRepoCard orgSlug={orgSlug} />
      </TabsContent>

      <TabsContent value="prompts" className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Customize AI prompts for coding agents and internal backend services.
        </p>
        <PromptsManager orgSlug={orgSlug} initialPrompts={prompts} />
      </TabsContent>

      <TabsContent value="sso" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {["GitHub", "Okta", "Google"].map((provider) => (
            <div key={provider} className="rounded-lg border p-4">
              <p className="font-medium">{provider}</p>
              <Badge variant={config.sso_enabled ? "success" : "secondary"} className="mt-2">
                {config.sso_enabled ? "Configured" : "Not configured"}
              </Badge>
            </div>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="integrations" className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <GithubAppIntegrationCard
            orgSlug={orgSlug}
            installed={Boolean(config.github_app_installed)}
          />
          <div className="rounded-lg border p-4">
            <p className="font-medium">ArgoCD</p>
            <p className="mt-1 text-sm text-muted-foreground font-mono">
              {String(config.argocd_url ?? "Not configured")}
            </p>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="users" className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Create org users and manage passwords for email sign-in.
        </p>
        <UsersManager orgSlug={orgSlug} />
      </TabsContent>
    </Tabs>
  );
}
