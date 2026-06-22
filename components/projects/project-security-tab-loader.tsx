"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { getProjectSecurity } from "@/lib/api-client.client";
import type { ProjectSecurityResponse } from "@/lib/api-create-client";
import { ProjectSecurityTab } from "@/components/projects/project-security-tab";

interface ProjectSecurityTabLoaderProps {
  orgSlug: string;
  projectId: string;
  projectName: string;
}

const emptySecurity = (projectId: string, projectName: string): ProjectSecurityResponse => ({
  project_id: projectId,
  project_name: projectName,
  submission_id: null,
  scanned_at: null,
  security_score: null,
  composite_score: null,
  findings: [],
  agent_report_markdown:
    "# Security Report\n\nNo scan data yet. Submit or re-submit the project to run security scans.",
  report: {},
});

export function ProjectSecurityTabLoader({
  orgSlug,
  projectId,
  projectName,
}: ProjectSecurityTabLoaderProps) {
  const [security, setSecurity] = useState<ProjectSecurityResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    getProjectSecurity(orgSlug, projectId)
      .then((data) => {
        if (!cancelled) setSecurity(data);
      })
      .catch(() => {
        if (!cancelled) setSecurity(emptySecurity(projectId, projectName));
      });
    return () => {
      cancelled = true;
    };
  }, [orgSlug, projectId, projectName]);

  if (!security) {
    return (
      <div className="flex items-center justify-center py-12 text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading security data…
      </div>
    );
  }

  return <ProjectSecurityTab security={security} />;
}
