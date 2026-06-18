"use client";

import { useEffect, useState } from "react";
import { Github } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getOrgConfig, updateOrgSetting } from "@/lib/api-client.client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface GithubOrgSettingsProps {
  orgSlug: string;
}

function readGithubOrgName(config: Record<string, unknown> | undefined): string {
  const setting = config?.github_org;
  if (setting && typeof setting === "object" && setting !== null && "name" in setting) {
    const name = (setting as { name: unknown }).name;
    if (typeof name === "string") return name;
  }
  return "";
}

export function GithubOrgSettings({ orgSlug }: GithubOrgSettingsProps) {
  const queryClient = useQueryClient();
  const [githubOrg, setGithubOrg] = useState("");
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data: config, isLoading } = useQuery({
    queryKey: ["org-config", orgSlug],
    queryFn: () => getOrgConfig(orgSlug),
  });

  useEffect(() => {
    setGithubOrg(readGithubOrgName(config));
  }, [config]);

  const saveMutation = useMutation({
    mutationFn: (name: string) =>
      updateOrgSetting(orgSlug, "github_org", { name: name.trim() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org-config", orgSlug] });
      setSavedMessage("GitHub organization saved.");
      setError(null);
    },
    onError: (err: Error) => {
      setError(err.message || "Failed to save GitHub organization.");
      setSavedMessage(null);
    },
  });

  const handleSave = () => {
    const trimmed = githubOrg.trim();
    if (!trimmed) {
      setError("Enter your GitHub organization login (e.g. espresso-life).");
      setSavedMessage(null);
      return;
    }
    saveMutation.mutate(trimmed);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-4">
        <Github className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          New projects are pushed to repositories under this GitHub organization.
          The GoodVibez org slug ({orgSlug}) is used as a prefix in repo names
          (e.g. <span className="font-mono">{orgSlug}-my-app</span>). Install the
          GoodVibez GitHub App on this org before submitting projects.
        </p>
      </div>

      <div className="space-y-2 max-w-md">
        <Label htmlFor="github-org">GitHub organization</Label>
        <Input
          id="github-org"
          placeholder="espresso-life"
          value={githubOrg}
          onChange={(e) => {
            setGithubOrg(e.target.value);
            setSavedMessage(null);
            setError(null);
          }}
          disabled={isLoading || saveMutation.isPending}
        />
        <p className="text-xs text-muted-foreground">
          Leave blank only if your GitHub org login matches the GoodVibez slug above.
        </p>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {savedMessage && <p className="text-sm text-vibe-green">{savedMessage}</p>}

      <Button
        type="button"
        onClick={handleSave}
        disabled={isLoading || saveMutation.isPending}
      >
        {saveMutation.isPending ? "Saving…" : "Save GitHub organization"}
      </Button>
    </div>
  );
}
