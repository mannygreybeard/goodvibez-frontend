"use client";

import { useEffect, useMemo, useState } from "react";
import { Settings, X } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getOrgConfig, updateOrgSetting } from "@/lib/api-client.client";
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

const DEFAULT_REPO_TAGS = ["goodvibez", "citizen-app"];
const TAG_PATTERN = /^[a-z0-9][a-z0-9-]{0,34}$/;

interface GithubAppIntegrationCardProps {
  orgSlug: string;
  installed: boolean;
}

function readGithubOrgName(config: Record<string, unknown> | undefined): string {
  const setting = config?.github_org;
  if (setting && typeof setting === "object" && setting !== null && "name" in setting) {
    const name = (setting as { name: unknown }).name;
    if (typeof name === "string") return name;
  }
  return "";
}

function readRepoTags(config: Record<string, unknown> | undefined): string[] {
  const setting = config?.repo_tags;
  if (setting && typeof setting === "object" && setting !== null && "names" in setting) {
    const names = (setting as { names: unknown }).names;
    if (Array.isArray(names)) {
      return names.filter((name): name is string => typeof name === "string");
    }
  }
  return DEFAULT_REPO_TAGS;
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

export function GithubAppIntegrationCard({ orgSlug, installed }: GithubAppIntegrationCardProps) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [githubOrg, setGithubOrg] = useState("");
  const [tags, setTags] = useState<string[]>(DEFAULT_REPO_TAGS);
  const [draftTag, setDraftTag] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { data: config, isLoading } = useQuery({
    queryKey: ["org-config", orgSlug],
    queryFn: () => getOrgConfig(orgSlug),
  });

  const savedGithubOrg = readGithubOrgName(config);
  const savedTags = readRepoTags(config);
  const isDirty = useMemo(
    () =>
      githubOrg.trim() !== savedGithubOrg ||
      !deepEqual([...tags].sort(), [...savedTags].sort()),
    [githubOrg, savedGithubOrg, savedTags, tags],
  );

  useEffect(() => {
    if (!dialogOpen) return;
    setGithubOrg(readGithubOrgName(config));
    setTags(readRepoTags(config));
    setDraftTag("");
    setError(null);
  }, [config, dialogOpen]);

  const saveMutation = useMutation({
    mutationFn: async ({ orgName, tagNames }: { orgName: string; tagNames: string[] }) => {
      await updateOrgSetting(orgSlug, "github_org", { name: orgName });
      await updateOrgSetting(orgSlug, "repo_tags", { names: tagNames });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org-config", orgSlug] });
      setDialogOpen(false);
      setError(null);
    },
    onError: (err: Error) => {
      setError(err.message || "Failed to save GitHub settings.");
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
    const trimmedOrg = githubOrg.trim();
    if (!trimmedOrg) {
      setError("Enter your GitHub organization login (e.g. espresso-life).");
      return;
    }
    if (tags.length === 0) {
      setError("Add at least one repository tag.");
      return;
    }
    saveMutation.mutate({ orgName: trimmedOrg, tagNames: tags });
  };

  const handleResetDefaults = () => {
    setTags(DEFAULT_REPO_TAGS);
    setDraftTag("");
    setError(null);
  };

  return (
    <>
      <div className="rounded-lg border p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="font-medium">GitHub App</p>
          <div className="flex items-center gap-2">
            <Badge variant={installed ? "success" : "warning"}>
              {installed ? "Installed" : "Not installed"}
            </Badge>
            {installed && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setDialogOpen(true)}
                aria-label="GitHub App settings"
              >
                <Settings className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
        {!installed && (
          <p className="mt-2 text-sm text-muted-foreground">
            Install the GoodVibez GitHub App on your organization before submitting projects.
          </p>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>GitHub App settings</DialogTitle>
            <DialogDescription>
              Configure where new repositories are created and which topics are applied when
              agents submit projects.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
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
                <span className="font-mono">{orgSlug}-my-app</span>).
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
              <p className="text-xs text-muted-foreground">
                Applied as GitHub topics on new repos. Defaults: {DEFAULT_REPO_TAGS.join(", ")}.
              </p>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={handleResetDefaults}
              disabled={isLoading || saveMutation.isPending}
            >
              Reset tags to defaults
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
