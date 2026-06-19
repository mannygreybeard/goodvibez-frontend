"use client";

import type { ReactNode } from "react";
import type { User } from "@/lib/mock-data";
import { AppHeader } from "@/components/layout/app-header";
import { ThemeSync } from "@/components/theme/theme-sync";
import type { ThemePreference } from "@/lib/mock-data";

interface OrgChromeProps {
  orgSlug: string;
  orgName: string;
  user: Pick<
    User,
    | "name"
    | "email"
    | "role"
    | "avatar_url"
    | "first_name"
    | "last_name"
    | "profile_editable"
    | "oauth_provider"
  >;
  isAdmin?: boolean;
  serverPreference?: ThemePreference;
  children: ReactNode;
}

export function OrgChrome({
  orgSlug,
  orgName,
  user,
  isAdmin,
  serverPreference,
  children,
}: OrgChromeProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <ThemeSync orgSlug={orgSlug} serverPreference={serverPreference} />
      <AppHeader orgSlug={orgSlug} orgName={orgName} user={user} isAdmin={isAdmin} />
      <main className="flex-1 overflow-auto p-6 lg:p-8">{children}</main>
    </div>
  );
}
