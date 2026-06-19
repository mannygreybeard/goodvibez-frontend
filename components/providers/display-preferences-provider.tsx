"use client";

import { createContext, useContext, useEffect, useState } from "react";

const COLORED_ICONS_STORAGE_KEY = "goodvibez-colored-icons";
const NAV_SIZE_STORAGE_KEY = "goodvibez-nav-size";

export type NavSize = "small" | "medium" | "large";

const VALID_NAV_SIZES = new Set<NavSize>(["small", "medium", "large"]);

export const navSizeClasses: Record<
  NavSize,
  { nav: string; link: string; icon: string; brand: { link: string; mark: string; icon: string } }
> = {
  small: {
    nav: "gap-1.5",
    link: "gap-2 px-3 py-1.5 text-sm",
    icon: "h-4 w-4",
    brand: {
      link: "gap-2 text-sm",
      mark: "h-7 w-7 rounded-md",
      icon: "h-4 w-4",
    },
  },
  medium: {
    nav: "gap-3",
    link: "gap-2.5 px-4 py-2 text-base",
    icon: "h-5 w-5",
    brand: {
      link: "gap-2.5 text-base",
      mark: "h-8 w-8 rounded-lg",
      icon: "h-5 w-5",
    },
  },
  large: {
    nav: "gap-4",
    link: "gap-3 px-5 py-2.5 text-lg",
    icon: "h-6 w-6",
    brand: {
      link: "gap-3 text-lg",
      mark: "h-10 w-10 rounded-lg",
      icon: "h-6 w-6",
    },
  },
};

export const headerActionClasses = {
  button: "h-10 w-10 [&_svg]:!size-5",
  icon: "h-5 w-5",
  avatar: "h-9 w-9 text-sm",
};

interface DisplayPreferencesContextValue {
  coloredIcons: boolean;
  setColoredIcons: (value: boolean) => void;
  navSize: NavSize;
  setNavSize: (value: NavSize) => void;
}

const DisplayPreferencesContext = createContext<
  DisplayPreferencesContextValue | undefined
>(undefined);

function readNavSize(): NavSize {
  const stored = localStorage.getItem(NAV_SIZE_STORAGE_KEY);
  return stored && VALID_NAV_SIZES.has(stored as NavSize)
    ? (stored as NavSize)
    : "medium";
}

export function DisplayPreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [coloredIcons, setColoredIconsState] = useState(false);
  const [navSize, setNavSizeState] = useState<NavSize>("medium");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setColoredIconsState(localStorage.getItem(COLORED_ICONS_STORAGE_KEY) === "true");
    setNavSizeState(readNavSize());
    setMounted(true);
  }, []);

  const setColoredIcons = (value: boolean) => {
    setColoredIconsState(value);
    localStorage.setItem(COLORED_ICONS_STORAGE_KEY, String(value));
  };

  const setNavSize = (value: NavSize) => {
    setNavSizeState(value);
    localStorage.setItem(NAV_SIZE_STORAGE_KEY, value);
  };

  return (
    <DisplayPreferencesContext.Provider
      value={{
        coloredIcons: mounted && coloredIcons,
        setColoredIcons,
        navSize: mounted ? navSize : "medium",
        setNavSize,
      }}
    >
      {children}
    </DisplayPreferencesContext.Provider>
  );
}

export function useDisplayPreferences() {
  const context = useContext(DisplayPreferencesContext);
  if (!context) {
    throw new Error(
      "useDisplayPreferences must be used within DisplayPreferencesProvider",
    );
  }
  return context;
}
