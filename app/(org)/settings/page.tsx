import { Github, KeyRound, Users } from "lucide-react";
import { getOrgContext } from "@/lib/org-context";
import { getCurrentUser } from "@/lib/api-client";
import { ApiKeysManager } from "@/components/settings/api-keys-manager";
import { GithubOrgSettings } from "@/components/settings/github-org-settings";
import { UsersManager } from "@/components/settings/users-manager";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function SettingsPage() {
  const org = await getOrgContext();
  const user = await getCurrentUser(org.slug);
  const isAdmin = user.role === "admin";

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-vibe-blue/10">
          <KeyRound className="h-5 w-5 text-vibe-blue" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            API keys, GitHub integration, and organization user accounts
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">API Keys</CardTitle>
          <CardDescription>
            Keys are scoped to your organization and user account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ApiKeysManager orgSlug={org.slug} />
        </CardContent>
      </Card>

      {isAdmin && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Github className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-base">GitHub Organization</CardTitle>
            </div>
            <CardDescription>
              Where new project repositories are created when agents submit code.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <GithubOrgSettings orgSlug={org.slug} />
          </CardContent>
        </Card>
      )}

      {isAdmin && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-base">Users</CardTitle>
            </div>
            <CardDescription>
              Create org users and manage passwords for email sign-in.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <UsersManager orgSlug={org.slug} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
