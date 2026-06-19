"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { castVote, removeVote } from "@/lib/api-client.client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VoteButtonsProps {
  orgSlug: string;
  projectId: string;
  thumbsUp: number;
  thumbsDown: number;
  userVote?: 1 | 5 | null;
  disabled?: boolean;
  compact?: boolean;
}

export function VoteButtons({
  orgSlug,
  projectId,
  thumbsUp: initialUp,
  thumbsDown: initialDown,
  userVote: initialUserVote = null,
  disabled = false,
  compact = false,
}: VoteButtonsProps) {
  const router = useRouter();
  const [thumbsUp, setThumbsUp] = useState(initialUp);
  const [thumbsDown, setThumbsDown] = useState(initialDown);
  const [userVote, setUserVote] = useState<1 | 5 | null>(initialUserVote);
  const [pending, setPending] = useState(false);

  async function handleVote(value: 1 | 5) {
    if (disabled || pending) return;
    setPending(true);
    try {
      if (userVote === value) {
        await removeVote(orgSlug, projectId);
        if (value === 5) setThumbsUp((n) => Math.max(0, n - 1));
        else setThumbsDown((n) => Math.max(0, n - 1));
        setUserVote(null);
      } else {
        await castVote(orgSlug, projectId, value);
        if (userVote === 5) setThumbsUp((n) => Math.max(0, n - 1));
        if (userVote === 1) setThumbsDown((n) => Math.max(0, n - 1));
        if (value === 5) setThumbsUp((n) => n + 1);
        else setThumbsDown((n) => n + 1);
        setUserVote(value);
      }
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className={cn("flex items-center gap-1", compact ? "text-xs" : "text-sm")}
      onClick={(e) => e.preventDefault()}
    >
      <Button
        type="button"
        variant={userVote === 5 ? "default" : "ghost"}
        size={compact ? "sm" : "default"}
        className={cn("h-8 gap-1 px-2", userVote === 5 && "bg-vibe-green hover:bg-vibe-green/90")}
        disabled={disabled || pending}
        onClick={() => handleVote(5)}
        aria-pressed={userVote === 5}
        aria-label="Thumbs up"
      >
        <ThumbsUp className="h-3.5 w-3.5" />
        {thumbsUp}
      </Button>
      <Button
        type="button"
        variant={userVote === 1 ? "default" : "ghost"}
        size={compact ? "sm" : "default"}
        className="h-8 gap-1 px-2"
        disabled={disabled || pending}
        onClick={() => handleVote(1)}
        aria-pressed={userVote === 1}
        aria-label="Thumbs down"
      >
        <ThumbsDown className="h-3.5 w-3.5" />
        {thumbsDown}
      </Button>
    </div>
  );
}
