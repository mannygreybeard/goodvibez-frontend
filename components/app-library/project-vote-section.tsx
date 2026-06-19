"use client";

import { VoteButtons } from "@/components/app-library/vote-buttons";

interface ProjectVoteSectionProps {
  orgSlug: string;
  projectId: string;
  isOwner: boolean;
  thumbsUp: number;
  thumbsDown: number;
  userVote?: 1 | 5 | null;
}

export function ProjectVoteSection({
  orgSlug,
  projectId,
  isOwner,
  thumbsUp,
  thumbsDown,
  userVote,
}: ProjectVoteSectionProps) {
  if (isOwner) {
    return (
      <p className="text-sm text-muted-foreground">
        {thumbsUp} up · {thumbsDown} down from the community
      </p>
    );
  }

  return (
    <VoteButtons
      orgSlug={orgSlug}
      projectId={projectId}
      thumbsUp={thumbsUp}
      thumbsDown={thumbsDown}
      userVote={userVote}
    />
  );
}
