"use client";

import { useState } from "react";
import { ChevronRight, File, Folder } from "lucide-react";
import type { FileNode } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface CodeBrowserProps {
  files: FileNode[];
}

function FileTreeNode({ node, depth = 0 }: { node: FileNode; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const isDir = node.type === "directory";

  return (
    <div>
      <button
        onClick={() => isDir && setExpanded(!expanded)}
        className={cn(
          "flex w-full items-center gap-1.5 rounded px-2 py-1 text-sm hover:bg-muted transition-colors text-left",
          !isDir && "cursor-default",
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
        <FileTreeNode key={child.path} node={child} depth={depth + 1} />
      ))}
    </div>
  );
}

export function CodeBrowser({ files }: CodeBrowserProps) {
  return (
    <div className="rounded-lg border bg-muted/20 p-2 font-mono text-sm">
      {files.map((node) => (
        <FileTreeNode key={node.path} node={node} />
      ))}
    </div>
  );
}
