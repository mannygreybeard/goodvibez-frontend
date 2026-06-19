"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import type { PromptRecord } from "@/lib/api-create-client";
import { resetPrompt, updatePrompt } from "@/lib/api-client.client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface PromptsManagerProps {
  orgSlug: string;
  initialPrompts: PromptRecord[];
}

const CATEGORY_LABELS: Record<string, string> = {
  mcp_example: "MCP Examples",
  agent: "Agent Prompts",
  internal: "Internal / Backend",
};

export function PromptsManager({ orgSlug, initialPrompts }: PromptsManagerProps) {
  const [prompts, setPrompts] = useState(initialPrompts);
  const [selectedSlug, setSelectedSlug] = useState(initialPrompts[0]?.slug ?? "");
  const [draft, setDraft] = useState(initialPrompts[0]?.content ?? "");
  const [saved, setSaved] = useState(false);
  const [resetSlug, setResetSlug] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const groups: Record<string, PromptRecord[]> = {};
    for (const prompt of prompts) {
      groups[prompt.category] ??= [];
      groups[prompt.category].push(prompt);
    }
    return groups;
  }, [prompts]);

  const selected = prompts.find((p) => p.slug === selectedSlug);
  const isDirty = draft !== (selected?.content ?? "");

  const selectPrompt = (prompt: PromptRecord) => {
    setSelectedSlug(prompt.slug);
    setDraft(prompt.content ?? "");
    setSaved(false);
  };

  const handleSave = async () => {
    if (!selectedSlug) return;
    const updated = await updatePrompt(orgSlug, selectedSlug, draft);
    setPrompts((prev) => prev.map((p) => (p.slug === selectedSlug ? updated : p)));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = async () => {
    if (!resetSlug) return;
    const refreshed = await resetPrompt(orgSlug, resetSlug);
    setPrompts((prev) => prev.map((p) => (p.slug === resetSlug ? refreshed : p)));
    setDraft(refreshed.content ?? "");
    setResetSlug(null);
  };

  if (prompts.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No prompts configured.</p>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      <nav className="space-y-4">
        {Object.entries(grouped).map(([category, items]) => (
          <div key={category} className="space-y-1">
            <p className="px-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {CATEGORY_LABELS[category] ?? category}
            </p>
            {items.map((prompt) => (
              <button
                key={prompt.slug}
                type="button"
                onClick={() => selectPrompt(prompt)}
                className={`flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm transition-colors ${
                  selectedSlug === prompt.slug
                    ? "bg-vibe-green/10 text-vibe-green"
                    : "hover:bg-muted"
                }`}
              >
                <span className="truncate">{prompt.title}</span>
                {prompt.is_customized && (
                  <Badge variant="info" className="ml-2 shrink-0 text-[10px]">
                    Custom
                  </Badge>
                )}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="space-y-3">
        {selected && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Label htmlFor="prompt-editor">{selected.title}</Label>
              <Badge variant={selected.is_customized ? "info" : "secondary"}>
                {selected.is_customized ? "Customized" : "Platform default"}
              </Badge>
              {!selected.mcp_expose && (
                <Badge variant="secondary">Not exposed via MCP</Badge>
              )}
            </div>
            {selected.category === "internal" && (
              <p className="text-sm text-muted-foreground">
                Used by backend services — not exposed via MCP.
              </p>
            )}
            <Textarea
              id="prompt-editor"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="min-h-[400px] font-mono text-sm"
              spellCheck={false}
            />
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="vibe" onClick={handleSave} disabled={!isDirty}>
                <Save className="h-4 w-4" />
                Save prompt
              </Button>
              {selected.is_customized && (
                <Button variant="outline" onClick={() => setResetSlug(selected.slug)}>
                  <RotateCcw className="h-4 w-4" />
                  Reset to default
                </Button>
              )}
              {saved && <span className="text-sm text-vibe-green">Saved successfully</span>}
            </div>
          </>
        )}
      </div>

      <Dialog open={resetSlug !== null} onOpenChange={(open) => !open && setResetSlug(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset prompt to default?</DialogTitle>
            <DialogDescription>
              This removes your organization&apos;s customization and restores the platform default.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetSlug(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReset}>
              Reset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
