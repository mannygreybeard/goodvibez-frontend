"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import {
  getWorkflowRunLogs,
  getWorkflowRuns,
  type WorkflowRun,
  type WorkflowRunLogExcerpt,
} from "@/lib/api-client.client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const POLL_INTERVAL_MS = 30_000;
const ACTIVE_STATUSES = new Set(["queued", "in_progress", "waiting", "requested", "pending"]);

interface WorkflowRunsPanelProps {
  orgSlug: string;
  projectId: string;
  githubRepo: string | null | undefined;
}

function runIsActive(run: WorkflowRun): boolean {
  return ACTIVE_STATUSES.has(run.status.toLowerCase());
}

function runDisplayStatus(run: WorkflowRun): "success" | "failure" | "running" | "neutral" {
  if (runIsActive(run)) return "running";
  if (run.conclusion === "success") return "success";
  if (run.conclusion === "failure") return "failure";
  return "neutral";
}

const statusIcons = {
  success: CheckCircle2,
  failure: XCircle,
  running: Loader2,
  neutral: AlertTriangle,
};

const statusColors = {
  success: "text-vibe-green",
  failure: "text-red-500",
  running: "text-vibe-blue",
  neutral: "text-muted-foreground",
};

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const deltaMs = Date.now() - date.getTime();
  const minutes = Math.floor(deltaMs / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function WorkflowRunsPanel({ orgSlug, projectId, githubRepo }: WorkflowRunsPanelProps) {
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedRunId, setExpandedRunId] = useState<number | null>(null);
  const [logCache, setLogCache] = useState<Record<number, WorkflowRunLogExcerpt | "error">>({});
  const [logLoadingId, setLogLoadingId] = useState<number | null>(null);

  const loadRuns = useCallback(
    async (isRefresh = false) => {
      if (!githubRepo) {
        setRuns([]);
        setLoading(false);
        return;
      }
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const data = await getWorkflowRuns(orgSlug, projectId);
        setRuns(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load workflow runs");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [githubRepo, orgSlug, projectId],
  );

  useEffect(() => {
    void loadRuns();
  }, [loadRuns]);

  useEffect(() => {
    const hasActiveRuns = runs.some(runIsActive);
    if (!githubRepo || !hasActiveRuns) return;
    const timer = window.setInterval(() => {
      void loadRuns(true);
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [githubRepo, runs, loadRuns]);

  const toggleExpand = async (run: WorkflowRun) => {
    if (run.conclusion !== "failure") return;
    if (expandedRunId === run.id) {
      setExpandedRunId(null);
      return;
    }
    setExpandedRunId(run.id);
    if (logCache[run.id]) return;

    setLogLoadingId(run.id);
    try {
      const excerpt = await getWorkflowRunLogs(orgSlug, projectId, run.id);
      setLogCache((prev) => ({ ...prev, [run.id]: excerpt }));
    } catch {
      setLogCache((prev) => ({ ...prev, [run.id]: "error" }));
    } finally {
      setLogLoadingId(null);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-base">Pipeline Runs (GitHub Actions)</CardTitle>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!githubRepo || refreshing}
          onClick={() => void loadRuns(true)}
        >
          <RefreshCw className={cn("mr-1.5 h-4 w-4", refreshing && "animate-spin")} />
          Refresh
        </Button>
      </CardHeader>
      <CardContent>
        {!githubRepo ? (
          <p className="text-sm text-muted-foreground">No GitHub repository linked yet.</p>
        ) : loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading workflow runs…
          </div>
        ) : error ? (
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
            {error}
          </div>
        ) : runs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No workflow runs yet.</p>
        ) : (
          <div className="space-y-3">
            {runs.map((run) => {
              const display = runDisplayStatus(run);
              const Icon = statusIcons[display];
              const isExpanded = expandedRunId === run.id;
              const isFailure = run.conclusion === "failure";
              const cachedLog = logCache[run.id];

              return (
                <div key={run.id} className="rounded-lg border">
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      {isFailure ? (
                        <button
                          type="button"
                          onClick={() => void toggleExpand(run)}
                          className="mt-0.5 shrink-0 text-muted-foreground hover:text-foreground"
                          aria-expanded={isExpanded}
                          aria-label={isExpanded ? "Collapse failure details" : "Expand failure details"}
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </button>
                      ) : (
                        <span className="w-4 shrink-0" />
                      )}
                      <Icon
                        className={cn(
                          "mt-0.5 h-5 w-5 shrink-0",
                          statusColors[display],
                          display === "running" && "animate-spin",
                        )}
                      />
                      <div className="min-w-0">
                        <p className="font-medium">{run.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {run.branch} · {run.event} · {formatRelativeTime(run.updated_at || run.created_at)}
                          {run.head_sha ? ` · ${run.head_sha}` : ""}
                        </p>
                        {isFailure && run.failed_job ? (
                          <p className="mt-1 text-sm text-red-500">
                            Job &quot;{run.failed_job}&quot;
                            {run.failed_step ? ` failed at step "${run.failed_step}"` : " failed"}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge
                        variant={
                          display === "success"
                            ? "success"
                            : display === "failure"
                              ? "destructive"
                              : "info"
                        }
                      >
                        {runIsActive(run) ? "Running" : run.conclusion ?? run.status}
                      </Badge>
                      {run.html_url ? (
                        <a
                          href={run.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-vibe-blue hover:underline"
                          aria-label="View run on GitHub"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      ) : null}
                    </div>
                  </div>

                  {isFailure && isExpanded ? (
                    <div className="border-t bg-muted/30 px-4 py-3">
                      {logLoadingId === run.id ? (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading log excerpt…
                        </div>
                      ) : cachedLog === "error" ? (
                        <p className="text-sm text-muted-foreground">
                          Could not load log excerpt.{" "}
                          {run.html_url ? (
                            <a
                              href={run.html_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-vibe-blue hover:underline"
                            >
                              View full log on GitHub
                            </a>
                          ) : null}
                        </p>
                      ) : cachedLog ? (
                        <pre className="max-h-64 overflow-auto rounded-md border bg-background p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                          {cachedLog.lines.join("\n")}
                        </pre>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
