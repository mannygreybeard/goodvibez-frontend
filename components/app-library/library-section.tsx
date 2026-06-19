import type { AppProject } from "@/lib/mock-data";
import { LibraryAppCard } from "@/components/app-library/library-app-card";

interface LibrarySectionProps {
  orgSlug: string;
  title: string;
  projects: AppProject[];
  icon?: React.ReactNode;
}

export function LibrarySection({ orgSlug, title, projects, icon }: LibrarySectionProps) {
  return (
    <section className="flex min-w-0 flex-col space-y-4 lg:border-r lg:px-6 lg:last:border-r-0">
      <div className="flex items-center gap-2">
        {icon}
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      {projects.length === 0 ? (
        <p className="text-sm text-muted-foreground">No apps in this list yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {projects.map((project) => (
            <LibraryAppCard key={project.id} orgSlug={orgSlug} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
