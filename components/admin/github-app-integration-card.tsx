"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, PlugZap, Settings, X } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getGithubSettings,
  testCiTemplatesRepo,
  updateGithubSettings,
} from "@/lib/api-client.client";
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
import { Textarea } from "@/components/ui/textarea";

const MASKED_SECRET = "••••••••";
const DEFAULT_REPO_TAGS = ["goodvibez", "citizen-app"];
const DEFAULT_WORKFLOW_RUNS_CACHE_TTL_SEC = 30;
const TAG_PATTERN = /^[a-z0-9][a-z0-9-]{0,34}$/;

export interface CiTemplatesRepoValue {
  repo: string;
  branch: string;
  workflows_path: string;
  scaffold_path: string;
  reusable_workflow_ref: string;
  cluster_state_repo: string;
  citizen_namespace: string;
}

const CI_DEFAULTS: CiTemplatesRepoValue = {
  repo: "",
  branch: "main",
  workflows_path: "caller",
  scaffold_path: "templates/k8s",
  reusable_workflow_ref: "main",
  cluster_state_repo: "",
  citizen_namespace: "citizen",
};

interface GithubAppIntegrationCardProps {
  orgSlug: string;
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

function validateTag(tag: string): string | null {
  const normalized = tag.trim().toLowerCase();
  if (!normalized) return "Enter a tag name.";
  if (normalized.length > 35) return "Tags must be 35 characters or fewer.";
  if (!TAG_PATTERN.test(normalized)) {
    return "Use lowercase letters, numbers, and hyphens. Tags must start with a letter or number.";
  }
  return null;
}

export function GithubAppIntegrationCard({ orgSlug }: GithubAppIntegrationCardProps) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [appId, setAppId] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [githubOrg, setGithubOrg] = useState("");
  const [tags, setTags] = useState<string[]>(DEFAULT_REPO_TAGS);
  const [draftTag, setDraftTag] = useState("");
  const [ciForm, setCiForm] = useState<CiTemplatesRepoValue>(CI_DEFAULTS);
  const [workflowRunsCacheTtlSec, setWorkflowRunsCacheTtlSec] = useState(
    DEFAULT_WORKFLOW_RUNS_CACHE_TTL_SEC,
  );
  const [error, setError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{
    workflow_files?: string[];
    scaffold_files?: string[];
  } | null>(null);

  const { data: settings, isLoading } = useQuery({
    queryKey: ["github-settings", orgSlug],
    queryFn: () => getGithubSettings(orgSlug),
  });

  const savedAppId = settings?.app_id ?? "";
  const privateKeyMasked = settings?.private_key_configured ? MASKED_SECRET : "";
  const webhookMasked = settings?.webhook_secret_configured ? MASKED_SECRET : "";
  const savedGithubOrg = settings?.github_org ?? "";
  const savedTags = useMemo(
    () => settings?.repo_tags ?? DEFAULT_REPO_TAGS,
    [settings?.repo_tags],
  );
  const savedCi = useMemo(
    () =>
      normalizeCiTemplatesRepo({
        ...CI_DEFAULTS,
        ...(settings?.ci_templates_repo as Partial<CiTemplatesRepoValue> | undefined),
      }),
    [settings?.ci_templates_repo],
  );
  const savedWorkflowRunsCacheTtlSec =
    settings?.workflow_runs_cache_ttl_sec ?? DEFAULT_WORKFLOW_RUNS_CACHE_TTL_SEC;

  const configured = Boolean(
    settings?.private_key_configured && settings?.github_org && settings?.app_installed,
  );

  const isDirty = useMemo(() => {
    const ciChanged = !deepEqual(normalizeCiTemplatesRepo(ciForm), savedCi);
    const ttlChanged = workflowRunsCacheTtlSec !== savedWorkflowRunsCacheTtlSec;
    return (
      appId.trim() !== savedAppId ||
      privateKey !== privateKeyMasked ||
      webhookSecret !== webhookMasked ||
      githubOrg.trim() !== savedGithubOrg ||
      !deepEqual([...tags].sort(), [...savedTags].sort()) ||
      ciChanged ||
      ttlChanged
    );
  }, [
    appId,
    ciForm,
    githubOrg,
    privateKey,
    privateKeyMasked,
    savedAppId,
    savedCi,
    savedGithubOrg,
    savedTags,
    savedWorkflowRunsCacheTtlSec,
    tags,
    webhookMasked,
    webhookSecret,
    workflowRunsCacheTtlSec,
  ]);

  useEffect(() => {
    if (!dialogOpen) return;
    setAppId(savedAppId);
    setPrivateKey(privateKeyMasked);
    setWebhookSecret(webhookMasked);
    setGithubOrg(savedGithubOrg);
    setTags(savedTags);
    setCiForm(savedCi);
    setWorkflowRunsCacheTtlSec(savedWorkflowRunsCacheTtlSec);
    setDraftTag("");
    setError(null);
    setTestResult(null);
  }, [
    dialogOpen,
    savedAppId,
    savedCi,
    savedGithubOrg,
    savedTags,
    savedWorkflowRunsCacheTtlSec,
    privateKeyMasked,
    webhookMasked,
  ]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const body: Record<string, unknown> = {
        app_id: appId.trim(),
        github_org: githubOrg.trim(),
        repo_tags: tags,
        ci_templates_repo: normalizeCiTemplatesRepo(ciForm),
        workflow_runs_cache_ttl_sec: workflowRunsCacheTtlSec,
      };
      if (privateKey !== privateKeyMasked) {
        body.private_key = privateKey;
      } else if (privateKeyMasked) {
        body.private_key = MASKED_SECRET;
      }
      if (webhookSecret !== webhookMasked) {
        body.webhook_secret = webhookSecret;
        body.clear_webhook_secret = webhookSecret.trim() === "";
      } else if (webhookMasked) {
        body.webhook_secret = MASKED_SECRET;
      }
      return updateGithubSettings(orgSlug, body as Parameters<typeof updateGithubSettings>[1]);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["github-settings", orgSlug] });
      queryClient.invalidateQueries({ queryKey: ["org-config", orgSlug] });
      setDialogOpen(false);
      setError(null);
    },
    onError: (err: Error) => {
      setError(err.message || "Failed to save GitHub settings.");
    },
  });

  const testMutation = useMutation({
    mutationFn: () =>
      testCiTemplatesRepo(orgSlug, normalizeCiTemplatesRepo(ciForm) as unknown as Record<string, unknown>),
    onSuccess: (data) => {
      setTestResult(data);
      setError(null);
    },
    onError: (err: Error) => {
      setTestResult(null);
      setError(err.message || "Connection test failed.");
    },
  });

  const addTag = () => {
    const validationError = validateTag(draftTag);
    if (validationError) {
      setError(validationError);
      return;
    }
    const normalized = draftTag.trim().toLowerCase();
    if (tags.includes(normalized)) {
      setError("That tag is already in the list.");
      return;
    }
    if (tags.length >= 20) {
      setError("GitHub allows at most 20 repository tags.");
      return;
    }
    setTags((current) => [...current, normalized]);
    setDraftTag("");
    setError(null);
  };

  const removeTag = (tag: string) => {
    setTags((current) => current.filter((item) => item !== tag));
    setError(null);
  };

  const handleSave = () => {
    const trimmedAppId = appId.trim();
    const trimmedOrg = githubOrg.trim();
    const normalizedCi = normalizeCiTemplatesRepo(ciForm);

    if (!trimmedAppId) {
      setError("Enter your GitHub App ID.");
      return;
    }
    if (!settings?.private_key_configured && !privateKey.trim()) {
      setError("Paste your GitHub App private key.");
      return;
    }
    if (!trimmedOrg) {
      setError("Enter your GitHub organization login (e.g. espresso-life).");
      return;
    }
    if (tags.length === 0) {
      setError("Add at least one repository tag.");
      return;
    }
    if (!normalizedCi.repo) {
      setError("CI templates repository (owner/name) is required.");
      return;
    }
    if (!normalizedCi.cluster_state_repo) {
      setError("Cluster-state repository is required.");
      return;
    }
    if (workflowRunsCacheTtlSec < 5 || workflowRunsCacheTtlSec > 300) {
      setError("Workflow runs cache TTL must be between 5 and 300 seconds.");
      return;
    }
    saveMutation.mutate();
  };

  return (
    <>
      <div className="rounded-lg border p-4 sm:col-span-2">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-medium">GitHub</p>
            <p className="mt-1 text-sm text-muted-foreground">
              App credentials, target org, repo tags, and CI templates for citizen apps.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={configured ? "success" : "warning"}>
              {configured ? "Configured" : "Not configured"}
            </Badge>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setDialogOpen(true)}
              aria-label="GitHub settings"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <p className="mt-2 font-mono text-sm text-muted-foreground">
          {configured
            ? `${savedGithubOrg} · ${savedCi.repo || "no CI repo"}`
            : "Configure App ID, private key, org, and CI templates to enable submissions."}
        </p>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>GitHub integration</DialogTitle>
            <DialogDescription>
              Connect your GitHub App, target organization, repository tags, and CI workflow
              templates used when agents submit projects.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-8">
            <section className="space-y-4">
              <h3 className="text-sm font-semibold">GitHub App credentials</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="github-app-id">App ID</Label>
                  <Input
                    id="github-app-id"
                    placeholder="4082558"
                    value={appId}
                    onChange={(e) => {
                      setAppId(e.target.value);
                      setError(null);
                    }}
                    disabled={isLoading || saveMutation.isPending}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="github-private-key">Private key</Label>
                  <Textarea
                    id="github-private-key"
                    className="min-h-[120px] font-mono text-xs"
                    placeholder="-----BEGIN RSA PRIVATE KEY-----"
                    value={privateKey}
                    onChange={(e) => {
                      setPrivateKey(e.target.value);
                      setError(null);
                    }}
                    disabled={isLoading || saveMutation.isPending}
                  />
                  {settings?.private_key_configured && (
                    <p className="text-xs text-muted-foreground">
                      A private key is saved. Paste a new key to replace it.
                    </p>
                  )}
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="github-webhook-secret">Webhook secret (optional)</Label>
                  <Input
                    id="github-webhook-secret"
                    type="password"
                    placeholder="For future GitHub webhooks"
                    value={webhookSecret}
                    onChange={(e) => {
                      setWebhookSecret(e.target.value);
                      setError(null);
                    }}
                    disabled={isLoading || saveMutation.isPending}
                  />
                  {settings?.webhook_secret_configured && (
                    <p className="text-xs text-muted-foreground">
                      A webhook secret is saved. Enter a new value to replace it, or clear the
                      field and save to remove it.
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-semibold">Target organization</h3>
              <div className="space-y-2">
                <Label htmlFor="github-org">GitHub organization</Label>
                <Input
                  id="github-org"
                  placeholder="espresso-life"
                  value={githubOrg}
                  onChange={(e) => {
                    setGithubOrg(e.target.value);
                    setError(null);
                  }}
                  disabled={isLoading || saveMutation.isPending}
                />
                <p className="text-xs text-muted-foreground">
                  Repo names use the GoodVibez org slug as a prefix (e.g.{" "}
                  <span className="font-mono">{orgSlug}-my-app</span>). Install the GitHub App on
                  this organization before saving.
                </p>
              </div>

              <div className="space-y-2">
                <Label>Repository tags</Label>
                <div className="flex flex-wrap gap-2 min-h-[2rem]">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1 pr-1">
                      {tag}
                      <button
                        type="button"
                        className="rounded-sm p-0.5 hover:bg-muted"
                        onClick={() => removeTag(tag)}
                        disabled={isLoading || saveMutation.isPending}
                        aria-label={`Remove ${tag}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="python"
                    value={draftTag}
                    onChange={(e) => {
                      setDraftTag(e.target.value);
                      setError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    disabled={isLoading || saveMutation.isPending}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addTag}
                    disabled={isLoading || saveMutation.isPending}
                  >
                    Add
                  </Button>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-semibold">GitHub Actions caching</h3>
              <div className="space-y-2">
                <Label htmlFor="github-workflow-runs-cache-ttl">
                  Workflow runs cache TTL (seconds)
                </Label>
                <Input
                  id="github-workflow-runs-cache-ttl"
                  type="number"
                  min={5}
                  max={300}
                  value={workflowRunsCacheTtlSec}
                  onChange={(e) => {
                    setWorkflowRunsCacheTtlSec(Number(e.target.value));
                    setError(null);
                  }}
                  disabled={isLoading || saveMutation.isPending}
                />
                <p className="text-xs text-muted-foreground">
                  How long workflow run lists are cached in Redis before re-fetching (5–300).
                  Active runs always refresh sooner.
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-semibold">CI templates repository</h3>
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ci-repo">Templates repo (owner/name)</Label>
                  <Input
                    id="ci-repo"
                    placeholder="espresso-life/goodvibez-ci"
                    value={ciForm.repo}
                    onChange={(e) => setCiForm((f) => ({ ...f, repo: e.target.value }))}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="ci-branch">Branch</Label>
                    <Input
                      id="ci-branch"
                      value={ciForm.branch}
                      onChange={(e) => setCiForm((f) => ({ ...f, branch: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ci-ref">Reusable workflow ref</Label>
                    <Input
                      id="ci-ref"
                      value={ciForm.reusable_workflow_ref}
                      onChange={(e) =>
                        setCiForm((f) => ({ ...f, reusable_workflow_ref: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ci-workflows-path">Workflows path</Label>
                  <Input
                    id="ci-workflows-path"
                    value={ciForm.workflows_path}
                    onChange={(e) => setCiForm((f) => ({ ...f, workflows_path: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ci-scaffold-path">Scaffold path (for agents)</Label>
                  <Input
                    id="ci-scaffold-path"
                    value={ciForm.scaffold_path}
                    onChange={(e) => setCiForm((f) => ({ ...f, scaffold_path: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ci-cluster-state">Cluster-state repo (owner/name)</Label>
                  <Input
                    id="ci-cluster-state"
                    placeholder="espresso-life/cluster-state"
                    value={ciForm.cluster_state_repo}
                    onChange={(e) =>
                      setCiForm((f) => ({ ...f, cluster_state_repo: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ci-citizen-ns">Citizen apps namespace</Label>
                  <Input
                    id="ci-citizen-ns"
                    placeholder="citizen"
                    value={ciForm.citizen_namespace}
                    onChange={(e) =>
                      setCiForm((f) => ({ ...f, citizen_namespace: e.target.value }))
                    }
                  />
                </div>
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
            </section>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="secondary"
              disabled={testMutation.isPending || !ciForm.repo.trim()}
              onClick={() => {
                if (!ciForm.repo.trim()) return;
                testMutation.mutate();
              }}
            >
              {testMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <PlugZap className="mr-2 h-4 w-4" />
              )}
              Test CI connection
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={isLoading || saveMutation.isPending || !isDirty}
            >
              {saveMutation.isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
