"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ACCESS_TOKEN_COOKIE,
  PLATFORM_TOKEN_COOKIE,
  clearAuthCookie,
} from "@/lib/auth-cookies";

interface LogoutButtonProps {
  variant?: "org" | "platform";
}

export function LogoutButton({ variant = "org" }: LogoutButtonProps) {
  const router = useRouter();

  const handleLogout = () => {
    clearAuthCookie(variant === "platform" ? PLATFORM_TOKEN_COOKIE : ACCESS_TOKEN_COOKIE);
    router.replace("/auth/login");
    router.refresh();
  };

  return (
    <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
      <LogOut className="h-4 w-4" />
      <span className="hidden sm:inline">Sign out</span>
    </Button>
  );
}
