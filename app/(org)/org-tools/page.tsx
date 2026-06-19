import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import { getOrgToolsProjects } from "@/lib/api-client";
import { AppCard } from "@/components/marketplace/app-card";

export default async function OrgToolsPage() {
  const org = await getOrgContext();
  const projects = await getOrgToolsProjects(org.slug);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-vibe-green/10">
          <ShieldCheck className="h-5 w-5 text-vibe-green" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Org Tools</h1>
          <p className="text-muted-foreground">
            Organization-approved apps ready for production use
          </p>
        </div>
      </div>

      {projects.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <AppCard project={project} showOrgApproved />
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
          No promoted apps yet. Admins can promote apps from the project detail page.
        </div>
      )}
    </div>
  );
}
