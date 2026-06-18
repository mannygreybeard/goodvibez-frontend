import "server-only";

import { cookies } from "next/headers";
import {
  ACCESS_TOKEN_COOKIE,
  PLATFORM_TOKEN_COOKIE,
  type ApiAuthScope,
} from "./api-headers.client";

export type { ApiAuthScope };

export async function getServerApiHeaders(
  orgSlug: string,
  scope: ApiAuthScope = "org",
): Promise<HeadersInit> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Org-Slug": orgSlug,
  };

  const jar = await cookies();
  const cookieName = scope === "platform" ? PLATFORM_TOKEN_COOKIE : ACCESS_TOKEN_COOKIE;
  const token = jar.get(cookieName)?.value;

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}
