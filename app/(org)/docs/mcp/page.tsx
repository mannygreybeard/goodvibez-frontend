import { Bot, Rocket } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import { getPrompts } from "@/lib/api-client";
import { ExamplePromptsGrid } from "@/components/docs/example-prompts-grid";
import { AgentWorkflowGuide } from "@/components/docs/agent-workflow-guide";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const MCP_TOOLS = [
  { name: "get_context", description: "Fetch org-specific agent context (settings, workflow hints)" },
  { name: "get_rules", description: "Fetch coding rules and standards for this organization" },
  { name: "get_templates", description: "List workflow and scaffold templates to inject into projects" },
  { name: "get_restrictions", description: "Fetch prohibited dependencies, patterns, and size limits" },
  { name: "get_deployment_requirements", description: "Fetch k8s manifest requirements and deployment.resources limits (CPU, memory, replicas)" },
  { name: "validate_submission", description: "Pre-flight validation — pass zip_path to inspect the ZIP archive" },
  { name: "submit_project", description: "Upload ZIP submission for pipeline processing (API key auth)" },
];

export default async function McpDocsPage() {
  const org = await getOrgContext();
  const featuredPrompts = await getPrompts(org.slug, { featured: true });
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-vibe-blue/10">
          <Bot className="h-5 w-5 text-vibe-blue" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">MCP Setup Guide</h1>
          <p className="text-muted-foreground">
            Connect AI coding agents to GoodVibez via the Model Context Protocol
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Rocket className="h-4 w-4" />
            Agent Workflow
          </CardTitle>
          <CardDescription>
            Select your coding agent for install, setup, and end-to-end submission steps
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AgentWorkflowGuide
            orgSlug={org.slug}
            apiUrl={apiUrl}
            orgDisplayName={org.displayName}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Available Tools</CardTitle>
          <CardDescription>MCP tools exposed by the GoodVibez server</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {MCP_TOOLS.map((tool) => (
              <div
                key={tool.name}
                className="flex items-start justify-between rounded-lg border p-3"
              >
                <div>
                  <p className="font-mono text-sm font-medium">{tool.name}</p>
                  <p className="text-sm text-muted-foreground">{tool.description}</p>
                </div>
                <Badge variant="info">tool</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Available Prompts</CardTitle>
          <CardDescription>
            Starter prompts for submission workflows — copy into chat or invoke via MCP
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ExamplePromptsGrid prompts={featuredPrompts} />
        </CardContent>
      </Card>
    </div>
  );
}
