"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { getProjectScores } from "@/lib/api-client.client";
import type { ProjectScoresResponse } from "@/lib/api-create-client";
import { ProjectGradesTab } from "@/components/projects/project-grades-tab";

interface ProjectGradesTabLoaderProps {
  orgSlug: string;
  projectId: string;
}

const emptyScores: ProjectScoresResponse = {
  current: {
    security_score: null,
    pipeline_score: null,
    community_score: null,
    composite_score: null,
  },
  history: [],
};

export function ProjectGradesTabLoader({ orgSlug, projectId }: ProjectGradesTabLoaderProps) {
  const [scores, setScores] = useState<ProjectScoresResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    getProjectScores(orgSlug, projectId)
      .then((data) => {
        if (!cancelled) setScores(data);
      })
      .catch(() => {
        if (!cancelled) setScores(emptyScores);
      });
    return () => {
      cancelled = true;
    };
  }, [orgSlug, projectId]);

  if (!scores) {
    return (
      <div className="flex items-center justify-center py-12 text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading score history…
      </div>
    );
  }

  return <ProjectGradesTab scores={scores} />;
}
