"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Library, Wrench, Trophy, ClipboardList } from "lucide-react";
import type { User } from "@/lib/mock-data";
import {
  navSizeClasses,
  useDisplayPreferences,
} from "@/components/providers/display-preferences-provider";
import { cn } from "@/lib/utils";

const baseNavItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    iconColor: "text-blue-500",
  },
  {
    href: "/app-library",
    label: "App Library",
    icon: Library,
    iconColor: "text-violet-500",
  },
  {
    href: "/org-tools",
    label: "Org Tools",
    icon: Wrench,
    iconColor: "text-amber-500",
  },
  {
    href: "/leaderboard",
    label: "Leaderboard",
    icon: Trophy,
    iconColor: "text-yellow-500",
  },
];

const promotionQueueItem = {
  href: "/promotion-queue",
  label: "Promotion Queue",
  icon: ClipboardList,
  iconColor: "text-vibe-green",
};

interface HeaderNavProps {
  userRole?: User["role"];
}

export function HeaderNav({ userRole }: HeaderNavProps) {
  const pathname = usePathname();
  const { coloredIcons, navSize } = useDisplayPreferences();
  const sizes = navSizeClasses[navSize];

  const showPromotionQueue = userRole === "admin" || userRole === "approver";
  const navItems = showPromotionQueue
    ? [baseNavItems[0], promotionQueueItem, ...baseNavItems.slice(1)]
    : baseNavItems;

  return (
    <nav className={cn("hidden lg:flex items-center", sizes.nav)}>
      {navItems.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center rounded-lg font-medium transition-colors",
              sizes.link,
              isActive
                ? "bg-vibe-green/10 text-vibe-green"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon
              className={cn(
                "shrink-0",
                sizes.icon,
                coloredIcons ? item.iconColor : "text-current",
              )}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
