import { Flame, Clock, Star } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import {
  getTrendingProjects,
  getLatestProjects,
  getPopularProjects,
} from "@/lib/api-client";
import { TrendingSection } from "@/components/marketplace/trending-section";

export default async function MarketplacePage() {
  const org = await getOrgContext();
  const [trending, latest, popular] = await Promise.all([
    getTrendingProjects(org.slug),
    getLatestProjects(org.slug),
    getPopularProjects(org.slug),
  ]);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Marketplace</h1>
        <p className="text-muted-foreground">
          Discover and deploy apps built by your organization
        </p>
      </div>

      <TrendingSection
        title="Trending"
        projects={trending}
        icon={<Flame className="h-5 w-5 text-orange-500" />}
      />
      <TrendingSection
        title="Latest"
        projects={latest}
        icon={<Clock className="h-5 w-5 text-vibe-blue" />}
      />
      <TrendingSection
        title="Most Popular"
        projects={popular}
        icon={<Star className="h-5 w-5 text-amber-500" />}
      />
    </div>
  );
}
