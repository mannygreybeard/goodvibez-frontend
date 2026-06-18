"use client";

import { Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LogoutButton } from "@/components/auth/logout-button";

export function PlatformAdminHeader() {
  return (
    <header className="border-b">
      <div className="flex h-14 items-center gap-3 px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-vibe-green to-vibe-blue">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <span className="font-semibold">
          Good<span className="text-vibe-green">Vibez</span> Platform Admin
        </span>
        <div className="ml-auto flex items-center gap-3">
          <ThemeToggle />
          <LogoutButton variant="platform" />
        </div>
      </div>
    </header>
  );
}
