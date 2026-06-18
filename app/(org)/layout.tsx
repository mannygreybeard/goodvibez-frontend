import { redirect } from "next/navigation";
import { getOrgContext } from "@/lib/org-context";
import { getCurrentUser } from "@/lib/api-client";
import { USE_MOCK_FALLBACK } from "@/lib/app-env";
import { OrgChrome } from "@/components/layout/org-chrome";

export default async function OrgLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const org = await getOrgContext();
  let user;
  try {
    user = await getCurrentUser(org.slug);
  } catch {
    if (!USE_MOCK_FALLBACK) {
      redirect("/auth/login");
    }
    throw new Error("Failed to load user session");
  }

  return (
    <OrgChrome
      orgSlug={org.slug}
      orgName={org.displayName}
      userName={user.name}
      userAvatar={user.avatar_url}
      isAdmin={user.role === "admin"}
      serverPreference={USE_MOCK_FALLBACK ? undefined : user.theme_preference}
    >
      {children}
    </OrgChrome>
  );
}
