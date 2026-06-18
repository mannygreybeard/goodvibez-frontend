"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface YamlEditorProps {
  initialValue: string;
  onSave?: (value: string) => void;
}

export function YamlEditor({ initialValue, onSave }: YamlEditorProps) {
  const [value, setValue] = useState(initialValue);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onSave?.(value);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-3">
      <Textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="min-h-[400px] font-mono text-sm"
        spellCheck={false}
      />
      <div className="flex items-center gap-3">
        <Button variant="vibe" onClick={handleSave}>
          <Save className="h-4 w-4" />
          Save Rules
        </Button>
        {saved && (
          <span className="text-sm text-vibe-green">Saved successfully</span>
        )}
      </div>
    </div>
  );
}
