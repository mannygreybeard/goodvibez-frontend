"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  Wrench,
  Trophy,
  Settings,
  Shield,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  orgSlug: string;
  isAdmin?: boolean;
}

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/marketplace", label: "Marketplace", icon: Store },
  { href: "/org-tools", label: "Org Tools", icon: Wrench },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/docs/mcp", label: "MCP Docs", icon: BookOpen },
];

const adminItems = [
  { href: "/admin", label: "Org Admin", icon: Shield },
];

export function Sidebar({ orgSlug, isAdmin = false }: SidebarProps) {
  const pathname = usePathname();
  const items = isAdmin ? [...navItems, ...adminItems.filter((i) => i.href === "/admin")] : navItems;

  return (
    <aside className="hidden w-56 shrink-0 border-r bg-muted/30 lg:block">
      <nav className="flex flex-col gap-1 p-4">
        {items.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-vibe-green/10 text-vibe-green"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
