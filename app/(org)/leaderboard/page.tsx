import Link from "next/link";
import { Trophy, Medal } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import { getContributors, getTopApps } from "@/lib/api-client";
import { ContributorsList } from "@/components/leaderboard/contributors-list";
import { AppCard } from "@/components/marketplace/app-card";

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
          <ContributorsList orgSlug={org.slug} contributors={contributors} />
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
                  <Link href={`/projects/${project.id}`}>
                    <AppCard project={project} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
