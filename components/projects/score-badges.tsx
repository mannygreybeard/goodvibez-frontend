import { cn } from "@/lib/utils";
import type { ScoreBadge } from "@/lib/mock-data";

interface ScoreBadgesProps {
  scores: ScoreBadge[];
}

const colorMap = {
  green: "border-vibe-green/30 bg-vibe-green/10 text-vibe-green",
  blue: "border-vibe-blue/30 bg-vibe-blue/10 text-vibe-blue",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-600",
  rose: "border-rose-500/30 bg-rose-500/10 text-rose-600",
};

export function ScoreBadges({ scores }: ScoreBadgesProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {scores.map((score) => (
        <div
          key={score.type}
          className={cn(
            "flex flex-col items-center rounded-xl border px-6 py-4 min-w-[120px]",
            colorMap[score.color],
          )}
        >
          <span className="text-2xl font-bold">{score.value}</span>
          <span className="text-xs font-medium uppercase tracking-wide opacity-80">
            {score.label}
          </span>
          <div className="mt-2 h-1.5 w-full rounded-full bg-black/10">
            <div
              className="h-full rounded-full bg-current transition-all"
              style={{ width: `${(score.value / score.max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
