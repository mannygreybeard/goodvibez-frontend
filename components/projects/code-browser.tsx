"use client";

import { useCallback, useState } from "react";
import { ChevronRight, File, Folder, Loader2 } from "lucide-react";
import type { FileNode } from "@/lib/mock-data";
import { getFileContent } from "@/lib/api-client.client";
import { cn } from "@/lib/utils";

interface CodeBrowserProps {
  orgSlug: string;
  projectId: string;
  files: FileNode[];
}

interface FileTreeNodeProps {
  node: FileNode;
  depth?: number;
  selectedPath: string | null;
  onSelectFile: (path: string) => void;
}

function FileTreeNode({
  node,
  depth = 0,
  selectedPath,
  onSelectFile,
}: FileTreeNodeProps) {
  const [expanded, setExpanded] = useState(depth < 2);
  const isDir = node.type === "directory";
  const isSelected = !isDir && selectedPath === node.path;

  const handleClick = () => {
    if (isDir) {
      setExpanded(!expanded);
      return;
    }
    onSelectFile(node.path);
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "flex w-full items-center gap-1.5 rounded px-2 py-1 text-sm transition-colors text-left",
          isSelected
            ? "bg-vibe-blue/15 text-foreground"
            : "hover:bg-muted",
          !isDir && "cursor-pointer",
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {isDir ? (
          <ChevronRight
            className={cn("h-3.5 w-3.5 shrink-0 transition-transform", expanded && "rotate-90")}
          />
        ) : (
          <span className="w-3.5" />
        )}
        {isDir ? (
          <Folder className="h-4 w-4 shrink-0 text-vibe-blue" />
        ) : (
          <File className="h-4 w-4 shrink-0 text-muted-foreground" />
        )}
        <span className="truncate">{node.name}</span>
      </button>
      {isDir && expanded && node.children?.map((child) => (
        <FileTreeNode
          key={child.path}
          node={child}
          depth={depth + 1}
          selectedPath={selectedPath}
          onSelectFile={onSelectFile}
        />
      ))}
    </div>
  );
}

export function CodeBrowser({ orgSlug, projectId, files }: CodeBrowserProps) {
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelectFile = useCallback(
    async (path: string) => {
      setSelectedPath(path);
      setLoading(true);
      setError(null);
      setContent(null);

      try {
        const fileContent = await getFileContent(orgSlug, projectId, path);
        if (fileContent === null) {
          setError("Could not load file contents.");
          return;
        }
        setContent(fileContent);
      } catch {
        setError("Could not load file contents.");
      } finally {
        setLoading(false);
      }
    },
    [orgSlug, projectId],
  );

  if (files.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No files available yet. Submit the app to create a GitHub repository.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border bg-muted/20 p-2 font-mono text-sm">
        {files.map((node) => (
          <FileTreeNode
            key={node.path}
            node={node}
            selectedPath={selectedPath}
            onSelectFile={handleSelectFile}
          />
        ))}
      </div>

      {selectedPath && (
        <div className="rounded-lg border">
          <div className="border-b bg-muted/30 px-4 py-2 font-mono text-sm text-muted-foreground">
            {selectedPath}
          </div>
          <div className="max-h-[32rem] overflow-auto p-4">
            {loading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading…
              </div>
            ) : error ? (
              <p className="text-sm text-destructive">{error}</p>
            ) : (
              <pre className="font-mono text-sm leading-relaxed whitespace-pre-wrap break-words">
                {content}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
