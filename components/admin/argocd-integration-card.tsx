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

interface ArgocdIntegrationCardProps {
  orgSlug: string;
}

export function ArgocdIntegrationCard({ orgSlug }: ArgocdIntegrationCardProps) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { data: settings, isLoading } = useQuery({
    queryKey: ["argocd-settings", orgSlug],
    queryFn: () => getArgocdSettings(orgSlug),
  });

  const configured = Boolean(settings?.url && settings?.token_configured);
  const savedUrl = settings?.url ?? "";
  const tokenMasked = settings?.token_configured ? MASKED_TOKEN : "";

  const isDirty = useMemo(() => {
    const urlChanged = url.trim() !== savedUrl;
    const tokenChanged = token !== tokenMasked;
    return urlChanged || tokenChanged;
  }, [savedUrl, token, tokenMasked, url]);

  useEffect(() => {
    if (!dialogOpen) return;
    setUrl(savedUrl);
    setToken(tokenMasked);
    setError(null);
  }, [dialogOpen, savedUrl, tokenMasked]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const trimmedUrl = url.trim();
      const body: { url: string; token?: string } = { url: trimmedUrl };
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
