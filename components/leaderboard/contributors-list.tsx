"use client";

import { Medal } from "lucide-react";
import type { Contributor } from "@/lib/mock-data";
import { UserAvatar } from "@/components/user/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const rankColors = ["text-amber-500", "text-muted-foreground", "text-amber-700"];

interface ContributorsListProps {
  orgSlug: string;
  contributors: Contributor[];
}

export function ContributorsList({ orgSlug, contributors }: ContributorsListProps) {
  if (contributors.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          No contributors yet. Deploy an app to appear on the leaderboard.
        </CardContent>
      </Card>
    );
  }

  return (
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
            <UserAvatar
              orgSlug={orgSlug}
              name={contributor.name}
              avatarUrl={contributor.avatar_url}
              size="sm"
              className="h-9 w-9 text-sm"
            />
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{contributor.name}</p>
              <p className="text-xs text-muted-foreground">
                {contributor.projects} {contributor.projects === 1 ? "project" : "projects"}
              </p>
            </div>
            <Badge variant="success">{contributor.score} pts</Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
