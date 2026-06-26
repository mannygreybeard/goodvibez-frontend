"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getOrgConfig, updateOrgSetting } from "@/lib/api-client.client";

const DEFAULTS = { security: 40, pipeline: 35, community: 25 };

type WeightsState = typeof DEFAULTS;

type PromotionCriteriaState = {
  min_composite_score: string;
  min_security_score: string;
  min_pipeline_score: string;
  min_community_score: string;
  min_thumbs_up: string;
};

const EMPTY_CRITERIA: PromotionCriteriaState = {
  min_composite_score: "",
  min_security_score: "",
  min_pipeline_score: "",
  min_community_score: "",
  min_thumbs_up: "",
};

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

function readPromotionCriteria(config: Record<string, unknown>): PromotionCriteriaState {
  const raw = config.promotion_criteria as Record<string, number> | undefined;
  if (!raw) return { ...EMPTY_CRITERIA };
  return {
    min_composite_score: raw.min_composite_score?.toString() ?? "",
    min_security_score: raw.min_security_score?.toString() ?? "",
    min_pipeline_score: raw.min_pipeline_score?.toString() ?? "",
    min_community_score: raw.min_community_score?.toString() ?? "",
    min_thumbs_up: raw.min_thumbs_up?.toString() ?? "",
  };
}

function criteriaToPayload(criteria: PromotionCriteriaState): Record<string, number> {
  const payload: Record<string, number> = {};
  for (const [key, value] of Object.entries(criteria)) {
    const trimmed = value.trim();
    if (!trimmed) continue;
    const num = Number(trimmed);
    if (!Number.isNaN(num)) {
      payload[key] = num;
    }
  }
  return payload;
}

export function ScoringWeightsManager({ orgSlug }: ScoringWeightsManagerProps) {
  const [weights, setWeights] = useState<WeightsState>(DEFAULTS);
  const [savedWeights, setSavedWeights] = useState<WeightsState>(DEFAULTS);
  const [criteria, setCriteria] = useState<PromotionCriteriaState>(EMPTY_CRITERIA);
  const [savedCriteria, setSavedCriteria] = useState<PromotionCriteriaState>(EMPTY_CRITERIA);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getOrgConfig(orgSlug).then((config) => {
      const loaded = readWeights(config);
      setWeights(loaded);
      setSavedWeights(loaded);
      const loadedCriteria = readPromotionCriteria(config);
      setCriteria(loadedCriteria);
      setSavedCriteria(loadedCriteria);
    });
  }, [orgSlug]);

  const total = weights.security + weights.pipeline + weights.community;
  const isDirty = useMemo(
    () =>
      weights.security !== savedWeights.security ||
      weights.pipeline !== savedWeights.pipeline ||
      weights.community !== savedWeights.community ||
      JSON.stringify(criteria) !== JSON.stringify(savedCriteria),
    [criteria, savedCriteria, savedWeights, weights],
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
      await updateOrgSetting(orgSlug, "promotion_criteria", criteriaToPayload(criteria));
      setSavedWeights({ ...weights });
      setSavedCriteria({ ...criteria });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save scoring settings");
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    setWeights({ ...DEFAULTS });
    setCriteria({ ...EMPTY_CRITERIA });
  }

  return (
    <div className="space-y-8 max-w-md">
      <div className="space-y-4">
        <h3 className="text-sm font-semibold">Composite score weights</h3>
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
      </div>

      <div className="space-y-4 border-t pt-6">
        <h3 className="text-sm font-semibold">Promotion eligibility</h3>
        <p className="text-sm text-muted-foreground">
          Optional minimum thresholds before owners can request Org Tools promotion. Leave blank to
          disable a gate.
        </p>
        <div className="grid gap-4">
          <CriteriaField
            label="Min composite score"
            value={criteria.min_composite_score}
            onChange={(value) =>
              setCriteria((current) => ({ ...current, min_composite_score: value }))
            }
          />
          <CriteriaField
            label="Min security score"
            value={criteria.min_security_score}
            onChange={(value) =>
              setCriteria((current) => ({ ...current, min_security_score: value }))
            }
          />
          <CriteriaField
            label="Min pipeline score"
            value={criteria.min_pipeline_score}
            onChange={(value) =>
              setCriteria((current) => ({ ...current, min_pipeline_score: value }))
            }
          />
          <CriteriaField
            label="Min community score"
            value={criteria.min_community_score}
            onChange={(value) =>
              setCriteria((current) => ({ ...current, min_community_score: value }))
            }
          />
          <CriteriaField
            label="Min thumbs up"
            value={criteria.min_thumbs_up}
            onChange={(value) => setCriteria((current) => ({ ...current, min_thumbs_up: value }))}
          />
        </div>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {saved ? <p className="text-sm text-vibe-green">Scoring settings saved.</p> : null}
      <div className="flex gap-2">
        <Button onClick={handleSave} disabled={saving || total !== 100 || !isDirty}>
          Save settings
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

function CriteriaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        type="number"
        min={0}
        placeholder="No minimum"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
