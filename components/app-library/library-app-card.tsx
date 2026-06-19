import Link from "next/link";
import { User } from "lucide-react";
import { AppCard } from "@/components/marketplace/app-card";
import { VoteButtons } from "@/components/app-library/vote-buttons";
import type { AppProject } from "@/lib/mock-data";

interface LibraryAppCardProps {
  orgSlug: string;
  project: AppProject;
}

export function LibraryAppCard({ orgSlug, project }: LibraryAppCardProps) {
  const canVote = !project.is_owner;

  return (
    <div className="flex h-full flex-col">
      <Link href={`/projects/${project.id}`} className="block flex-1">
        <AppCard project={project} />
      </Link>
      <div className="mt-2 flex items-center justify-between gap-2 px-1">
        <span className="flex items-center gap-1 text-xs text-muted-foreground truncate">
          <User className="h-3 w-3 shrink-0" />
          {project.owner || "Unknown"}
        </span>
        {canVote ? (
          <VoteButtons
            orgSlug={orgSlug}
            projectId={project.id}
            thumbsUp={project.thumbs_up}
            thumbsDown={project.thumbs_down}
            userVote={project.user_vote}
            compact
          />
        ) : (
          <span className="text-xs text-muted-foreground">Your app</span>
        )}
      </div>
    </div>
  );
}
