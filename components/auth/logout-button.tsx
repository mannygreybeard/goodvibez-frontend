"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ACCESS_TOKEN_COOKIE,
  PLATFORM_TOKEN_COOKIE,
  clearAuthCookie,
} from "@/lib/auth-cookies";

interface LogoutButtonProps {
  variant?: "org" | "platform";
  buttonClassName?: string;
  iconClassName?: string;
}

export function LogoutButton({
  variant = "org",
  buttonClassName,
  iconClassName = "h-4 w-4",
}: LogoutButtonProps) {
  const router = useRouter();

  const handleLogout = () => {
    clearAuthCookie(variant === "platform" ? PLATFORM_TOKEN_COOKIE : ACCESS_TOKEN_COOKIE);
    router.replace("/auth/login");
    router.refresh();
  };

  return (
    <Button
      variant="ghost"
      size={buttonClassName ? "icon" : "sm"}
      onClick={handleLogout}
      className={cn(buttonClassName ?? "gap-2")}
    >
      <LogOut className={iconClassName} />
      {!buttonClassName && <span className="hidden sm:inline">Sign out</span>}
    </Button>
  );
}
