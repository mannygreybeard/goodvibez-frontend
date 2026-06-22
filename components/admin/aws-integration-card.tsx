"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, PlugZap, Settings } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAwsSettings, testAwsConnection, updateAwsSettings } from "@/lib/api-client.client";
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
import { cn } from "@/lib/utils";

const MASKED_SECRET = "••••••••";

type AwsAuthMode = "access_keys" | "irsa";

const FEATURE_LABELS: Record<string, { title: string; description: string }> = {
  readme_metadata: {
    title: "README metadata",
    description: "Generate marketplace description and GitHub tags from README on submit.",
  },
  rules_change_notes: {
    title: "Rules change notes",
    description: "Write a brief audit note when organization rules are saved.",
  },
  promotion_email_draft: {
    title: "Promotion email draft",
    description: "Use Bedrock to draft promotion approval email subject and body.",
  },
  promotion_email_send: {
    title: "Promotion email delivery",
    description: "Send promotion emails via SES to configured recipients.",
  },
};

const DEFAULT_FEATURES: Record<string, boolean> = {
  readme_metadata: true,
  rules_change_notes: true,
  promotion_email_draft: true,
  promotion_email_send: true,
};

interface AwsIntegrationCardProps {
  orgSlug: string;
}

export function AwsIntegrationCard({ orgSlug }: AwsIntegrationCardProps) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AwsAuthMode>("access_keys");
  const [region, setRegion] = useState("us-east-1");
  const [accessKeyId, setAccessKeyId] = useState("");
  const [secretAccessKey, setSecretAccessKey] = useState("");
  const [bedrockModelId, setBedrockModelId] = useState("us.anthropic.claude-sonnet-4-6");
  const [sesFromEmail, setSesFromEmail] = useState("noreply@goodvibez.app");
  const [features, setFeatures] = useState<Record<string, boolean>>(DEFAULT_FEATURES);
  const [error, setError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{
    auth_mode: string;
    account: string;
    arn: string;
  } | null>(null);

  const { data: settings, isLoading } = useQuery({
    queryKey: ["aws-settings", orgSlug],
    queryFn: () => getAwsSettings(orgSlug),
  });

  const savedAuthMode: AwsAuthMode = settings?.auth_mode === "irsa" ? "irsa" : "access_keys";
  const usesIrsa = savedAuthMode === "irsa";
  const configured = Boolean(
    settings?.connection_ok &&
      (usesIrsa || settings?.secret_access_key_configured),
  );
  const savedRegion = settings?.region ?? "us-east-1";
  const savedAccessKeyId = settings?.access_key_id ?? "";
  const secretMasked = settings?.secret_access_key_configured ? MASKED_SECRET : "";
  const savedModelId = settings?.bedrock_model_id ?? "us.anthropic.claude-sonnet-4-6";
  const savedSesFromEmail = settings?.ses_from_email ?? "noreply@goodvibez.app";
  const savedFeatures = useMemo(
    () => ({ ...DEFAULT_FEATURES, ...(settings?.features ?? {}) }),
    [settings?.features],
  );

  const isDirty = useMemo(() => {
    const featuresChanged = Object.keys(DEFAULT_FEATURES).some(
      (key) => features[key] !== savedFeatures[key],
    );
    return (
      authMode !== savedAuthMode ||
      region.trim() !== savedRegion ||
      accessKeyId.trim() !== savedAccessKeyId ||
      secretAccessKey !== secretMasked ||
      bedrockModelId.trim() !== savedModelId ||
      sesFromEmail.trim() !== savedSesFromEmail ||
      featuresChanged
    );
  }, [
    accessKeyId,
    authMode,
    bedrockModelId,
    features,
    region,
    savedAccessKeyId,
    savedAuthMode,
    savedFeatures,
    savedModelId,
    savedRegion,
    savedSesFromEmail,
    secretAccessKey,
    secretMasked,
    sesFromEmail,
  ]);

  useEffect(() => {
    if (!dialogOpen) return;
    setAuthMode(savedAuthMode);
    setRegion(savedRegion);
    setAccessKeyId(savedAccessKeyId);
    setSecretAccessKey(secretMasked);
    setBedrockModelId(savedModelId);
    setSesFromEmail(savedSesFromEmail);
    setFeatures(savedFeatures);
    setError(null);
    setTestResult(null);
  }, [
    dialogOpen,
    savedAccessKeyId,
    savedAuthMode,
    savedFeatures,
    savedModelId,
    savedRegion,
    savedSesFromEmail,
    secretMasked,
  ]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const body: {
        auth_mode: AwsAuthMode;
        region: string;
        access_key_id?: string;
        secret_access_key?: string;
        bedrock_model_id: string;
        ses_from_email: string;
        features: Record<string, boolean>;
      } = {
        auth_mode: authMode,
        region: region.trim(),
        bedrock_model_id: bedrockModelId.trim(),
        ses_from_email: sesFromEmail.trim(),
        features,
      };
      if (authMode === "access_keys") {
        body.access_key_id = accessKeyId.trim();
        if (secretAccessKey !== secretMasked) {
          body.secret_access_key = secretAccessKey;
        } else if (secretMasked) {
          body.secret_access_key = MASKED_SECRET;
        }
      }
      return updateAwsSettings(orgSlug, body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["aws-settings", orgSlug] });
      queryClient.invalidateQueries({ queryKey: ["org-config", orgSlug] });
      setDialogOpen(false);
      setError(null);
    },
    onError: (err: Error) => {
      setError(err.message || "Failed to save AWS settings.");
    },
  });

  const testMutation = useMutation({
    mutationFn: async () => {
      const body: {
        auth_mode: AwsAuthMode;
        region: string;
        access_key_id?: string;
        secret_access_key?: string;
      } = {
        auth_mode: authMode,
        region: region.trim(),
      };
      if (authMode === "access_keys") {
        body.access_key_id = accessKeyId.trim();
        if (secretAccessKey !== secretMasked) {
          body.secret_access_key = secretAccessKey;
        } else if (secretMasked) {
          body.secret_access_key = MASKED_SECRET;
        }
      }
      return testAwsConnection(orgSlug, body);
    },
    onSuccess: (data) => {
      setTestResult({
        auth_mode: data.auth_mode,
        account: data.account,
        arn: data.arn,
      });
      setError(null);
    },
    onError: (err: Error) => {
      setTestResult(null);
      setError(err.message || "Connection test failed.");
    },
  });

  const handleTest = () => {
    if (!region.trim()) {
      setError("Enter your AWS region.");
      return;
    }
    if (authMode === "access_keys") {
      if (!accessKeyId.trim()) {
        setError("Enter your AWS access key ID.");
        return;
      }
      if (!settings?.secret_access_key_configured && !secretAccessKey.trim()) {
        setError("Enter your AWS secret access key.");
        return;
      }
    }
    testMutation.mutate();
  };

  const handleSave = () => {
    if (!region.trim()) {
      setError("Enter your AWS region.");
      return;
    }
    if (authMode === "access_keys") {
      if (!accessKeyId.trim()) {
        setError("Enter your AWS access key ID.");
        return;
      }
      if (!settings?.secret_access_key_configured && !secretAccessKey.trim()) {
        setError("Enter your AWS secret access key.");
        return;
      }
    }
    if (!bedrockModelId.trim()) {
      setError("Enter your Bedrock model ID.");
      return;
    }
    if (!sesFromEmail.trim()) {
      setError("Enter the SES from email address.");
      return;
    }
    saveMutation.mutate();
  };

  const toggleFeature = (key: string, enabled: boolean) => {
    setFeatures((current) => ({ ...current, [key]: enabled }));
    setError(null);
  };

  const authLabel = usesIrsa ? "IRSA" : "Access keys";

  return (
    <>
      <div className="rounded-lg border p-4 sm:col-span-2">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-medium">AWS</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Bedrock and SES with access keys or pod identity (IRSA), plus per-feature toggles.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {configured && (
              <Badge variant="secondary" className="font-mono text-xs">
                {authLabel}
              </Badge>
            )}
            <Badge variant={configured ? "success" : "warning"}>
              {configured ? "Configured" : "Not configured"}
            </Badge>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setDialogOpen(true)}
              aria-label="AWS settings"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <p className="mt-2 font-mono text-sm text-muted-foreground">
          {configured
            ? `${savedRegion} · ${authLabel} · ${savedModelId}`
            : "Configure AWS to enable Bedrock and SES features."}
        </p>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>AWS integration</DialogTitle>
            <DialogDescription>
              Use IAM access keys or Kubernetes pod identity (IRSA). Toggle individual features on
              or off without blocking unrelated workflows.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-8">
            <section className="space-y-4">
              <h3 className="text-sm font-semibold">Authentication</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    {
                      value: "access_keys" as const,
                      title: "Access keys",
                      description: "Store encrypted IAM access key and secret in org settings.",
                    },
                    {
                      value: "irsa" as const,
                      title: "Pod identity (IRSA)",
                      description:
                        "Use the EKS service account IAM role. No static keys stored.",
                    },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={cn(
                      "rounded-md border p-3 text-left transition-colors",
                      authMode === option.value
                        ? "border-vibe-green bg-vibe-green/10"
                        : "hover:bg-muted/50",
                    )}
                    onClick={() => {
                      setAuthMode(option.value);
                      setTestResult(null);
                      setError(null);
                    }}
                    disabled={isLoading || saveMutation.isPending}
                  >
                    <span className="block text-sm font-medium">{option.title}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-semibold">
                {authMode === "irsa" ? "Region" : "Credentials"}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="aws-region">Region</Label>
                  <Input
                    id="aws-region"
                    placeholder="us-east-1"
                    value={region}
                    onChange={(e) => {
                      setRegion(e.target.value);
                      setError(null);
                    }}
                    disabled={isLoading || saveMutation.isPending}
                  />
                </div>
                {authMode === "access_keys" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="aws-access-key-id">Access key ID</Label>
                      <Input
                        id="aws-access-key-id"
                        placeholder="AKIA..."
                        value={accessKeyId}
                        onChange={(e) => {
                          setAccessKeyId(e.target.value);
                          setError(null);
                        }}
                        disabled={isLoading || saveMutation.isPending}
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="aws-secret-access-key">Secret access key</Label>
                      <Input
                        id="aws-secret-access-key"
                        type="password"
                        placeholder="Paste secret access key"
                        value={secretAccessKey}
                        onChange={(e) => {
                          setSecretAccessKey(e.target.value);
                          setError(null);
                        }}
                        disabled={isLoading || saveMutation.isPending}
                      />
                      {settings?.secret_access_key_configured && savedAuthMode === "access_keys" && (
                        <p className="text-xs text-muted-foreground">
                          A secret access key is saved. Enter a new value to replace it.
                        </p>
                      )}
                    </div>
                  </>
                )}
                {authMode === "irsa" && (
                  <div className="sm:col-span-2 rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
                    API and worker pods must run with a service account annotated for IRSA
                    (`eks.amazonaws.com/role-arn`). Test connection runs{" "}
                    <code className="font-mono">sts:GetCallerIdentity</code> using the pod role —
                    not stored access keys.
                  </div>
                )}
              </div>

              {testResult && (
                <div className="rounded-md border bg-muted/40 p-3 text-xs">
                  <p className="font-medium text-green-600 dark:text-green-400">Connection OK</p>
                  <p className="mt-1 text-muted-foreground">
                    Auth: {testResult.auth_mode === "irsa" ? "IRSA" : "Access keys"}
                  </p>
                  <p className="text-muted-foreground">Account: {testResult.account}</p>
                  <p className="break-all text-muted-foreground">ARN: {testResult.arn}</p>
                </div>
              )}
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-semibold">Service configuration</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="aws-bedrock-model">Bedrock model ID</Label>
                  <Input
                    id="aws-bedrock-model"
                    placeholder="us.anthropic.claude-sonnet-4-6"
                    value={bedrockModelId}
                    onChange={(e) => {
                      setBedrockModelId(e.target.value);
                      setError(null);
                    }}
                    disabled={isLoading || saveMutation.isPending}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="aws-ses-from">SES from email</Label>
                  <Input
                    id="aws-ses-from"
                    type="email"
                    placeholder="noreply@goodvibez.app"
                    value={sesFromEmail}
                    onChange={(e) => {
                      setSesFromEmail(e.target.value);
                      setError(null);
                    }}
                    disabled={isLoading || saveMutation.isPending}
                  />
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-semibold">Features</h3>
              <div className="space-y-3">
                {Object.entries(FEATURE_LABELS).map(([key, meta]) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-start gap-3 rounded-md border p-3"
                  >
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={features[key] ?? false}
                      onChange={(e) => toggleFeature(key, e.target.checked)}
                      disabled={isLoading || saveMutation.isPending}
                    />
                    <span>
                      <span className="block text-sm font-medium">{meta.title}</span>
                      <span className="block text-xs text-muted-foreground">{meta.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </section>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="secondary"
              disabled={testMutation.isPending || isLoading || saveMutation.isPending}
              onClick={handleTest}
            >
              {testMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <PlugZap className="mr-2 h-4 w-4" />
              )}
              Test connection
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
