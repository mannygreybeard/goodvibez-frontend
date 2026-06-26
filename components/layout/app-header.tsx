"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Settings, Sparkles } from "lucide-react";
import type { User } from "@/lib/mock-data";
import { OrgSwitcher } from "./org-switcher";
import { HeaderNav } from "./header-nav";
import { ThemeToggle } from "./theme-toggle";
import { LogoutButton } from "@/components/auth/logout-button";
import { UserProfileMenu } from "./user-profile-menu";
import { Button } from "@/components/ui/button";
import {
  headerActionClasses,
  navSizeClasses,
} from "@/components/providers/display-preferences-provider";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  orgSlug: string;
  orgName: string;
  isAdmin?: boolean;
  user?: Pick<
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
}

export function AppHeader({ orgSlug, orgName, isAdmin, user }: AppHeaderProps) {
  const pathname = usePathname();
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const brand = navSizeClasses.large.brand;

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="relative flex h-16 items-center gap-4 px-6">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href="/dashboard"
            className={cn("flex shrink-0 items-center font-semibold", brand.link)}
          >
            <div
              className={cn(
                "flex items-center justify-center bg-gradient-to-br from-vibe-green to-vibe-blue",
                brand.mark,
              )}
            >
              <Sparkles className={cn("text-white", brand.icon)} />
            </div>
            <span className="hidden sm:inline">
              Good<span className="text-vibe-green">Vibez</span>
            </span>
          </Link>

          <div className="hidden md:block">
            <OrgSwitcher currentSlug={orgSlug} currentName={orgName} />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto">
            <HeaderNav userRole={user?.role} />
          </div>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            asChild
            title="Documentation"
            aria-label="Documentation"
            className={headerActionClasses.button}
          >
            <Link href="/docs/mcp">
              <BookOpen className={headerActionClasses.icon} />
            </Link>
          </Button>
          <ThemeToggle
            buttonClassName={headerActionClasses.button}
            iconClassName={headerActionClasses.icon}
          />
          {isAdmin && (
            <Button
              variant="ghost"
              size="icon"
              asChild
              title="Admin Settings"
              aria-label="Admin Settings"
              className={cn(
                headerActionClasses.button,
                isAdminPage && "bg-vibe-green/10 text-vibe-green hover:bg-vibe-green/10 hover:text-vibe-green",
              )}
            >
              <Link href="/admin">
                <Settings className={headerActionClasses.icon} />
              </Link>
            </Button>
          )}
          {user && (
            <UserProfileMenu
              orgSlug={orgSlug}
              user={user}
              avatarClassName={headerActionClasses.avatar}
            />
          )}
          <LogoutButton
            buttonClassName={headerActionClasses.button}
            iconClassName={headerActionClasses.icon}
          />
        </div>
      </div>
    </header>
  );
}
