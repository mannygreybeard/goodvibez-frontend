import Link from "next/link";
import { Star, GitBranch, CheckCircle2, XCircle, Loader2, Clock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AppProject } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface AppCardProps {
  project: AppProject;
  showOrgApproved?: boolean;
}

const pipelineConfig = {
  success: { label: "Passing", icon: CheckCircle2, variant: "success" as const },
  running: { label: "Running", icon: Loader2, variant: "info" as const },
  failed: { label: "Failed", icon: XCircle, variant: "destructive" as const },
  pending: { label: "Pending", icon: Clock, variant: "warning" as const },
};

export function AppCard({ project, showOrgApproved = false }: AppCardProps) {
  const pipeline = pipelineConfig[project.pipeline_status];
  const PipelineIcon = pipeline.icon;

  return (
    <Link href={`/projects/${project.id}`}>
      <Card className="group h-full transition-all hover:border-vibe-green/40 hover:shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base group-hover:text-vibe-green transition-colors">
              {project.name}
            </CardTitle>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {project.stars}
            </div>
          </div>
          <CardDescription className="line-clamp-2">{project.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={pipeline.variant}>
              <PipelineIcon
                className={cn("mr-1 h-3 w-3", project.pipeline_status === "running" && "animate-spin")}
              />
              {pipeline.label}
            </Badge>
            <Badge variant="info">
              <GitBranch className="mr-1 h-3 w-3" />
              Score {project.composite_score}
            </Badge>
            {showOrgApproved && project.org_approved && (
              <Badge variant="success">Org Approved</Badge>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-1">
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
