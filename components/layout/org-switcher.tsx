"use client";

import { useState } from "react";
import { ChevronDown, Building2 } from "lucide-react";
import { MOCK_ORGS } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface OrgSwitcherProps {
  currentSlug: string;
  currentName: string;
}

export function OrgSwitcher({ currentSlug, currentName }: OrgSwitcherProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
      >
        <Building2 className="h-4 w-4 text-vibe-blue" />
        <span>{currentName}</span>
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full z-50 mt-1 w-56 rounded-lg border bg-popover p-1 shadow-lg">
            {MOCK_ORGS.map((org) => (
              <a
                key={org.slug}
                href={`https://${org.slug}.goodvibez.app/dashboard`}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted transition-colors",
                  org.slug === currentSlug && "bg-vibe-green/10 text-vibe-green font-medium",
                )}
                onClick={() => setOpen(false)}
              >
                <Building2 className="h-4 w-4" />
                {org.name}
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
