"use client";

import { useEffect, useMemo, useState } from "react";
import { Settings } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getArgocdSettings, updateArgocdSettings } from "@/lib/api-client.client";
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

const MASKED_TOKEN = "••••••••";
const DEFAULT_HEALTH_CACHE_TTL_SEC = 30;

interface ArgocdIntegrationCardProps {
  orgSlug: string;
}

export function ArgocdIntegrationCard({ orgSlug }: ArgocdIntegrationCardProps) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [token, setToken] = useState("");
  const [healthCacheTtlSec, setHealthCacheTtlSec] = useState(DEFAULT_HEALTH_CACHE_TTL_SEC);
  const [error, setError] = useState<string | null>(null);

  const { data: settings, isLoading } = useQuery({
    queryKey: ["argocd-settings", orgSlug],
    queryFn: () => getArgocdSettings(orgSlug),
  });

  const configured = Boolean(settings?.url && settings?.token_configured);
  const savedUrl = settings?.url ?? "";
  const savedHealthCacheTtlSec = settings?.health_cache_ttl_sec ?? DEFAULT_HEALTH_CACHE_TTL_SEC;
  const tokenMasked = settings?.token_configured ? MASKED_TOKEN : "";

  const isDirty = useMemo(() => {
    const urlChanged = url.trim() !== savedUrl;
    const tokenChanged = token !== tokenMasked;
    const ttlChanged = healthCacheTtlSec !== savedHealthCacheTtlSec;
    return urlChanged || tokenChanged || ttlChanged;
  }, [healthCacheTtlSec, savedHealthCacheTtlSec, savedUrl, token, tokenMasked, url]);

  useEffect(() => {
    if (!dialogOpen) return;
    setUrl(savedUrl);
    setToken(tokenMasked);
    setHealthCacheTtlSec(savedHealthCacheTtlSec);
    setError(null);
  }, [dialogOpen, savedHealthCacheTtlSec, savedUrl, tokenMasked]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const trimmedUrl = url.trim();
      const body: { url: string; token?: string; health_cache_ttl_sec: number } = {
        url: trimmedUrl,
        health_cache_ttl_sec: healthCacheTtlSec,
      };
      if (token !== tokenMasked) {
        body.token = token;
      } else if (tokenMasked) {
        body.token = MASKED_TOKEN;
      }
      return updateArgocdSettings(orgSlug, body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["argocd-settings", orgSlug] });
      queryClient.invalidateQueries({ queryKey: ["org-config", orgSlug] });
      setDialogOpen(false);
      setError(null);
    },
    onError: (err: Error) => {
      setError(err.message || "Failed to save ArgoCD settings.");
    },
  });

  const handleSave = () => {
    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      setError("Enter your ArgoCD server URL.");
      return;
    }
    if (!settings?.token_configured && !token.trim()) {
      setError("Enter your ArgoCD API token.");
      return;
    }
    if (healthCacheTtlSec < 5 || healthCacheTtlSec > 300) {
      setError("Health cache TTL must be between 5 and 300 seconds.");
      return;
    }
    saveMutation.mutate();
  };

  return (
    <>
      <div className="rounded-lg border p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="font-medium">ArgoCD</p>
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
              aria-label="ArgoCD settings"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <p className="mt-2 font-mono text-sm text-muted-foreground">
          {configured ? savedUrl : "Configure URL and API token to enable deployment status."}
        </p>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>ArgoCD settings</DialogTitle>
            <DialogDescription>
              Connect GoodVibez to your ArgoCD server to show live deployment status for citizen
              apps.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="argocd-url">Server URL</Label>
              <Input
                id="argocd-url"
                placeholder="http://argocd.goodvibez.local"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setError(null);
                }}
                disabled={isLoading || saveMutation.isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="argocd-token">API token</Label>
              <Input
                id="argocd-token"
                type="password"
                placeholder="Paste ArgoCD JWT"
                value={token}
                onChange={(e) => {
                  setToken(e.target.value);
                  setError(null);
                }}
                disabled={isLoading || saveMutation.isPending}
              />
              {settings?.token_configured && (
                <p className="text-xs text-muted-foreground">
                  A token is saved. Enter a new token to replace it.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="argocd-health-cache-ttl">Health cache TTL (seconds)</Label>
              <Input
                id="argocd-health-cache-ttl"
                type="number"
                min={5}
                max={300}
                value={healthCacheTtlSec}
                onChange={(e) => {
                  setHealthCacheTtlSec(Number(e.target.value));
                  setError(null);
                }}
                disabled={isLoading || saveMutation.isPending}
              />
              <p className="text-xs text-muted-foreground">
                How long ArgoCD health is cached in Redis before re-fetching (5–300).
              </p>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter>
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
