"use client";

import { useEffect, useMemo, useState } from "react";
import { Settings2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getOrgConfig, updateOrgSetting } from "@/lib/api-client.client";
import {
  DEFAULT_SECURITY_CONFIG,
  parseSecurityConfig,
  securityConfigToSettingValue,
  type EnforcementChannel,
  type EnforcementMode,
  type SecurityConfig,
} from "@/lib/security-config";
import { deepEqual } from "@/lib/settings-diff";
import { cn } from "@/lib/utils";

interface SecuritySettingsManagerProps {
  orgSlug: string;
}

const SETTING_KEY = "security_scan";

const SCAN_OPTIONS: Array<{
  key: keyof Pick<SecurityConfig, "secrets_scan" | "sast_scan" | "dependency_scan">;
  enforcementKey: EnforcementChannel;
  label: string;
  tool: string;
  description: string;
}> = [
  {
    key: "secrets_scan",
    enforcementKey: "secrets",
    label: "Secrets scan",
    tool: "Gitleaks",
    description: "Detects hardcoded secrets, API keys, and credentials in source files.",
  },
  {
    key: "sast_scan",
    enforcementKey: "sast",
    label: "SAST scan",
    tool: "Semgrep",
    description: "Static analysis for bugs and unsafe patterns (p/default ruleset).",
  },
  {
    key: "dependency_scan",
    enforcementKey: "dependency",
    label: "Dependency scan",
    tool: "Trivy",
    description: "Checks lockfiles and manifests for known vulnerable dependencies.",
  },
];

export function SecuritySettingsManager({ orgSlug }: SecuritySettingsManagerProps) {
  const [config, setConfig] = useState<SecurityConfig>(DEFAULT_SECURITY_CONFIG);
  const [savedConfig, setSavedConfig] = useState<SecurityConfig>(DEFAULT_SECURITY_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getOrgConfig(orgSlug)
      .then((settings) => {
        if (cancelled) return;
        const loaded = parseSecurityConfig(settings[SETTING_KEY]);
        setConfig(loaded);
        setSavedConfig(loaded);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [orgSlug]);

  const enforcementSummary = useMemo(() => {
    const enabled = SCAN_OPTIONS.filter((option) => config[option.key]);
    const blockCount = enabled.filter(
      (option) => config.enforcement[option.enforcementKey] === "block",
    ).length;
    const warnCount = enabled.length - blockCount;
    return { blockCount, warnCount };
  }, [config]);

  const isDirty = useMemo(
    () => !deepEqual(securityConfigToSettingValue(config), securityConfigToSettingValue(savedConfig)),
    [config, savedConfig],
  );

  function updateConfig(partial: Partial<SecurityConfig>) {
    setConfig((current) => ({ ...current, ...partial }));
  }

  function updateEnforcement(channel: EnforcementChannel, mode: EnforcementMode) {
    setConfig((current) => ({
      ...current,
      enforcement: { ...current.enforcement, [channel]: mode },
    }));
  }

  function updateDeduction(severity: keyof SecurityConfig["scoring"]["deductions"], value: number) {
    setConfig((current) => ({
      ...current,
      scoring: {
        ...current.scoring,
        deductions: {
          ...current.scoring.deductions,
          [severity]: value,
        },
      },
    }));
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await updateOrgSetting(orgSlug, SETTING_KEY, securityConfigToSettingValue(config));
      setSavedConfig(config);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save security settings");
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    setConfig(DEFAULT_SECURITY_CONFIG);
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading security settings…</p>;
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Platform scanning runs on each submission. Configure each scanner independently —
            warn-only findings affect the Security score; block findings reject the submission.
          </p>
          <div className="flex flex-wrap gap-2">
            {enforcementSummary.warnCount > 0 ? (
              <Badge variant="secondary">
                {enforcementSummary.warnCount} scanner
                {enforcementSummary.warnCount === 1 ? "" : "s"} warn-only
              </Badge>
            ) : null}
            {enforcementSummary.blockCount > 0 ? (
              <Badge variant="destructive">
                {enforcementSummary.blockCount} scanner
                {enforcementSummary.blockCount === 1 ? "" : "s"} block submission
              </Badge>
            ) : null}
          </div>
        </div>
        <Dialog open={advancedOpen} onOpenChange={setAdvancedOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Settings2 className="h-4 w-4" />
              Configure scoring
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Security scoring</DialogTitle>
              <DialogDescription>
                How warn-only findings translate into the Security dimension score (0–100).
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 text-sm">
              <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
                <p className="font-medium">How it works</p>
                <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                  <li>Each enabled scanner runs against the uploaded ZIP after submission.</li>
                  <li>Warn-only findings deduct points from the Security score.</li>
                  <li>Block findings reject the submission before deploy, regardless of score.</li>
                  <li>
                    Example: block secrets, warn on SAST bugs and dependency vulnerabilities.
                  </li>
                </ul>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    ["critical", "Critical"],
                    ["high", "High"],
                    ["medium", "Medium"],
                    ["low", "Low"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="space-y-2">
                    <Label htmlFor={`deduction-${key}`}>{label} deduction</Label>
                    <Input
                      id={`deduction-${key}`}
                      type="number"
                      min={0}
                      max={100}
                      value={config.scoring.deductions[key]}
                      onChange={(e) => updateDeduction(key, Number(e.target.value) || 0)}
                    />
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <Label htmlFor="score-floor">Minimum score floor</Label>
                <Input
                  id="score-floor"
                  type="number"
                  min={0}
                  max={100}
                  value={config.scoring.floor}
                  onChange={(e) =>
                    setConfig((current) => ({
                      ...current,
                      scoring: { ...current.scoring, floor: Number(e.target.value) || 0 },
                    }))
                  }
                />
                <p className="text-xs text-muted-foreground">
                  The Security score will not fall below this value after warn-only deductions.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" onClick={() => setAdvancedOpen(false)}>
                Done
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {SCAN_OPTIONS.map((option) => {
          const enabled = config[option.key];
          const mode = config.enforcement[option.enforcementKey];
          return (
            <div
              key={option.key}
              className={cn(
                "rounded-lg border p-4 transition-colors",
                enabled ? "border-vibe-green/40 bg-vibe-green/5" : "opacity-80",
              )}
            >
              <button
                type="button"
                onClick={() => updateConfig({ [option.key]: !enabled })}
                className="w-full text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">{option.label}</p>
                  <Badge variant={enabled ? "success" : "secondary"}>
                    {enabled ? "On" : "Off"}
                  </Badge>
                </div>
                <p className="mt-1 text-xs font-medium text-muted-foreground">{option.tool}</p>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  {option.description}
                </p>
              </button>
              <div className="mt-3 space-y-1">
                <Label htmlFor={`${option.key}-enforcement`} className="text-xs">
                  When findings are detected
                </Label>
                <select
                  id={`${option.key}-enforcement`}
                  value={mode}
                  disabled={!enabled}
                  onChange={(e) =>
                    updateEnforcement(option.enforcementKey, e.target.value as EnforcementMode)
                  }
                  className="w-full rounded-md border bg-background px-2 py-1.5 text-xs disabled:opacity-50"
                >
                  <option value="warn">Warn only — affects Security score</option>
                  <option value="block">Block submission</option>
                </select>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-lg border p-4 text-sm">
        <p className="font-medium">Scoring defaults (warn-only findings)</p>
        <p className="mt-1 text-muted-foreground">
          Critical −{config.scoring.deductions.critical}, High −{config.scoring.deductions.high},
          Medium −{config.scoring.deductions.medium}, Low −{config.scoring.deductions.low} · Floor{" "}
          {config.scoring.floor}
        </p>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {saved ? <p className="text-sm text-vibe-green">Security settings saved.</p> : null}

      <div className="flex flex-wrap gap-2">
        <Button onClick={handleSave} disabled={saving || !isDirty}>
          Save security settings
        </Button>
        <Button variant="outline" onClick={handleReset} disabled={saving}>
          Reset to defaults
        </Button>
      </div>
    </div>
  );
}
