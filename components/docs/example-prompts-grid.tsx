"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import type { PromptRecord } from "@/lib/api-create-client";
import { copyToClipboard } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ExamplePromptsGridProps {
  prompts: PromptRecord[];
}

export function ExamplePromptsGrid({ prompts }: ExamplePromptsGridProps) {
  if (prompts.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {prompts.map((prompt) => (
        <PromptCard key={prompt.slug} prompt={prompt} />
      ))}
    </div>
  );
}

function PromptCard({ prompt }: { prompt: PromptRecord }) {
  const [copied, setCopied] = useState(false);
  const content = prompt.content ?? "";

  const handleCopy = async () => {
    const ok = await copyToClipboard(content);
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col rounded-lg border p-4">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-sm font-medium">{prompt.slug}</p>
            <Badge variant="success">prompt</Badge>
            {prompt.is_customized && (
              <Badge variant="info" className="text-[10px]">
                Customized
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm font-medium">{prompt.title}</p>
          <p className="text-xs text-muted-foreground">{prompt.description}</p>
        </div>
      </div>
      <pre className="mb-3 max-h-52 flex-1 overflow-auto rounded-lg bg-muted/50 p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
        {content}
      </pre>
      <Button variant="outline" size="sm" className="w-full" onClick={handleCopy}>
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5" />
            Copied!
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            Copy prompt
          </>
        )}
      </Button>
    </div>
  );
}
