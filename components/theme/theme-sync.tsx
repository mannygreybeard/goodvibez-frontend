"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { updateUserPreferences } from "@/lib/user-preferences";
import { USE_MOCK_FALLBACK } from "@/lib/app-env";
import type { ThemePreference } from "@/lib/mock-data";

const VALID_THEMES = new Set<ThemePreference>(["system", "light", "dark"]);

interface ThemeSyncProps {
  orgSlug: string;
  serverPreference?: ThemePreference;
}

export function ThemeSync({ orgSlug, serverPreference }: ThemeSyncProps) {
  const { theme, setTheme } = useTheme();
  const ready = useRef(false);
  const skipNextSync = useRef(false);

  useEffect(() => {
    if (ready.current) return;

    if (!USE_MOCK_FALLBACK) {
      const preference = serverPreference ?? "system";
      if (VALID_THEMES.has(preference)) {
        skipNextSync.current = true;
        setTheme(preference);
      }
    }

    ready.current = true;
  }, [serverPreference, setTheme]);

  useEffect(() => {
    if (USE_MOCK_FALLBACK || !ready.current) return;

    if (skipNextSync.current) {
      skipNextSync.current = false;
      return;
    }

    if (!theme || !VALID_THEMES.has(theme as ThemePreference)) return;
    if (serverPreference && theme === serverPreference) return;

    const timer = window.setTimeout(() => {
      void updateUserPreferences(orgSlug, {
        theme_preference: theme as ThemePreference,
      });
    }, 300);

    return () => window.clearTimeout(timer);
  }, [theme, orgSlug, serverPreference]);

  return null;
}
