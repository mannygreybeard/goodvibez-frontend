import { ExternalLink, CheckCircle2, AlertTriangle, Loader2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Deployment } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface ArgoCdStatusProps {
  deployments: Deployment[];
}

const statusConfig = {
  healthy: { label: "Healthy", icon: CheckCircle2, color: "text-vibe-green" },
  degraded: { label: "Degraded", icon: AlertTriangle, color: "text-amber-500" },
  progressing: { label: "Progressing", icon: Loader2, color: "text-vibe-blue" },
  failed: { label: "Failed", icon: XCircle, color: "text-red-500" },
};

export function ArgoCdStatus({ deployments }: ArgoCdStatusProps) {
  return (
    <div className="space-y-3">
      {deployments.map((dep) => {
        const config = statusConfig[dep.status];
        const Icon = config.icon;
        return (
          <div
            key={dep.id}
            className="flex items-center justify-between rounded-lg border p-4"
          >
            <div className="flex items-center gap-3">
              <Icon
                className={cn(
                  "h-5 w-5",
                  config.color,
                  dep.status === "progressing" && "animate-spin",
                )}
              />
              <div>
                <p className="font-medium capitalize">{dep.environment}</p>
                <p className="text-sm text-muted-foreground">
                  {dep.version} · {new Date(dep.deployed_at).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={dep.status === "healthy" ? "success" : dep.status === "failed" ? "destructive" : "info"}>
                {config.label}
              </Badge>
              {dep.argocd_url && (
                <a
                  href={dep.argocd_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-vibe-blue hover:underline"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
