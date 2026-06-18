import { Trophy, Medal } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import { getContributors, getTopApps } from "@/lib/api-client";
import { AppCard } from "@/components/marketplace/app-card";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const rankColors = ["text-amber-500", "text-muted-foreground", "text-amber-700"];

export default async function LeaderboardPage() {
  const org = await getOrgContext();
  const [contributors, topApps] = await Promise.all([
    getContributors(org.slug),
    getTopApps(org.slug),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Leaderboard</h1>
        <p className="text-muted-foreground">Top contributors and apps in your organization</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-vibe-green" />
            <h2 className="text-lg font-semibold">Top Contributors</h2>
          </div>
          <Card>
            <CardContent className="p-0">
              {contributors.map((contributor, i) => (
                <div
                  key={contributor.id}
                  className="flex items-center gap-4 border-b px-4 py-3 last:border-0"
                >
                  <span className={`text-lg font-bold w-6 ${rankColors[i] ?? "text-muted-foreground"}`}>
                    {contributor.rank <= 3 ? (
                      <Medal className="h-5 w-5" />
                    ) : (
                      contributor.rank
                    )}
                  </span>
                  {contributor.avatar_url ? (
                    <img
                      src={contributor.avatar_url}
                      alt={contributor.name}
                      className="h-9 w-9 rounded-full"
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-sm font-medium">
                      {contributor.name.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{contributor.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {contributor.projects} projects
                    </p>
                  </div>
                  <Badge variant="success">{contributor.score} pts</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-vibe-blue" />
            <h2 className="text-lg font-semibold">Top Apps</h2>
          </div>
          <div className="space-y-3">
            {topApps.map((project, i) => (
              <div key={project.id} className="flex items-center gap-3">
                <span className="text-sm font-bold text-muted-foreground w-5">
                  #{i + 1}
                </span>
                <div className="flex-1">
                  <AppCard project={project} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
