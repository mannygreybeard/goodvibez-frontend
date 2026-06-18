"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { OrgSwitcher } from "./org-switcher";
import { ThemeToggle } from "./theme-toggle";
import { LogoutButton } from "@/components/auth/logout-button";

interface AppHeaderProps {
  orgSlug: string;
  orgName: string;
  userName?: string;
  userAvatar?: string;
}

export function AppHeader({ orgSlug, orgName, userName, userAvatar }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center gap-4 px-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-vibe-green to-vibe-blue">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="hidden sm:inline">
            Good<span className="text-vibe-green">Vibez</span>
          </span>
        </Link>

        <div className="hidden md:block">
          <OrgSwitcher currentSlug={orgSlug} currentName={orgName} />
        </div>

        <div className="ml-auto flex items-center gap-3">
          <ThemeToggle />
          <LogoutButton />
          {userName && (
            <div className="flex items-center gap-2">
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={userName}
                  className="h-8 w-8 rounded-full ring-2 ring-vibe-green/20"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium">
                  {userName.charAt(0)}
                </div>
              )}
              <span className="hidden text-sm font-medium lg:inline">{userName}</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
