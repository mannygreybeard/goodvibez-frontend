export const ACCESS_TOKEN_COOKIE = "gv_access_token";
export const PLATFORM_TOKEN_COOKIE = "gv_platform_token";

export function getClientAccessToken(): string | undefined {
  if (typeof document === "undefined") {
    return undefined;
  }
  return readCookie(ACCESS_TOKEN_COOKIE);
}

export function getClientPlatformToken(): string | undefined {
  if (typeof document === "undefined") {
    return undefined;
  }
  return readCookie(PLATFORM_TOKEN_COOKIE);
}

export function clearAuthCookie(name: string) {
  if (typeof document === "undefined") {
    return;
  }
  document.cookie = `${name}=; path=/; max-age=0; samesite=lax`;
}

function readCookie(name: string): string | undefined {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}
