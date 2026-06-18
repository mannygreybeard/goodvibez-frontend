import { Bot, Terminal, KeyRound, Upload, Rocket, ShieldCheck } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const MCP_TOOLS = [
  { name: "get_context", description: "Fetch org-specific agent context (settings, workflow hints)" },
  { name: "get_rules", description: "Fetch coding rules and standards for this organization" },
  { name: "get_templates", description: "List workflow and scaffold templates to inject into projects" },
  { name: "get_restrictions", description: "Fetch prohibited dependencies, patterns, and size limits" },
  { name: "get_deployment_requirements", description: "Fetch runtime, infra, and health-check requirements" },
  { name: "validate_submission", description: "Pre-flight validation — pass zip_path to inspect the ZIP archive" },
  { name: "submit_project", description: "Upload ZIP submission for pipeline processing (API key auth)" },
];

export default async function McpDocsPage() {
  const org = await getOrgContext();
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
            <Terminal className="h-4 w-4" />
            Installation
          </CardTitle>
          <CardDescription>
            Install the GoodVibez MCP server and configure your agent
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-muted/50 p-4 font-mono text-sm space-y-3">
            <p className="text-muted-foreground"># Install via pip</p>
            <p>pip install goodvibez-mcp</p>
            <p className="text-muted-foreground mt-4"># Cursor MCP config (~/.cursor/mcp.json)</p>
            <pre className="whitespace-pre-wrap">{`{
  "mcpServers": {
    "goodvibez": {
      "command": "goodvibez-mcp",
      "env": {
        "GOODVIBEZ_API_URL": "${apiUrl}",
        "GOODVIBEZ_ORG_SLUG": "${org.slug}",
        "GOODVIBEZ_API_KEY": "gv_live_your_key_here"
      }
    }
  }
}`}</pre>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <KeyRound className="h-4 w-4" />
            Authentication
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>
            Create an API key from the{" "}
            <a href="/settings" className="text-vibe-blue hover:underline">Settings page</a>{" "}
            and set it as <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">GOODVIBEZ_API_KEY</code>.
          </p>
          <p className="text-muted-foreground">
            Keys are scoped to your organization ({org.displayName}) and inherit your RBAC permissions.
          </p>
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
          <CardTitle className="text-base flex items-center gap-2">
            <Rocket className="h-4 w-4" />
            Typical Agent Workflow
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-4 text-sm">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-vibe-green/10 text-xs font-bold text-vibe-green">1</span>
              <div>
                <p className="font-medium">Load org context and rules</p>
                <p className="text-muted-foreground">Agent calls <code className="font-mono text-xs">get_context</code>, <code className="font-mono text-xs">get_rules</code>, <code className="font-mono text-xs">get_restrictions</code>, and <code className="font-mono text-xs">get_deployment_requirements</code> to learn constraints.</p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-vibe-green/10 text-xs font-bold text-vibe-green">2</span>
              <div>
                <p className="font-medium">Fetch templates</p>
                <p className="text-muted-foreground">Agent calls <code className="font-mono text-xs">get_templates</code> for workflow scaffolds, then generates application code locally.</p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-vibe-green/10 text-xs font-bold text-vibe-green">3</span>
              <div>
                <p className="font-medium flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" /> Validate before upload
                </p>
                <p className="text-muted-foreground">Agent calls <code className="font-mono text-xs">validate_submission</code> with <code className="font-mono text-xs">zip_path</code> to run full ZIP validation against org rules.</p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-vibe-green/10 text-xs font-bold text-vibe-green">4</span>
              <div>
                <p className="font-medium flex items-center gap-1">
                  <Upload className="h-3.5 w-3.5" /> Submit via ZIP
                </p>
                <p className="text-muted-foreground">Agent calls <code className="font-mono text-xs">submit_project</code> with a ZIP archive. Backend validates, creates a GitHub repo, and triggers deployment.</p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-vibe-green/10 text-xs font-bold text-vibe-green">5</span>
              <div>
                <p className="font-medium">Monitor scores</p>
                <p className="text-muted-foreground">Pipeline grades and community votes appear on the project detail page.</p>
              </div>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
