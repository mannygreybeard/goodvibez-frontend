import { TrendingUp } from "lucide-react";
import { AppCard } from "./app-card";
import type { AppProject } from "@/lib/mock-data";

interface TrendingSectionProps {
  title: string;
  projects: AppProject[];
  icon?: React.ReactNode;
}

export function TrendingSection({ title, projects, icon }: TrendingSectionProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        {icon ?? <TrendingUp className="h-5 w-5 text-vibe-green" />}
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <AppCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}
