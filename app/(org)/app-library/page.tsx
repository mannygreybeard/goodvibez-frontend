import { getOrgContext } from "@/lib/org-context";
import { getLibraryProjects } from "@/lib/api-client";
import { AppLibraryView } from "@/components/app-library/app-library-view";

export default async function AppLibraryPage() {
  const org = await getOrgContext();
  const projects = await getLibraryProjects(org.slug);

  return <AppLibraryView orgSlug={org.slug} projects={projects} />;
}
