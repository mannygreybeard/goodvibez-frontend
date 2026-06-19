"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProjectSecurityResponse, SecurityFinding } from "@/lib/api-create-client";
import { copyToClipboard } from "@/lib/utils";

interface ProjectSecurityTabProps {
  security: ProjectSecurityResponse;
}

const severityVariant: Record<string, "destructive" | "warning" | "secondary" | "outline"> = {
  critical: "destructive",
  high: "destructive",
  medium: "warning",
  low: "secondary",
};

export function ProjectSecurityTab({ security }: ProjectSecurityTabProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [copied, setCopied] = useState(false);

  const findings = useMemo(() => {
    if (categoryFilter === "all") return security.findings;
    return security.findings.filter((f) => f.category === categoryFilter);
  }, [categoryFilter, security.findings]);

  const counts = useMemo(() => {
    const byCategory: Record<string, number> = {};
    for (const finding of security.findings) {
      byCategory[finding.category] = (byCategory[finding.category] ?? 0) + 1;
    }
    return byCategory;
  }, [security.findings]);

  async function handleCopyReport() {
    await copyToClipboard(security.agent_report_markdown);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">
            Scanned {security.scanned_at ? new Date(security.scanned_at).toLocaleString() : "—"}
          </p>
          <p className="text-lg font-semibold">
            Security score: {security.security_score ?? "—"}/100
          </p>
        </div>
        <Button variant="outline" onClick={handleCopyReport}>
          {copied ? "Copied!" : "Copy agent report"}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "secrets", "vulnerabilities", "bugs"].map((key) => (
          <Button
            key={key}
            size="sm"
            variant={categoryFilter === key ? "default" : "outline"}
            onClick={() => setCategoryFilter(key)}
          >
            {key === "all" ? "All" : key.charAt(0).toUpperCase() + key.slice(1)}
            {key !== "all" ? ` (${counts[key] ?? 0})` : ` (${security.findings.length})`}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Findings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {findings.length === 0 ? (
            <p className="text-sm text-muted-foreground">No findings in this category.</p>
          ) : (
            findings.map((finding) => (
              <FindingRow key={`${finding.tool}-${finding.rule_id}-${finding.file}-${finding.line}`} finding={finding} />
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function FindingRow({ finding }: { finding: SecurityFinding }) {
  const location = finding.line ? `${finding.file}:${finding.line}` : finding.file;
  return (
    <div className="rounded-lg border px-4 py-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={severityVariant[finding.severity] ?? "outline"}>{finding.severity}</Badge>
        <Badge variant="secondary">{finding.category}</Badge>
        <span className="font-mono text-xs text-muted-foreground">{finding.tool}</span>
      </div>
      <p className="mt-2 font-medium">{location}</p>
      <p className="text-muted-foreground">Rule: {finding.rule_id}</p>
      <p className="mt-1">{finding.message}</p>
    </div>
  );
}
