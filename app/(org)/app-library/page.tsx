import { Flame, Clock, Star } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import {
  getTrendingProjects,
  getLatestProjects,
  getPopularProjects,
} from "@/lib/api-client";
import { LibrarySection } from "@/components/app-library/library-section";

export default async function AppLibraryPage() {
  const org = await getOrgContext();
  const [trending, latest, popular] = await Promise.all([
    getTrendingProjects(org.slug),
    getLatestProjects(org.slug),
    getPopularProjects(org.slug),
  ]);

  const hasApps = trending.length + latest.length + popular.length > 0;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">App Library</h1>
        <p className="text-muted-foreground">
          Browse apps deployed through GoodVibez and vote on your favorites
        </p>
      </div>

      {!hasApps ? (
        <p className="text-center text-muted-foreground py-12">
          No deployed apps yet. Submit an app via MCP to get started.
        </p>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3 lg:gap-0">
          <LibrarySection
            orgSlug={org.slug}
            title="Trending"
            projects={trending}
            icon={<Flame className="h-5 w-5 text-orange-500" />}
          />
          <LibrarySection
            orgSlug={org.slug}
            title="Latest"
            projects={latest}
            icon={<Clock className="h-5 w-5 text-vibe-blue" />}
          />
          <LibrarySection
            orgSlug={org.slug}
            title="Most Popular"
            projects={popular}
            icon={<Star className="h-5 w-5 text-amber-500" />}
          />
        </div>
      )}
    </div>
  );
}
