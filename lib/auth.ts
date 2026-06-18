const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type AuthProvider = "github" | "okta" | "google";

export interface SSOProvider {
  id: string;
  name: string;
}

export interface AuthConfig {
  password_enabled: boolean;
  sso_providers: SSOProvider[];
}

export function getLoginUrl(provider: AuthProvider, orgSlug: string): string {
  return `${API_URL}/auth/login/${provider}?org_slug=${encodeURIComponent(orgSlug)}`;
}
