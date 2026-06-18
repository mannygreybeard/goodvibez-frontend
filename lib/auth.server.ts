import "server-only";

import type { AuthConfig } from "./auth";

export interface AuthSession {
  user: {
    id: string;
    email: string;
    name: string;
    avatar_url?: string;
    role: string;
  };
  access_token: string;
  expires_at: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function getAuthConfig(
  orgSlug: string,
  isPlatformAdmin: boolean,
): Promise<AuthConfig> {
  const path = isPlatformAdmin ? "/auth/platform/config" : "/auth/config";
  const headers: Record<string, string> = {};
  if (!isPlatformAdmin) {
    headers["X-Org-Slug"] = orgSlug;
  }

  try {
    const res = await fetch(`${API_URL}${path}`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) {
      return { password_enabled: true, sso_providers: [] };
    }
    return res.json();
  } catch {
    return { password_enabled: true, sso_providers: [] };
  }
}

export async function getSession(orgSlug: string): Promise<AuthSession | null> {
  try {
    const { getServerApiHeaders } = await import("./api-headers.server");
    const res = await fetch(`${API_URL}/api/users/me`, {
      headers: await getServerApiHeaders(orgSlug),
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) return null;
    const user = await res.json();
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      access_token: "",
      expires_at: "",
    };
  } catch {
    return null;
  }
}
