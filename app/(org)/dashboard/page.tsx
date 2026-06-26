import Link from "next/link";
import { Plus, Rocket, Library, Wrench } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import { getMyProjects } from "@/lib/api-client";
import { AppCard } from "@/components/marketplace/app-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default async function DashboardPage() {
  const org = await getOrgContext();
  const projects = await getMyProjects(org.slug);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Your apps and quick actions</p>
        </div>
        <Button variant="vibe" asChild>
          <Link href="/docs/mcp">
            <Plus className="h-4 w-4" />
            New App
          </Link>
        </Button>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Your Apps</h2>
        {projects.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <AppCard project={project} />
              </Link>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No apps yet. Submit one via MCP to get started.
            </CardContent>
          </Card>
        )}
      </section>

      <section className="max-w-sm space-y-4">
        <h2 className="text-lg font-semibold">Quick Actions</h2>
        <div className="space-y-2">
          <Button variant="outline" className="w-full justify-start" asChild>
            <Link href="/app-library">
              <Library className="h-4 w-4" />
              Browse App Library
            </Link>
          </Button>
          <Button variant="outline" className="w-full justify-start" asChild>
            <Link href="/org-tools">
              <Wrench className="h-4 w-4" />
              Org Tools
            </Link>
          </Button>
          <Button variant="outline" className="w-full justify-start" asChild>
            <Link href="/docs/mcp">
              <Rocket className="h-4 w-4" />
              MCP Setup Guide
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
