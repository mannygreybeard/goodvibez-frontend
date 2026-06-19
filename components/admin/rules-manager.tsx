"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { History, RotateCcw, Save } from "lucide-react";
import {
  getCurrentRules,
  getRulesHistory,
  getRulesRevision,
  rollbackRules,
  saveRules,
} from "@/lib/api-client.client";
import type { RulesetHistoryRecord } from "@/lib/api-create-client";
import { rulesToEditorText } from "@/lib/api-mappers";
import { deepEqual } from "@/lib/settings-diff";
import { RulesJsonDiff } from "@/components/admin/rules-json-diff";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface RulesManagerProps {
  orgSlug: string;
}

function formatTimestamp(value: string | null): string {
  if (!value) return "Unknown";
  return new Date(value).toLocaleString();
}

function formatHistoryNote(entry: RulesetHistoryRecord): string {
  if (entry.change_note) {
    return entry.change_note;
  }
  if (entry.restored_from_revision) {
    return `Restored from v${entry.restored_from_revision}`;
  }
  return "—";
}

export function RulesManager({ orgSlug }: RulesManagerProps) {
  const queryClient = useQueryClient();
  const [editorValue, setEditorValue] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [reviewRevision, setReviewRevision] = useState<number | null>(null);
  const [confirmRollback, setConfirmRollback] = useState(false);

  const currentQuery = useQuery({
    queryKey: ["rules-current", orgSlug],
    queryFn: () => getCurrentRules(orgSlug),
  });

  const historyQuery = useQuery({
    queryKey: ["rules-history", orgSlug],
    queryFn: () => getRulesHistory(orgSlug),
  });

  const reviewQuery = useQuery({
    queryKey: ["rules-revision", orgSlug, reviewRevision],
    queryFn: () => getRulesRevision(orgSlug, reviewRevision as number),
    enabled: reviewRevision !== null,
  });

  const displayedValue = useMemo(() => {
    if (editorValue !== null) {
      return editorValue;
    }
    if (currentQuery.data?.rules) {
      return rulesToEditorText(currentQuery.data.rules);
    }
    return "{\n  \n}\n";
  }, [currentQuery.data?.rules, editorValue]);

  const { isDirty, hasValidJson } = useMemo(() => {
    try {
      const parsed = JSON.parse(displayedValue) as unknown;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return { isDirty: false, hasValidJson: false };
      }
      const saved = currentQuery.data?.rules ?? {};
      return {
        isDirty: !deepEqual(parsed, saved),
        hasValidJson: true,
      };
    } catch {
      return { isDirty: false, hasValidJson: false };
    }
  }, [currentQuery.data?.rules, displayedValue]);

  const saveMutation = useMutation({
    mutationFn: (rules: Record<string, unknown>) => saveRules(orgSlug, rules),
    onSuccess: (data) => {
      setEditorValue(rulesToEditorText(data.rules ?? {}));
      setParseError(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      queryClient.invalidateQueries({ queryKey: ["rules-current", orgSlug] });
      queryClient.invalidateQueries({ queryKey: ["rules-history", orgSlug] });
    },
  });

  const rollbackMutation = useMutation({
    mutationFn: (revision: number) => rollbackRules(orgSlug, revision),
    onSuccess: (data) => {
      setEditorValue(rulesToEditorText(data.rules ?? {}));
      setParseError(null);
      setConfirmRollback(false);
      setReviewRevision(null);
      queryClient.invalidateQueries({ queryKey: ["rules-current", orgSlug] });
      queryClient.invalidateQueries({ queryKey: ["rules-history", orgSlug] });
    },
  });

  const handleSave = () => {
    try {
      const rules = JSON.parse(displayedValue) as Record<string, unknown>;
      if (!rules || typeof rules !== "object" || Array.isArray(rules)) {
        setParseError("Rules must be a JSON object.");
        return;
      }
      setParseError(null);
      saveMutation.mutate(rules);
    } catch {
      setParseError("Invalid JSON. Fix syntax errors before saving.");
    }
  };

  const handleOpenReview = (entry: RulesetHistoryRecord) => {
    setConfirmRollback(false);
    setReviewRevision(entry.revision);
  };

  const handleCloseReview = () => {
    setReviewRevision(null);
    setConfirmRollback(false);
  };

  const handleRollbackConfirm = () => {
    if (reviewRevision !== null) {
      rollbackMutation.mutate(reviewRevision);
    }
  };

  const history = historyQuery.data ?? [];
  const activeRevision = currentQuery.data?.revision;
  const reviewedEntry = history.find((entry) => entry.revision === reviewRevision);
  const reviewedRules = reviewQuery.data?.rules;
  const canRollback =
    reviewRevision !== null &&
    reviewRevision !== activeRevision &&
    reviewedRules &&
    !(Object.keys(reviewedRules).length === 1 && typeof reviewedRules.raw === "string");

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Textarea
          value={displayedValue}
          onChange={(event) => {
            setEditorValue(event.target.value);
            setParseError(null);
          }}
          className="min-h-[400px] font-mono text-sm"
          spellCheck={false}
          disabled={currentQuery.isPending || saveMutation.isPending}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="vibe"
            onClick={handleSave}
            disabled={saveMutation.isPending || !isDirty || !hasValidJson}
          >
            <Save className="h-4 w-4" />
            Save Rules
          </Button>
          {saved && <span className="text-sm text-vibe-green">Saved successfully</span>}
          {parseError && <span className="text-sm text-destructive">{parseError}</span>}
          {saveMutation.isError && (
            <span className="text-sm text-destructive">
              {saveMutation.error instanceof Error ? saveMutation.error.message : "Save failed"}
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Edit rules as JSON. Each save creates a new version. Agents read the active version via MCP{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">get_rules</code>.
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-medium">Version history</h3>
          <span className="text-sm text-muted-foreground">(last 10)</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Click any row to compare its JSON against the active rules before rolling back.
        </p>

        {historyQuery.isPending ? (
          <p className="text-sm text-muted-foreground">Loading history…</p>
        ) : history.length === 0 ? (
          <p className="text-sm text-muted-foreground">No saved versions yet.</p>
        ) : (
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left">
                <tr>
                  <th className="px-4 py-2 font-medium">Revision</th>
                  <th className="px-4 py-2 font-medium">Saved</th>
                  <th className="px-4 py-2 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry) => {
                  const isActive = entry.revision === activeRevision;
                  return (
                    <tr
                      key={entry.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleOpenReview(entry)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          handleOpenReview(entry);
                        }
                      }}
                      className={cn(
                        "border-t cursor-pointer transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                        reviewRevision === entry.revision && "bg-vibe-green/5",
                      )}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono">v{entry.revision}</span>
                          {isActive && <Badge variant="success">Active</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatTimestamp(entry.created_at)}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatHistoryNote(entry)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={reviewRevision !== null} onOpenChange={(open) => !open && handleCloseReview()}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex flex-wrap items-center gap-2">
              Review rules v{reviewRevision}
              {reviewRevision === activeRevision && <Badge variant="success">Active</Badge>}
            </DialogTitle>
            <DialogDescription>
              {reviewedEntry ? (
                <>
                  Saved {formatTimestamp(reviewedEntry.created_at)}
                  {reviewedEntry.change_note ? ` · ${reviewedEntry.change_note}` : ""}
                </>
              ) : (
                "Loading version details…"
              )}
            </DialogDescription>
          </DialogHeader>

          {reviewQuery.isPending ? (
            <p className="text-sm text-muted-foreground">Loading rules preview…</p>
          ) : reviewQuery.isError ? (
            <p className="text-sm text-destructive">Unable to load this version.</p>
          ) : reviewedRules ? (
            <RulesJsonDiff
              activeRules={currentQuery.data?.rules}
              reviewedRules={reviewedRules}
              isActiveVersion={reviewRevision === activeRevision}
            />
          ) : null}

          <DialogFooter className="gap-2 sm:justify-between">
            <Button variant="outline" onClick={handleCloseReview}>
              Close
            </Button>
            {canRollback && !confirmRollback && (
              <Button variant="vibe" onClick={() => setConfirmRollback(true)}>
                <RotateCcw className="h-4 w-4" />
                Rollback to this version
              </Button>
            )}
            {canRollback && confirmRollback && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  Creates a new active version from v{reviewRevision}.
                </span>
                <Button variant="outline" onClick={() => setConfirmRollback(false)}>
                  Cancel
                </Button>
                <Button variant="vibe" onClick={handleRollbackConfirm} disabled={rollbackMutation.isPending}>
                  Confirm rollback
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
