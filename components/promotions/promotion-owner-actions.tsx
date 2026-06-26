"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Rocket } from "lucide-react";
import type { AppProject } from "@/lib/mock-data";
import {
  requestPromotion,
  resolvePromotionDenial,
} from "@/lib/api-client.client";
import { Button } from "@/components/ui/button";

interface PromotionOwnerActionsProps {
  orgSlug: string;
  project: AppProject;
}

export function PromotionOwnerActions({ orgSlug, project }: PromotionOwnerActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<"request" | "resolve" | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!project.is_owner) return null;
  if (!project.can_request_promotion && !project.can_resolve_denial) return null;

  async function handleRequest() {
    setLoading("request");
    setError(null);
    try {
      await requestPromotion(orgSlug, project.id);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to request promotion");
    } finally {
      setLoading(null);
    }
  }

  async function handleResolve() {
    setLoading("resolve");
    setError(null);
    try {
      await resolvePromotionDenial(orgSlug, project.id);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resolve denial");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        {project.can_resolve_denial ? (
          <Button
            onClick={handleResolve}
            disabled={loading !== null}
            variant="outline"
            size="sm"
          >
            {loading === "resolve" ? "Saving…" : "Mark Feedback Resolved"}
          </Button>
        ) : null}
        {project.can_request_promotion ? (
          <Button
            onClick={handleRequest}
            disabled={loading !== null}
            variant="vibe"
            size="sm"
          >
            <Rocket className="h-4 w-4" />
            {loading === "request" ? "Requesting…" : "Request Promotion"}
          </Button>
        ) : null}
      </div>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
