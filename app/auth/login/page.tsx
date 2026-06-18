import { Sparkles } from "lucide-react";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAuthConfig } from "@/lib/auth.server";
import { getOrgContext } from "@/lib/org-context";

export default async function LoginPage() {
  const org = await getOrgContext();
  const config = await getAuthConfig(org.slug, org.isPlatformAdmin);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-vibe-green/5 via-background to-vibe-blue/5 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-vibe-green to-vibe-blue">
            <Sparkles className="h-7 w-7 text-white" />
          </div>
          <CardTitle className="text-2xl">
            Sign in to <span className="text-vibe-green">GoodVibez</span>
          </CardTitle>
          <CardDescription>
            {org.isPlatformAdmin
              ? "Platform administration"
              : `${org.displayName} · Citizen developer platform`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
            <LoginForm
              orgSlug={org.slug}
              isPlatformAdmin={org.isPlatformAdmin}
              ssoProviders={config.sso_providers}
            />
          </Suspense>
          <p className="pt-4 text-center text-xs text-muted-foreground">
            By signing in, you agree to your organization&apos;s policies.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
