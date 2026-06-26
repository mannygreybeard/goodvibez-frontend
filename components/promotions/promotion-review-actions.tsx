"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { approvePromotion, denyPromotion } from "@/lib/api-client.client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

interface PromotionReviewActionsProps {
  orgSlug: string;
  projectId: string;
  projectName: string;
  queuePath?: string;
}

export function PromotionReviewActions({
  orgSlug,
  projectId,
  projectName,
  queuePath = "/promotion-queue",
}: PromotionReviewActionsProps) {
  const router = useRouter();
  const [denyOpen, setDenyOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState<"approve" | "deny" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleApprove() {
    setLoading("approve");
    setError(null);
    try {
      await approvePromotion(orgSlug, projectId);
      router.push(queuePath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to approve");
    } finally {
      setLoading(null);
    }
  }

  async function handleDeny() {
    if (!notes.trim()) {
      setError("Denial notes are required");
      return;
    }
    setLoading("deny");
    setError(null);
    try {
      await denyPromotion(orgSlug, projectId, notes.trim());
      setDenyOpen(false);
      router.push(queuePath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to deny");
    } finally {
      setLoading(null);
    }
  }

  return (
    <>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex flex-wrap gap-3">
        <Button onClick={handleApprove} disabled={loading !== null} variant="vibe">
          {loading === "approve" ? "Approving…" : "Approve for Org Tools"}
        </Button>
        <Button
          onClick={() => setDenyOpen(true)}
          disabled={loading !== null}
          variant="outline"
        >
          Deny
        </Button>
      </div>

      <Dialog open={denyOpen} onOpenChange={setDenyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deny promotion — {projectName}</DialogTitle>
          </DialogHeader>
          <Textarea
            placeholder="Explain what the owner needs to improve before resubmitting…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={5}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDenyOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeny}
              disabled={loading === "deny" || !notes.trim()}
            >
              {loading === "deny" ? "Sending…" : "Deny & Notify Owner"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
