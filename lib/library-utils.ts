import type { AppProject } from "@/lib/mock-data";

export const LIBRARY_SECTION_LIMIT = 5;

export function sortTrendingProjects(projects: AppProject[]): AppProject[] {
  return [...projects].sort((a, b) => b.thumbs_up - a.thumbs_up).slice(0, LIBRARY_SECTION_LIMIT);
}

export function sortLatestProjects(projects: AppProject[]): AppProject[] {
  return [...projects]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, LIBRARY_SECTION_LIMIT);
}

export function sortPopularProjects(projects: AppProject[]): AppProject[] {
  return [...projects]
    .sort((a, b) => b.composite_score - a.composite_score)
    .slice(0, LIBRARY_SECTION_LIMIT);
}

export function collectLibraryTags(projects: AppProject[]): string[] {
  const tags = new Set<string>();
  for (const project of projects) {
    for (const tag of project.tags ?? []) {
      if (tag.trim()) {
        tags.add(tag);
      }
    }
  }
  return [...tags].sort((a, b) => a.localeCompare(b));
}

export interface LibrarySearchFilters {
  name: string;
  owner: string;
  selectedTags: string[];
  minThumbsUp: string;
  minThumbsDown: string;
}

export function hasActiveLibraryFilters(filters: LibrarySearchFilters): boolean {
  return (
    filters.name.trim().length > 0 ||
    filters.owner.trim().length > 0 ||
    filters.selectedTags.length > 0 ||
    filters.minThumbsUp.trim().length > 0 ||
    filters.minThumbsDown.trim().length > 0
  );
}

export function filterLibraryProjects(
  projects: AppProject[],
  filters: LibrarySearchFilters,
): AppProject[] {
  if (!hasActiveLibraryFilters(filters)) {
    return [];
  }

  const nameQuery = filters.name.trim().toLowerCase();
  const ownerQuery = filters.owner.trim().toLowerCase();
  const minUp = filters.minThumbsUp.trim() ? Number(filters.minThumbsUp) : null;
  const minDown = filters.minThumbsDown.trim() ? Number(filters.minThumbsDown) : null;

  return projects.filter((project) => {
    if (nameQuery && !project.name.toLowerCase().includes(nameQuery)) {
      return false;
    }
    if (ownerQuery && !(project.owner ?? "").toLowerCase().includes(ownerQuery)) {
      return false;
    }
    if (filters.selectedTags.length > 0) {
      const projectTags = new Set(project.tags ?? []);
      const matchesTag = filters.selectedTags.some((tag) => projectTags.has(tag));
      if (!matchesTag) {
        return false;
      }
    }
    if (minUp !== null && !Number.isNaN(minUp) && project.thumbs_up < minUp) {
      return false;
    }
    if (minDown !== null && !Number.isNaN(minDown) && project.thumbs_down < minDown) {
      return false;
    }
    return true;
  });
}
