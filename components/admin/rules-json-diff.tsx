"use client";

import { useMemo } from "react";
import {
  countDiffLines,
  diffJsonLines,
  formatRulesJson,
  type DiffLine,
} from "@/lib/rules-diff";
import { cn } from "@/lib/utils";

interface RulesJsonDiffProps {
  activeRules: Record<string, unknown> | undefined;
  reviewedRules: Record<string, unknown>;
  isActiveVersion: boolean;
}

function isInvalidRawRules(rules: Record<string, unknown>): boolean {
  return Object.keys(rules).length === 1 && typeof rules.raw === "string";
}

function DiffLineRow({ line }: { line: DiffLine }) {
  if (line.type === "unchanged") {
    return (
      <div className="whitespace-pre px-3 py-0.5 font-mono text-xs leading-5 text-foreground/90">
        {line.content || " "}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "whitespace-pre px-3 py-0.5 font-mono text-xs leading-5",
        line.type === "added" && "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
        line.type === "removed" && "bg-red-500/15 text-red-700 dark:text-red-300",
      )}
    >
      <span className="mr-2 select-none opacity-70">{line.type === "added" ? "+" : "-"}</span>
      {line.content || " "}
    </div>
  );
}

export function RulesJsonDiff({ activeRules, reviewedRules, isActiveVersion }: RulesJsonDiffProps) {
  const reviewedText = useMemo(() => formatRulesJson(reviewedRules), [reviewedRules]);

  const diffLines = useMemo(() => {
    if (isActiveVersion || !activeRules) {
      return reviewedText
        .replace(/\n$/, "")
        .split("\n")
        .map((content) => ({ type: "unchanged" as const, content }));
    }
    const activeText = formatRulesJson(activeRules);
    return diffJsonLines(activeText, reviewedText);
  }, [activeRules, reviewedText, isActiveVersion]);

  const diffCounts = useMemo(() => countDiffLines(diffLines), [diffLines]);

  if (isInvalidRawRules(reviewedRules)) {
    return (
      <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
        This version contains invalid saved rules and cannot be compared.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {!isActiveVersion && activeRules && (
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>Compared to active version</span>
          {diffCounts.added > 0 && (
            <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-700 dark:text-emerald-300">
              +{diffCounts.added} line{diffCounts.added === 1 ? "" : "s"}
            </span>
          )}
          {diffCounts.removed > 0 && (
            <span className="rounded bg-red-500/15 px-2 py-0.5 text-red-700 dark:text-red-300">
              -{diffCounts.removed} line{diffCounts.removed === 1 ? "" : "s"}
            </span>
          )}
          {diffCounts.added === 0 && diffCounts.removed === 0 && (
            <span className="rounded bg-muted px-2 py-0.5">No differences</span>
          )}
        </div>
      )}

      {isActiveVersion && (
        <p className="text-xs text-muted-foreground">This is the active version.</p>
      )}

      <div className="overflow-hidden rounded-lg border bg-muted/20">
        <div className="max-h-[min(60vh,520px)] overflow-auto py-2">
          {diffLines.map((line, index) => (
            <DiffLineRow key={`${line.type}-${index}-${line.content}`} line={line} />
          ))}
        </div>
      </div>
    </div>
  );
}
