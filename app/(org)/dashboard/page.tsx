import Link from "next/link";
import { Plus, Rocket, Library, Wrench } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import { getMyProjects, getActivity } from "@/lib/api-client";
import { AppCard } from "@/components/marketplace/app-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const activityIcons = {
  deploy: Rocket,
  submit: Plus,
  vote: Library,
  promote: Wrench,
};

export default async function DashboardPage() {
  const org = await getOrgContext();
  const [projects, activity] = await Promise.all([
    getMyProjects(org.slug),
    getActivity(org.slug),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Your apps and recent activity</p>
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

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold">Recent Activity</h2>
          <div className="space-y-2">
            {activity.map((item) => {
              const Icon = activityIcons[item.type];
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-lg border p-3"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-vibe-green/10">
                    <Icon className="h-4 w-4 text-vibe-green" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.user_name} · {new Date(item.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  {item.project_name && (
                    <Badge variant="secondary" className="shrink-0">
                      {item.project_name}
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-4">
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
    </div>
  );
}
