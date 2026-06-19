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
      user={{
        name: user.name,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url,
        first_name: user.first_name,
        last_name: user.last_name,
        profile_editable: user.profile_editable,
        oauth_provider: user.oauth_provider,
      }}
      isAdmin={user.role === "admin"}
      serverPreference={USE_MOCK_FALLBACK ? undefined : user.theme_preference}
    >
      {children}
    </OrgChrome>
  );
}
