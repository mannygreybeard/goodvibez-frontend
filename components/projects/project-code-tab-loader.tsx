"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { FileNode } from "@/lib/mock-data";
import { getFileTree } from "@/lib/api-client.client";
import { CodeBrowser } from "@/components/projects/code-browser";

interface ProjectCodeTabLoaderProps {
  orgSlug: string;
  projectId: string;
}

export function ProjectCodeTabLoader({ orgSlug, projectId }: ProjectCodeTabLoaderProps) {
  const [files, setFiles] = useState<FileNode[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    getFileTree(orgSlug, projectId)
      .then((data) => {
        if (!cancelled) setFiles(data);
      })
      .catch(() => {
        if (!cancelled) setFiles([]);
      });
    return () => {
      cancelled = true;
    };
  }, [orgSlug, projectId]);

  if (files === null) {
    return (
      <div className="flex items-center justify-center py-12 text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading repository files…
      </div>
    );
  }

  return <CodeBrowser orgSlug={orgSlug} projectId={projectId} files={files} />;
}
