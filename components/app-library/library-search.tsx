"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { AppProject } from "@/lib/mock-data";
import {
  collectLibraryTags,
  filterLibraryProjects,
  hasActiveLibraryFilters,
  type LibrarySearchFilters,
} from "@/lib/library-utils";
import { LibraryAppCard } from "@/components/app-library/library-app-card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface LibrarySearchProps {
  orgSlug: string;
  projects: AppProject[];
}

const EMPTY_FILTERS: LibrarySearchFilters = {
  name: "",
  owner: "",
  selectedTags: [],
  minThumbsUp: "",
  minThumbsDown: "",
};

export function LibrarySearch({ orgSlug, projects }: LibrarySearchProps) {
  const [filters, setFilters] = useState<LibrarySearchFilters>(EMPTY_FILTERS);
  const availableTags = useMemo(() => collectLibraryTags(projects), [projects]);
  const results = useMemo(() => filterLibraryProjects(projects, filters), [projects, filters]);
  const active = hasActiveLibraryFilters(filters);

  function updateFilter<K extends keyof LibrarySearchFilters>(key: K, value: LibrarySearchFilters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function toggleTag(tag: string) {
    setFilters((current) => {
      const selected = current.selectedTags.includes(tag)
        ? current.selectedTags.filter((item) => item !== tag)
        : [...current.selectedTags, tag];
      return { ...current, selectedTags: selected };
    });
  }

  return (
    <section className="space-y-6 border-t pt-10">
      <div>
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-vibe-blue" />
          <h2 className="text-lg font-semibold">Search Apps</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Filter the full library by app name, owner, tags, or vote counts
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="library-search-name">App name</Label>
          <Input
            id="library-search-name"
            placeholder="Search by name..."
            value={filters.name}
            onChange={(event) => updateFilter("name", event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="library-search-owner">User</Label>
          <Input
            id="library-search-owner"
            placeholder="Search by owner..."
            value={filters.owner}
            onChange={(event) => updateFilter("owner", event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="library-search-thumbs-up">Min thumbs up</Label>
          <Input
            id="library-search-thumbs-up"
            type="number"
            min={0}
            placeholder="Any"
            value={filters.minThumbsUp}
            onChange={(event) => updateFilter("minThumbsUp", event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="library-search-thumbs-down">Min thumbs down</Label>
          <Input
            id="library-search-thumbs-down"
            type="number"
            min={0}
            placeholder="Any"
            value={filters.minThumbsDown}
            onChange={(event) => updateFilter("minThumbsDown", event.target.value)}
          />
        </div>
      </div>

      {availableTags.length > 0 && (
        <div className="space-y-2">
          <Label>Tags</Label>
          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag) => {
              const selected = filters.selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Badge
                    variant={selected ? "success" : "outline"}
                    className={cn("cursor-pointer", selected && "border-vibe-green")}
                  >
                    {tag}
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {!active ? (
          <p className="text-sm text-muted-foreground">
            Enter a filter above to search the full library.
          </p>
        ) : results.length === 0 ? (
          <p className="text-sm text-muted-foreground">No apps match your filters.</p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              {results.length} app{results.length === 1 ? "" : "s"} found
            </p>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((project) => (
                <LibraryAppCard key={project.id} orgSlug={orgSlug} project={project} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
