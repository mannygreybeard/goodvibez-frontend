"use client";

import type { ReactNode } from "react";
import { Copy, KeyRound, Sparkles, ShieldCheck, Terminal, Upload } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AgentWorkflowGuideProps {
  orgSlug: string;
  apiUrl: string;
  orgDisplayName: string;
}

interface WorkflowStep {
  title: string;
  icon?: typeof Terminal;
  body: ReactNode;
  code?: string;
}

function StepList({ steps }: { steps: WorkflowStep[] }) {
  return (
    <ol className="space-y-6">
      {steps.map((step, index) => {
        const Icon = step.icon;
        return (
          <li key={step.title} className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-vibe-green/10 text-xs font-bold text-vibe-green">
              {index + 1}
            </span>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-medium flex items-center gap-1.5">
                {Icon && <Icon className="h-3.5 w-3.5" />}
                {step.title}
              </p>
              <div className="text-muted-foreground">{step.body}</div>
              {step.code && (
                <pre className="overflow-x-auto rounded-lg bg-muted/50 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground">
                  {step.code}
                </pre>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function cursorMcpJson(apiUrl: string, orgSlug: string) {
  return `{
  "mcpServers": {
    "goodvibez": {
      "command": "goodvibez-mcp",
      "env": {
        "GOODVIBEZ_API_URL": "${apiUrl}",
        "GOODVIBEZ_ORG_SLUG": "${orgSlug}",
        "GOODVIBEZ_API_KEY": "gv_live_your_key_here"
      }
    }
  }
}`;
}

function claudeMcpAdd(apiUrl: string, orgSlug: string) {
  return `claude mcp add --transport stdio goodvibez \\
  --env GOODVIBEZ_API_URL=${apiUrl} \\
  --env GOODVIBEZ_ORG_SLUG=${orgSlug} \\
  --env GOODVIBEZ_API_KEY=gv_your_key_here \\
  -- goodvibez-mcp`;
}

function cursorSteps(apiUrl: string, orgSlug: string, orgDisplayName: string): WorkflowStep[] {
  return [
    {
      title: "Install the GoodVibez MCP server",
      icon: Terminal,
      body: "Install the Python package on your machine. Cursor launches it as a local stdio process.",
      code: "pip install goodvibez-mcp",
    },
    {
      title: "Create an API key",
      icon: KeyRound,
      body: (
        <>
          Open the <span className="text-vibe-blue">profile menu</span> and create an API key for{" "}
          {orgDisplayName}. You will pass it as{" "}
          <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">GOODVIBEZ_API_KEY</code> in the
          next step. Keys are org-scoped and inherit your RBAC permissions.
        </>
      ),
    },
    {
      title: "Configure Cursor",
      icon: Terminal,
      body: (
        <>
          Add the server to <code className="font-mono text-xs">~/.cursor/mcp.json</code> (global) or{" "}
          <code className="font-mono text-xs">.cursor/mcp.json</code> (project). Restart Cursor, then
          confirm <code className="font-mono text-xs">goodvibez</code> is connected under{" "}
          <strong className="font-medium text-foreground">Settings → Tools &amp; MCP</strong>.
        </>
      ),
      code: cursorMcpJson(apiUrl, orgSlug),
    },
    {
      title: "Start with a submission prompt",
      icon: Sparkles,
      body: (
        <div className="space-y-3">
          <p>Pick one way to kick off the workflow:</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border bg-background p-3 space-y-1">
              <p className="flex items-center gap-1.5 font-medium text-foreground">
                <Copy className="h-3.5 w-3.5 text-vibe-blue" />
                Copy a prompt
              </p>
              <p className="text-xs">
                Use <strong className="font-medium text-foreground">Copy prompt</strong> in Available
                Prompts below, paste into Cursor chat, and fill in{" "}
                <code className="font-mono text-xs">{`{{PLACEHOLDER}}`}</code> values.
              </p>
            </div>
            <div className="rounded-lg border bg-background p-3 space-y-1">
              <p className="flex items-center gap-1.5 font-medium text-foreground">
                <Sparkles className="h-3.5 w-3.5 text-vibe-green" />
                MCP prompt picker
              </p>
              <p className="text-xs">
                Select <code className="font-mono text-xs">submit_existing_app</code> or{" "}
                <code className="font-mono text-xs">create_new_app</code> from the{" "}
                <code className="font-mono text-xs">goodvibez</code> server. Optional args (e.g.{" "}
                <code className="font-mono text-xs">project_name</code>) pre-fill placeholders.
              </p>
            </div>
          </div>
          <p className="text-xs">
            The prompt tells the agent which MCP tools to call — approve tool requests when Cursor asks.
          </p>
        </div>
      ),
    },
    {
      title: "Agent loads org context and rules",
      body: (
        <>
          The agent calls <code className="font-mono text-xs">get_context</code>,{" "}
          <code className="font-mono text-xs">get_rules</code>,{" "}
          <code className="font-mono text-xs">get_restrictions</code>, and{" "}
          <code className="font-mono text-xs">get_deployment_requirements</code>.
        </>
      ),
    },
    {
      title: "Agent fetches templates and builds",
      body: (
        <>
          The agent calls <code className="font-mono text-xs">get_templates</code>, then generates or
          adapts application code locally to match {orgDisplayName} standards, including k8s{" "}
          <code className="font-mono text-xs">resources.limits</code> within{" "}
          <code className="font-mono text-xs">deployment.resources</code> from{" "}
          <code className="font-mono text-xs">get_deployment_requirements</code>.
        </>
      ),
    },
    {
      title: "Agent validates before upload",
      icon: ShieldCheck,
      body: (
        <>
          The agent calls <code className="font-mono text-xs">validate_submission</code> with{" "}
          <code className="font-mono text-xs">zip_path</code> and fixes any reported errors.
        </>
      ),
    },
    {
      title: "Agent submits via ZIP",
      icon: Upload,
      body: (
        <>
          The agent calls <code className="font-mono text-xs">submit_project</code>. The backend
          validates, creates a GitHub repo, and triggers deployment.
        </>
      ),
    },
    {
      title: "Monitor scores",
      body: "Pipeline grades and community votes appear on the project detail page in GoodVibez.",
    },
  ];
}

function claudeCodeSteps(apiUrl: string, orgSlug: string, orgDisplayName: string): WorkflowStep[] {
  return [
    {
      title: "Install the GoodVibez MCP server",
      icon: Terminal,
      body: "Install the Python package before registering it with Claude Code.",
      code: "pip install goodvibez-mcp",
    },
    {
      title: "Create an API key",
      icon: KeyRound,
      body: (
        <>
          Open the <span className="text-vibe-blue">profile menu</span> and create an API key for{" "}
          {orgDisplayName}. Use it as{" "}
          <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">GOODVIBEZ_API_KEY</code> when
          adding the server.
        </>
      ),
    },
    {
      title: "Register the MCP server",
      icon: Terminal,
      body: (
        <>
          Run from your project directory. Use <code className="font-mono text-xs">--scope project</code>{" "}
          to write a team-shared <code className="font-mono text-xs">.mcp.json</code>, or omit the flag
          for a local-only entry in <code className="font-mono text-xs">~/.claude.json</code>.
        </>
      ),
      code: claudeMcpAdd(apiUrl, orgSlug),
    },
    {
      title: "Verify the connection",
      icon: Terminal,
      body: (
        <>
          Confirm <code className="font-mono text-xs">goodvibez</code> shows as connected. Inside a
          session, run <code className="font-mono text-xs">/mcp</code> to inspect tools and prompts.
        </>
      ),
      code: "claude mcp list\nclaude mcp get goodvibez",
    },
    {
      title: "Start with a submission prompt",
      icon: Sparkles,
      body: (
        <div className="space-y-3">
          <p>Pick one way to kick off the workflow:</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border bg-background p-3 space-y-1">
              <p className="flex items-center gap-1.5 font-medium text-foreground">
                <Copy className="h-3.5 w-3.5 text-vibe-blue" />
                Copy a prompt
              </p>
              <p className="text-xs">
                Copy from Available Prompts below, paste into your Claude Code session, and fill in
                placeholders.
              </p>
            </div>
            <div className="rounded-lg border bg-background p-3 space-y-1">
              <p className="flex items-center gap-1.5 font-medium text-foreground">
                <Sparkles className="h-3.5 w-3.5 text-vibe-green" />
                MCP slash command
              </p>
              <p className="text-xs">
                Type <code className="font-mono text-xs">/</code> and select{" "}
                <code className="font-mono text-xs">mcp__goodvibez__submit_existing_app</code> or{" "}
                <code className="font-mono text-xs">mcp__goodvibez__create_new_app</code>.
              </p>
            </div>
          </div>
        </div>
      ),
      code: `/mcp__goodvibez__submit_existing_app
/mcp__goodvibez__submit_existing_app /path/to/app my-app "Invoice helper"
/mcp__goodvibez__create_new_app my-app "A demo citizen app" python`,
    },
    {
      title: "Agent loads org context and rules",
      body: (
        <>
          The agent calls <code className="font-mono text-xs">get_context</code>,{" "}
          <code className="font-mono text-xs">get_rules</code>,{" "}
          <code className="font-mono text-xs">get_restrictions</code>, and{" "}
          <code className="font-mono text-xs">get_deployment_requirements</code>.
        </>
      ),
    },
    {
      title: "Agent fetches templates and builds",
      body: (
        <>
          The agent calls <code className="font-mono text-xs">get_templates</code>, then generates or
          adapts application code locally, including k8s{" "}
          <code className="font-mono text-xs">resources.limits</code> within{" "}
          <code className="font-mono text-xs">deployment.resources</code> from{" "}
          <code className="font-mono text-xs">get_deployment_requirements</code>.
        </>
      ),
    },
    {
      title: "Agent validates before upload",
      icon: ShieldCheck,
      body: (
        <>
          The agent calls <code className="font-mono text-xs">validate_submission</code> with{" "}
          <code className="font-mono text-xs">zip_path</code> and fixes any reported errors.
        </>
      ),
    },
    {
      title: "Agent submits via ZIP",
      icon: Upload,
      body: (
        <>
          The agent calls <code className="font-mono text-xs">submit_project</code>. The backend
          validates, creates a GitHub repo, and triggers deployment.
        </>
      ),
    },
    {
      title: "Monitor scores",
      body: "Pipeline grades and community votes appear on the project detail page in GoodVibez.",
    },
  ];
}

export function AgentWorkflowGuide({ orgSlug, apiUrl, orgDisplayName }: AgentWorkflowGuideProps) {
  return (
    <div className="text-sm">
      <Tabs defaultValue="cursor">
        <TabsList>
          <TabsTrigger value="cursor">Cursor</TabsTrigger>
          <TabsTrigger value="claude-code">Claude Code</TabsTrigger>
        </TabsList>

        <TabsContent value="cursor" className="mt-6">
          <StepList steps={cursorSteps(apiUrl, orgSlug, orgDisplayName)} />
        </TabsContent>

        <TabsContent value="claude-code" className="mt-6">
          <StepList steps={claudeCodeSteps(apiUrl, orgSlug, orgDisplayName)} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
