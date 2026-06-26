import Link from "next/link";
import { ClipboardList } from "lucide-react";
import type { AppProject } from "@/lib/mock-data";
import { AppCard } from "@/components/marketplace/app-card";
import { Card, CardContent } from "@/components/ui/card";

interface PromotionQueueViewProps {
  projects: AppProject[];
  title?: string;
  description?: string;
}

export function PromotionQueueView({
  projects,
  title = "Promotion Queue",
  description = "Apps awaiting your promotion review",
}: PromotionQueueViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-vibe-green/10">
          <ClipboardList className="h-5 w-5 text-vibe-green" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
      </div>

      {projects.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Link key={project.id} href={`/projects/${project.id}/review`}>
              <AppCard project={project} />
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No apps are waiting for promotion review.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
