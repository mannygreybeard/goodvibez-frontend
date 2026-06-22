"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Deployment } from "@/lib/mock-data";
import { getDeployments } from "@/lib/api-client.client";
import { ArgoCdStatus } from "@/components/projects/argocd-status";
import { WorkflowRunsPanel } from "@/components/projects/workflow-runs-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProjectDeploymentsTabLoaderProps {
  orgSlug: string;
  projectId: string;
  githubRepo: string | null | undefined;
}

export function ProjectDeploymentsTabLoader({
  orgSlug,
  projectId,
  githubRepo,
}: ProjectDeploymentsTabLoaderProps) {
  const [deployments, setDeployments] = useState<Deployment[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    getDeployments(orgSlug, projectId)
      .then((data) => {
        if (!cancelled) setDeployments(data);
      })
      .catch(() => {
        if (!cancelled) setDeployments([]);
      });
    return () => {
      cancelled = true;
    };
  }, [orgSlug, projectId]);

  if (deployments === null) {
    return (
      <div className="flex items-center justify-center py-12 text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading deployment status…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cluster Status (ArgoCD)</CardTitle>
        </CardHeader>
        <CardContent>
          <ArgoCdStatus deployments={deployments} />
        </CardContent>
      </Card>
      <WorkflowRunsPanel
        orgSlug={orgSlug}
        projectId={projectId}
        githubRepo={githubRepo}
      />
    </div>
  );
}
