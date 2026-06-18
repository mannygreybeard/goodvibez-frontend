"use client";

import { useState } from "react";
import { Plus, Copy, Trash2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getApiKeys, createApiKey, revokeApiKey } from "@/lib/api-client.client";
import { copyToClipboard } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

interface ApiKeysManagerProps {
  orgSlug: string;
}

export function ApiKeysManager({ orgSlug }: ApiKeysManagerProps) {
  const queryClient = useQueryClient();
  const [newKeyName, setNewKeyName] = useState("");
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: keys = [] } = useQuery({
    queryKey: ["api-keys", orgSlug],
    queryFn: () => getApiKeys(orgSlug),
  });

  const createMutation = useMutation({
    mutationFn: (name: string) => createApiKey(orgSlug, name),
    onSuccess: (key) => {
      queryClient.invalidateQueries({ queryKey: ["api-keys", orgSlug] });
      setCreatedKey(key.raw_key ?? null);
      setCopied(false);
      setNewKeyName("");
    },
  });

  const revokeMutation = useMutation({
    mutationFn: (keyId: string) => revokeApiKey(orgSlug, keyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api-keys", orgSlug] });
    },
  });

  const handleCreate = () => {
    if (newKeyName.trim()) {
      createMutation.mutate(newKeyName.trim());
    }
  };

  const handleCopy = async () => {
    if (!createdKey) {
      return;
    }
    const ok = await copyToClipboard(createdKey);
    if (ok) {
      setCopied(true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          API keys authenticate MCP agents and CI pipelines.
        </p>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="vibe" size="sm">
              <Plus className="h-4 w-4" />
              Create Key
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create API Key</DialogTitle>
              <DialogDescription>
                Give your key a descriptive name. The full key is shown only once.
              </DialogDescription>
            </DialogHeader>
            {!createdKey ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="key-name">Key Name</Label>
                  <Input
                    id="key-name"
                    placeholder="e.g. Cursor Agent"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                  />
                </div>
                <DialogFooter>
                  <Button variant="vibe" onClick={handleCreate} disabled={!newKeyName.trim()}>
                    Create
                  </Button>
                </DialogFooter>
              </>
            ) : (
              <>
                <div className="rounded-lg border bg-muted/50 p-4 font-mono text-sm break-all">
                  {createdKey}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={handleCopy}>
                    <Copy className="h-4 w-4" />
                    {copied ? "Copied" : "Copy"}
                  </Button>
                  <Button
                    variant="vibe"
                    onClick={() => {
                      setCreatedKey(null);
                      setCopied(false);
                      setDialogOpen(false);
                    }}
                  >
                    Done
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-2">
        {keys.map((key) => (
          <Card key={key.id}>
            <CardContent className="flex items-center justify-between py-4">
              <div>
                <p className="font-medium">{key.name}</p>
                <p className="text-sm text-muted-foreground font-mono">{key.prefix}••••••••</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Created {new Date(key.created_at).toLocaleDateString()}
                  {key.last_used_at && ` · Last used ${new Date(key.last_used_at).toLocaleDateString()}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="success">Active</Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => revokeMutation.mutate(key.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
