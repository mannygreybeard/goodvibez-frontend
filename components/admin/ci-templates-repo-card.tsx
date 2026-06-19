"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, PlugZap } from "lucide-react";
import { getOrgConfig, testCiTemplatesRepo, updateOrgSetting } from "@/lib/api-client.client";
import { deepEqual } from "@/lib/settings-diff";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface CiTemplatesRepoValue {
  repo: string;
  branch: string;
  workflows_path: string;
  scaffold_path: string;
  reusable_workflow_ref: string;
  cluster_state_repo: string;
  citizen_namespace: string;
}

const DEFAULTS: CiTemplatesRepoValue = {
  repo: "",
  branch: "main",
  workflows_path: "caller",
  scaffold_path: "templates/k8s",
  reusable_workflow_ref: "main",
  cluster_state_repo: "",
  citizen_namespace: "citizen",
};

function readCiTemplatesRepo(config: Record<string, unknown> | undefined): CiTemplatesRepoValue {
  const setting = config?.ci_templates_repo;
  if (!setting || typeof setting !== "object" || setting === null) {
    return { ...DEFAULTS };
  }
  const s = setting as Record<string, unknown>;
  return {
    repo: typeof s.repo === "string" ? s.repo : DEFAULTS.repo,
    branch: typeof s.branch === "string" ? s.branch : DEFAULTS.branch,
    workflows_path: typeof s.workflows_path === "string" ? s.workflows_path : DEFAULTS.workflows_path,
    scaffold_path: typeof s.scaffold_path === "string" ? s.scaffold_path : DEFAULTS.scaffold_path,
    reusable_workflow_ref:
      typeof s.reusable_workflow_ref === "string" ? s.reusable_workflow_ref : DEFAULTS.reusable_workflow_ref,
    cluster_state_repo:
      typeof s.cluster_state_repo === "string" ? s.cluster_state_repo : DEFAULTS.cluster_state_repo,
    citizen_namespace:
      typeof s.citizen_namespace === "string" ? s.citizen_namespace : DEFAULTS.citizen_namespace,
  };
}

function normalizeCiTemplatesRepo(value: CiTemplatesRepoValue): CiTemplatesRepoValue {
  return {
    repo: value.repo.trim(),
    branch: value.branch.trim() || "main",
    workflows_path: value.workflows_path.trim() || "caller",
    scaffold_path: value.scaffold_path.trim() || "templates/k8s",
    reusable_workflow_ref: value.reusable_workflow_ref.trim() || value.branch.trim() || "main",
    cluster_state_repo: value.cluster_state_repo.trim(),
    citizen_namespace: value.citizen_namespace.trim() || "citizen",
  };
}

interface CiTemplatesRepoCardProps {
  orgSlug: string;
}

export function CiTemplatesRepoCard({ orgSlug }: CiTemplatesRepoCardProps) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<CiTemplatesRepoValue>(DEFAULTS);
  const [error, setError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{
    workflow_files?: string[];
    scaffold_files?: string[];
  } | null>(null);

  const { data: config, isLoading } = useQuery({
    queryKey: ["org-config", orgSlug],
    queryFn: () => getOrgConfig(orgSlug),
  });

  const current = readCiTemplatesRepo(config);
  const isConfigured = Boolean(current.repo && current.cluster_state_repo);
  const isDirty = useMemo(
    () => !deepEqual(normalizeCiTemplatesRepo(form), current),
    [current, form],
  );

  useEffect(() => {
    if (!dialogOpen) return;
    setForm(readCiTemplatesRepo(config));
    setError(null);
    setTestResult(null);
  }, [config, dialogOpen]);

  const saveMutation = useMutation({
    mutationFn: async (value: CiTemplatesRepoValue) => {
      await updateOrgSetting(orgSlug, "ci_templates_repo", value as unknown as Record<string, unknown>);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org-config", orgSlug] });
      setDialogOpen(false);
      setError(null);
    },
    onError: (err: Error) => {
      setError(err.message || "Failed to save CI templates settings.");
    },
  });

  const testMutation = useMutation({
    mutationFn: () =>
      testCiTemplatesRepo(orgSlug, {
        repo: form.repo.trim(),
        branch: form.branch.trim() || "main",
        workflows_path: form.workflows_path.trim() || "caller",
        scaffold_path: form.scaffold_path.trim() || "templates/k8s",
        reusable_workflow_ref: form.reusable_workflow_ref.trim() || form.branch.trim() || "main",
        cluster_state_repo: form.cluster_state_repo.trim(),
        citizen_namespace: form.citizen_namespace.trim() || "citizen",
      }),
    onSuccess: (data) => {
      setTestResult(data);
      setError(null);
    },
    onError: (err: Error) => {
      setTestResult(null);
      setError(err.message || "Connection test failed.");
    },
  });

  const handleSave = () => {
    const normalized = normalizeCiTemplatesRepo(form);
    if (!normalized.repo) {
      setError("Repository (owner/name) is required.");
      return;
    }
    if (!normalized.cluster_state_repo) {
      setError("Cluster-state repository is required.");
      return;
    }
    saveMutation.mutate(normalized);
  };

  return (
    <>
      <div className="rounded-lg border p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-medium">CI templates repository</p>
            <p className="text-sm text-muted-foreground">
              GitHub repo with caller workflows and K8s scaffolds injected into submitted apps.
            </p>
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : isConfigured ? (
              <div className="mt-2 space-y-1 font-mono text-xs text-muted-foreground">
                <p>{current.repo} @ {current.branch}</p>
                <p>workflows: {current.workflows_path}/</p>
                <p>scaffolds: {current.scaffold_path}/</p>
                <p>cluster-state: {current.cluster_state_repo}</p>
                <p>citizen namespace: {current.citizen_namespace || "citizen"}</p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">Not configured</p>
            )}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            <Badge variant={isConfigured ? "success" : "secondary"}>
              {isConfigured ? "Configured" : "Not configured"}
            </Badge>
            <Button variant="outline" size="sm" onClick={() => setDialogOpen(true)}>
              Configure
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>CI templates repository</DialogTitle>
            <DialogDescription>
              Point to the GitHub repo published from goodvibez-infra/github/ci/. Workflows are
              fetched at submit time and injected into citizen app repos.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="ci-repo">Templates repo (owner/name)</Label>
              <Input
                id="ci-repo"
                placeholder="espresso-life/goodvibez-ci"
                value={form.repo}
                onChange={(e) => setForm((f) => ({ ...f, repo: e.target.value }))}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ci-branch">Branch</Label>
                <Input
                  id="ci-branch"
                  value={form.branch}
                  onChange={(e) => setForm((f) => ({ ...f, branch: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ci-ref">Reusable workflow ref</Label>
                <Input
                  id="ci-ref"
                  value={form.reusable_workflow_ref}
                  onChange={(e) => setForm((f) => ({ ...f, reusable_workflow_ref: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ci-workflows-path">Workflows path</Label>
              <Input
                id="ci-workflows-path"
                value={form.workflows_path}
                onChange={(e) => setForm((f) => ({ ...f, workflows_path: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ci-scaffold-path">Scaffold path (for agents)</Label>
              <Input
                id="ci-scaffold-path"
                value={form.scaffold_path}
                onChange={(e) => setForm((f) => ({ ...f, scaffold_path: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ci-cluster-state">Cluster-state repo (owner/name)</Label>
              <Input
                id="ci-cluster-state"
                placeholder="espresso-life/cluster-state"
                value={form.cluster_state_repo}
                onChange={(e) => setForm((f) => ({ ...f, cluster_state_repo: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ci-citizen-ns">Citizen apps namespace</Label>
              <Input
                id="ci-citizen-ns"
                placeholder="citizen"
                value={form.citizen_namespace}
                onChange={(e) => setForm((f) => ({ ...f, citizen_namespace: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">
                All citizen app workloads deploy here. Run apply-citizen-namespace.sh once per cluster.
              </p>
            </div>

            {testResult && (
              <div className="rounded-md border bg-muted/40 p-3 text-xs">
                <p className="font-medium text-green-600 dark:text-green-400">Connection OK</p>
                <p className="mt-1 text-muted-foreground">
                  Workflows: {(testResult.workflow_files ?? []).join(", ") || "none"}
                </p>
                <p className="text-muted-foreground">
                  Scaffolds: {(testResult.scaffold_files ?? []).join(", ") || "none"}
                </p>
              </div>
            )}

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="secondary"
              disabled={testMutation.isPending || !form.repo.trim()}
              onClick={() => {
                if (!form.repo.trim()) return;
                testMutation.mutate();
              }}
            >
              {testMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <PlugZap className="mr-2 h-4 w-4" />
              )}
              Test connection
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saveMutation.isPending || !isDirty}>
                {saveMutation.isPending ? "Saving…" : "Save"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
