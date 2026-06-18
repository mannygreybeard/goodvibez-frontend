import {
  ACCESS_TOKEN_COOKIE,
  PLATFORM_TOKEN_COOKIE,
  getClientAccessToken,
  getClientPlatformToken,
} from "./auth-cookies";

export type ApiAuthScope = "org" | "platform";

export function getClientApiHeaders(
  orgSlug: string,
  scope: ApiAuthScope = "org",
): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Org-Slug": orgSlug,
  };

  const token =
    scope === "platform" ? getClientPlatformToken() : getClientAccessToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

export { ACCESS_TOKEN_COOKIE, PLATFORM_TOKEN_COOKIE };
