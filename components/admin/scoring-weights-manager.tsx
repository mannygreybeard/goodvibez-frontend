"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getOrgConfig, updateOrgSetting } from "@/lib/api-client.client";

const DEFAULTS = { security: 40, pipeline: 35, community: 25 };

type WeightsState = typeof DEFAULTS;

interface ScoringWeightsManagerProps {
  orgSlug: string;
}

function readWeights(config: Record<string, unknown>): WeightsState {
  const weights = config.scoring_weights as Record<string, number> | undefined;
  if (!weights) return { ...DEFAULTS };
  return {
    security:
      typeof weights.security === "number"
        ? Math.round(weights.security * 100)
        : DEFAULTS.security,
    pipeline:
      typeof weights.pipeline === "number"
        ? Math.round(weights.pipeline * 100)
        : DEFAULTS.pipeline,
    community:
      typeof weights.community === "number"
        ? Math.round(weights.community * 100)
        : DEFAULTS.community,
  };
}

export function ScoringWeightsManager({ orgSlug }: ScoringWeightsManagerProps) {
  const [weights, setWeights] = useState<WeightsState>(DEFAULTS);
  const [savedWeights, setSavedWeights] = useState<WeightsState>(DEFAULTS);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getOrgConfig(orgSlug).then((config) => {
      const loaded = readWeights(config);
      setWeights(loaded);
      setSavedWeights(loaded);
    });
  }, [orgSlug]);

  const total = weights.security + weights.pipeline + weights.community;
  const isDirty = useMemo(
    () =>
      weights.security !== savedWeights.security ||
      weights.pipeline !== savedWeights.pipeline ||
      weights.community !== savedWeights.community,
    [savedWeights, weights],
  );

  async function handleSave() {
    if (total !== 100) {
      setError("Weights must sum to 100%");
      return;
    }
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await updateOrgSetting(orgSlug, "scoring_weights", {
        security: weights.security / 100,
        pipeline: weights.pipeline / 100,
        community: weights.community / 100,
      });
      setSavedWeights({ ...weights });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save weights");
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    setWeights({ ...DEFAULTS });
  }

  return (
    <div className="space-y-4 max-w-md">
      <p className="text-sm text-muted-foreground">
        Composite score is a weighted average of Security, Pipeline, and Community dimensions.
      </p>
      <div className="grid gap-4">
        <WeightField
          label="Security"
          value={weights.security}
          onChange={(value) => setWeights((current) => ({ ...current, security: value }))}
        />
        <WeightField
          label="Pipeline"
          value={weights.pipeline}
          onChange={(value) => setWeights((current) => ({ ...current, pipeline: value }))}
        />
        <WeightField
          label="Community"
          value={weights.community}
          onChange={(value) => setWeights((current) => ({ ...current, community: value }))}
        />
      </div>
      <p className={`text-sm ${total === 100 ? "text-muted-foreground" : "text-destructive"}`}>
        Total: {total}% {total !== 100 ? "(must equal 100%)" : ""}
      </p>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {saved ? <p className="text-sm text-vibe-green">Scoring weights saved.</p> : null}
      <div className="flex gap-2">
        <Button onClick={handleSave} disabled={saving || total !== 100 || !isDirty}>
          Save weights
        </Button>
        <Button variant="outline" onClick={handleReset} disabled={saving}>
          Reset to defaults
        </Button>
      </div>
    </div>
  );
}

function WeightField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label} (%)</Label>
      <Input
        type="number"
        min={1}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
      />
    </div>
  );
}
