"use client";

import type { ReactNode } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { Sidebar } from "@/components/layout/sidebar";
import { ThemeSync } from "@/components/theme/theme-sync";
import type { ThemePreference } from "@/lib/mock-data";

interface OrgChromeProps {
  orgSlug: string;
  orgName: string;
  userName?: string;
  userAvatar?: string;
  isAdmin?: boolean;
  serverPreference?: ThemePreference;
  children: ReactNode;
}

export function OrgChrome({
  orgSlug,
  orgName,
  userName,
  userAvatar,
  isAdmin,
  serverPreference,
  children,
}: OrgChromeProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <ThemeSync orgSlug={orgSlug} serverPreference={serverPreference} />
      <AppHeader
        orgSlug={orgSlug}
        orgName={orgName}
        userName={userName}
        userAvatar={userAvatar}
      />
      <div className="flex flex-1">
        <Sidebar orgSlug={orgSlug} isAdmin={isAdmin} />
        <main className="flex-1 overflow-auto p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
