"use client";

import { Flame, Clock, Star } from "lucide-react";
import type { AppProject } from "@/lib/mock-data";
import {
  sortLatestProjects,
  sortPopularProjects,
  sortTrendingProjects,
} from "@/lib/library-utils";
import { LibrarySection } from "@/components/app-library/library-section";
import { LibrarySearch } from "@/components/app-library/library-search";

interface AppLibraryViewProps {
  orgSlug: string;
  projects: AppProject[];
}

export function AppLibraryView({ orgSlug, projects }: AppLibraryViewProps) {
  const trending = sortTrendingProjects(projects);
  const latest = sortLatestProjects(projects);
  const popular = sortPopularProjects(projects);
  const hasApps = projects.length > 0;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">App Library</h1>
        <p className="text-muted-foreground">
          Browse apps deployed through GoodVibez and vote on your favorites
        </p>
      </div>

      {!hasApps ? (
        <p className="py-12 text-center text-muted-foreground">
          No deployed apps yet. Submit an app via MCP to get started.
        </p>
      ) : (
        <>
          <div className="grid gap-8 lg:grid-cols-3 lg:gap-0">
            <LibrarySection
              orgSlug={orgSlug}
              title="Trending"
              projects={trending}
              icon={<Flame className="h-5 w-5 text-orange-500" />}
            />
            <LibrarySection
              orgSlug={orgSlug}
              title="Latest"
              projects={latest}
              icon={<Clock className="h-5 w-5 text-vibe-blue" />}
            />
            <LibrarySection
              orgSlug={orgSlug}
              title="Most Popular"
              projects={popular}
              icon={<Star className="h-5 w-5 text-amber-500" />}
            />
          </div>

          <LibrarySearch orgSlug={orgSlug} projects={projects} />
        </>
      )}
    </div>
  );
}
