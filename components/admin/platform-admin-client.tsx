"use client";

import { useState } from "react";
import { Plus, Building2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getOrganizations, createOrganization } from "@/lib/api-client.client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function PlatformAdminClient() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");

  const { data: orgs = [] } = useQuery({
    queryKey: ["organizations"],
    queryFn: getOrganizations,
  });

  const createMutation = useMutation({
    mutationFn: () => createOrganization({ slug, name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organizations"] });
      setSlug("");
      setName("");
      setDialogOpen(false);
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {orgs.length} organization{orgs.length !== 1 ? "s" : ""} on the platform
        </p>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="vibe">
              <Plus className="h-4 w-4" />
              Create Organization
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Organization</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="org-name">Organization Name</Label>
                <Input
                  id="org-name"
                  placeholder="Acme Corp"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="org-slug">Slug</Label>
                <Input
                  id="org-slug"
                  placeholder="acme"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                />
                <p className="text-xs text-muted-foreground">
                  Will be available at {slug || "slug"}.goodvibez.app
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="vibe"
                onClick={() => createMutation.mutate()}
                disabled={!slug || !name}
              >
                Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {orgs.map((org) => (
          <Card key={org.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-vibe-blue/10">
                  <Building2 className="h-5 w-5 text-vibe-blue" />
                </div>
                <div>
                  <CardTitle className="text-base">{org.name}</CardTitle>
                  <p className="text-sm text-muted-foreground font-mono">{org.slug}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 text-sm">
                <Badge variant="secondary">{org.user_count} users</Badge>
                <Badge variant="info">{org.project_count} projects</Badge>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Created {new Date(org.created_at).toLocaleDateString()}
              </p>
              {org.domain && (
                <a
                  href={`https://${org.domain}/dashboard`}
                  className="mt-2 inline-block text-xs text-vibe-blue hover:underline"
                >
                  {org.domain}
                </a>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
