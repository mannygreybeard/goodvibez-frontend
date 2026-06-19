"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProjectScoresResponse } from "@/lib/api-create-client";

interface ProjectGradesTabProps {
  scores: ProjectScoresResponse;
}

export function ProjectGradesTab({ scores }: ProjectGradesTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Score History</CardTitle>
      </CardHeader>
      <CardContent>
        {scores.history.length === 0 ? (
          <p className="text-sm text-muted-foreground">No score history yet.</p>
        ) : (
          <div className="space-y-3">
            {scores.history.map((entry, index) => (
              <div
                key={entry.computed_at ?? `entry-${index}`}
                className="flex flex-col gap-2 rounded-lg border px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-muted-foreground">
                  {entry.computed_at ? new Date(entry.computed_at).toLocaleString() : "—"}
                </span>
                <div className="flex flex-wrap gap-4">
                  <span>
                    Security: <strong className="text-rose-600">{fmt(entry.security_score)}</strong>
                  </span>
                  <span>
                    Pipeline: <strong className="text-vibe-green">{fmt(entry.pipeline_score)}</strong>
                  </span>
                  <span>
                    Community: <strong className="text-vibe-blue">{fmt(entry.community_score)}</strong>
                  </span>
                  <span>
                    Composite: <strong>{fmt(entry.composite_score)}</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function fmt(value: number | null | undefined): string {
  if (value == null) return "—";
  return String(Math.round(value));
}
