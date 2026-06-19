"use client";

import {
  Building2,
  Code2,
  FileCode2,
  GitBranch,
  KeyRound,
  MessageSquareText,
  Plug,
  Shield,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { GithubAppIntegrationCard } from "@/components/admin/github-app-integration-card";
import { CiTemplatesRepoCard } from "@/components/admin/ci-templates-repo-card";
import { UsersManager } from "@/components/settings/users-manager";
import { RulesManager } from "./rules-manager";
import { PromptsManager } from "./prompts-manager";
import { cn } from "@/lib/utils";
import type { PromptRecord } from "@/lib/api-create-client";

interface ConfigTabsProps {
  orgSlug: string;
  orgDisplayName: string;
  config: Record<string, unknown>;
  prompts: PromptRecord[];
}

type NavItem = {
  value: string;
  label: string;
  description: string;
  icon: LucideIcon;
};

type NavSection = {
  label: string;
  items: NavItem[];
};

const navSections: NavSection[] = [
  {
    label: "Organization",
    items: [
      {
        value: "general",
        label: "General",
        description: "Organization name and identifier.",
        icon: Building2,
      },
    ],
  },
  {
    label: "Policies",
    items: [
      {
        value: "security",
        label: "Security",
        description: "Scanning and secrets detection policies.",
        icon: ShieldCheck,
      },
      {
        value: "resources",
        label: "Resources",
        description: "CPU, memory, and replica limits for citizen apps.",
        icon: Code2,
      },
      {
        value: "rules",
        label: "Rules",
        description: "Submission rules enforced by agents and the validation pipeline.",
        icon: FileCode2,
      },
    ],
  },
  {
    label: "Agent & Deploy",
    items: [
      {
        value: "templates",
        label: "Templates",
        description: "CI workflows and K8s scaffolds injected at submit time.",
        icon: GitBranch,
      },
      {
        value: "prompts",
        label: "Prompts",
        description: "Customize AI prompts for coding agents and backend services.",
        icon: MessageSquareText,
      },
    ],
  },
  {
    label: "Access",
    items: [
      {
        value: "sso",
        label: "SSO",
        description: "Single sign-on provider configuration.",
        icon: KeyRound,
      },
      {
        value: "integrations",
        label: "Integrations",
        description: "GitHub App, ArgoCD, and external service connections.",
        icon: Plug,
      },
      {
        value: "users",
        label: "Users",
        description: "Create org users and manage passwords for email sign-in.",
        icon: Users,
      },
    ],
  },
];

const navItems = navSections.flatMap((section) => section.items);

export function ConfigTabs({
  orgSlug,
  orgDisplayName,
  config,
  prompts,
}: ConfigTabsProps) {
  return (
    <Tabs defaultValue="general" className="flex min-h-full w-full flex-col lg:flex-row">
      <aside className="w-full shrink-0 border-b bg-muted/30 lg:w-60 lg:border-b-0 lg:border-r xl:w-64">
        <TabsList className="flex h-auto w-full flex-col items-stretch gap-4 rounded-none border-0 bg-transparent p-4 lg:sticky lg:top-0 lg:p-5">
          {navSections.map((section) => (
            <div key={section.label} className="space-y-1">
              <p className="px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {section.label}
              </p>
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <TabsTrigger
                    key={item.value}
                    value={item.value}
                    className={cn(
                      "flex w-full items-center justify-start gap-2 rounded-md px-2 py-2 text-left text-sm font-medium",
                      "data-[state=active]:bg-vibe-green/10 data-[state=active]:text-vibe-green data-[state=active]:shadow-none",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </TabsTrigger>
                );
              })}
            </div>
          ))}
        </TabsList>
      </aside>

      <div className="min-w-0 flex-1 overflow-auto p-6 lg:p-8">
        <div className="mx-auto max-w-4xl space-y-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-vibe-green/10">
              <Shield className="h-5 w-5 text-vibe-green" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Organization Admin</h1>
              <p className="text-muted-foreground">
                Configure security, rules, and integrations for {orgDisplayName}
              </p>
            </div>
          </div>

          {navItems.map((item) => (
            <TabsContent key={item.value} value={item.value} className="mt-0 space-y-6">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">{item.label}</h2>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>

            {item.value === "general" && (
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
            )}

            {item.value === "security" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border p-4">
                  <p className="font-medium">SAST Scanning</p>
                  <p className="text-sm text-muted-foreground">Required on all submissions</p>
                  <Badge variant="success" className="mt-2">
                    Enabled
                  </Badge>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="font-medium">Secrets Detection</p>
                  <p className="text-sm text-muted-foreground">Block commits with secrets</p>
                  <Badge variant="success" className="mt-2">
                    Enabled
                  </Badge>
                </div>
              </div>
            )}

            {item.value === "resources" && (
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
            )}

            {item.value === "rules" && <RulesManager orgSlug={orgSlug} />}

            {item.value === "templates" && <CiTemplatesRepoCard orgSlug={orgSlug} />}

            {item.value === "prompts" && (
              <PromptsManager orgSlug={orgSlug} initialPrompts={prompts} />
            )}

            {item.value === "sso" && (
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
            )}

            {item.value === "integrations" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <GithubAppIntegrationCard
                  orgSlug={orgSlug}
                  installed={Boolean(config.github_app_installed)}
                />
                <div className="rounded-lg border p-4">
                  <p className="font-medium">ArgoCD</p>
                  <p className="mt-1 font-mono text-sm text-muted-foreground">
                    {String(config.argocd_url ?? "Not configured")}
                  </p>
                </div>
              </div>
            )}

            {item.value === "users" && <UsersManager orgSlug={orgSlug} />}
            </TabsContent>
          ))}
        </div>
      </div>
    </Tabs>
  );
}
