"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Building2 } from "lucide-react";
import { getAccessibleOrganizations } from "@/lib/api-client.client";
import { cn } from "@/lib/utils";

interface OrgSwitcherProps {
  currentSlug: string;
  currentName: string;
}

function orgDashboardUrl(slug: string): string {
  if (typeof window === "undefined") {
    return `/dashboard`;
  }

  const { protocol, host } = window.location;
  const [hostname, port] = host.split(":");
  const parts = hostname.split(".");

  if (parts.length >= 2 && parts[0] !== "localhost" && parts[0] !== "127") {
    parts[0] = slug;
    const nextHost = port ? `${parts.join(".")}:${port}` : parts.join(".");
    return `${protocol}//${nextHost}/dashboard`;
  }

  return `${protocol}//${host}/dashboard`;
}

export function OrgSwitcher({ currentSlug, currentName }: OrgSwitcherProps) {
  const [open, setOpen] = useState(false);
  const { data: orgs, isPending } = useQuery({
    queryKey: ["accessible-organizations", currentSlug],
    queryFn: () => getAccessibleOrganizations(currentSlug),
  });

  if (isPending || !orgs || orgs.length <= 1) {
    return null;
  }

  const currentOrg = orgs.find((org) => org.slug === currentSlug);
  const displayName = currentOrg?.name ?? currentName;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <Building2 className="h-4 w-4 text-vibe-blue" />
        <span>{displayName}</span>
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full z-50 mt-1 w-56 rounded-lg border bg-popover p-1 shadow-lg">
            {orgs.map((org) => (
              <a
                key={org.slug}
                href={orgDashboardUrl(org.slug)}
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
