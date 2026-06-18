import { headers } from "next/headers";

const LOCAL_DEV_SLUG = process.env.NEXT_PUBLIC_ORG_SLUG ?? "acme";
const PLATFORM_ADMIN_HOST = "admin";

export interface OrgContext {
  slug: string;
  isPlatformAdmin: boolean;
  displayName: string;
}

export function getOrgSlugFromHost(host: string): OrgContext {
  const hostname = host.split(":")[0].toLowerCase();

  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return {
      slug: LOCAL_DEV_SLUG,
      isPlatformAdmin: false,
      displayName: formatOrgName(LOCAL_DEV_SLUG),
    };
  }

  const parts = hostname.split(".");

  if (parts[0] === PLATFORM_ADMIN_HOST) {
    return {
      slug: PLATFORM_ADMIN_HOST,
      isPlatformAdmin: true,
      displayName: "Platform Admin",
    };
  }

  const slug = parts[0];
  return {
    slug,
    isPlatformAdmin: false,
    displayName: formatOrgName(slug),
  };
}

export async function getOrgContext(): Promise<OrgContext> {
  const headersList = await headers();
  const host = headersList.get("host") ?? "localhost:3000";
  return getOrgSlugFromHost(host);
}

function formatOrgName(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
