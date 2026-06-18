"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Github, Loader2, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ACCESS_TOKEN_COOKIE,
  PLATFORM_TOKEN_COOKIE,
} from "@/lib/auth-cookies";
import { getLoginUrl, type AuthProvider, type SSOProvider } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface LoginFormProps {
  orgSlug: string;
  isPlatformAdmin: boolean;
  ssoProviders: SSOProvider[];
}

function ProviderIcon({ providerId }: { providerId: string }) {
  if (providerId === "github") return <Github className="h-5 w-5" />;
  if (providerId === "okta") return <Shield className="h-5 w-5" />;
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="currentColor"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="currentColor"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="currentColor"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function setAuthCookie(name: string, token: string) {
  const maxAge = 60 * 60 * 24 * 7;
  document.cookie = `${name}=${encodeURIComponent(token)}; path=/; max-age=${maxAge}; samesite=lax`;
}

export function LoginForm({ orgSlug, isPlatformAdmin, ssoProviders }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const nextPath = searchParams.get("next");
  const defaultRedirect = isPlatformAdmin ? "/platform-admin" : "/dashboard";
  const redirectTo = nextPath && nextPath.startsWith("/") ? nextPath : defaultRedirect;

  const handlePasswordLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = isPlatformAdmin ? "/auth/platform/login" : "/auth/login";
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (!isPlatformAdmin) {
        headers["X-Org-Slug"] = orgSlug;
      }

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers,
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Sign in failed. Check your credentials and try again.");
        return;
      }

      const cookieName = isPlatformAdmin ? PLATFORM_TOKEN_COOKIE : ACCESS_TOKEN_COOKIE;
      setAuthCookie(cookieName, data.access_token);
      router.replace(redirectTo);
      router.refresh();
    } catch {
      setError("Unable to reach the API. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handlePasswordLogin} className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" variant="vibe" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Sign in
        </Button>
      </form>

      {ssoProviders.length > 0 && (
        <>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">or continue with</span>
            </div>
          </div>
          <div className="space-y-2">
            {ssoProviders.map((provider) => (
              <Button
                key={provider.id}
                variant="outline"
                className="w-full justify-start gap-3 h-11"
                asChild
              >
                <a href={getLoginUrl(provider.id as AuthProvider, orgSlug)}>
                  <ProviderIcon providerId={provider.id} />
                  Continue with {provider.name}
                </a>
              </Button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
