"use client";

import { useState } from "react";
import { Plus, Copy, Trash2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getApiKeys,
  createApiKey,
  revokeApiKey,
  getMyApiKeys,
  createMyApiKey,
  revokeMyApiKey,
} from "@/lib/api-client.client";
import { copyToClipboard } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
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
  scope?: "user" | "admin";
  compact?: boolean;
}

export function ApiKeysManager({ orgSlug, scope = "user", compact = false }: ApiKeysManagerProps) {
  const queryClient = useQueryClient();
  const queryKey = scope === "admin" ? ["api-keys", orgSlug] : ["my-api-keys", orgSlug];
  const [newKeyName, setNewKeyName] = useState("");
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const listKeys = scope === "admin" ? getApiKeys : getMyApiKeys;
  const createKey = scope === "admin" ? createApiKey : createMyApiKey;
  const revokeKey = scope === "admin" ? revokeApiKey : revokeMyApiKey;

  const { data: keys = [] } = useQuery({
    queryKey,
    queryFn: () => listKeys(orgSlug),
  });

  const createMutation = useMutation({
    mutationFn: (name: string) => createKey(orgSlug, name),
    onSuccess: (key) => {
      queryClient.invalidateQueries({ queryKey });
      setCreatedKey(key.raw_key ?? null);
      setCopied(false);
      setNewKeyName("");
    },
  });

  const revokeMutation = useMutation({
    mutationFn: (keyId: string) => revokeKey(orgSlug, keyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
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

  const handleDialogChange = (nextOpen: boolean) => {
    setDialogOpen(nextOpen);
    if (!nextOpen) {
      setCreatedKey(null);
      setCopied(false);
      setNewKeyName("");
    }
  };

  return (
    <div className="space-y-4">
      <div className={`flex items-center ${compact ? "justify-end" : "justify-between"}`}>
        {!compact && (
          <p className="text-sm text-muted-foreground">
            API keys authenticate MCP agents and CI pipelines.
          </p>
        )}
        <Dialog open={dialogOpen} onOpenChange={handleDialogChange}>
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
        {keys.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4 border rounded-lg border-dashed">
            No API keys yet
          </p>
        )}
        {keys.map((key) => (
          <Card key={key.id} className={compact ? "shadow-none" : undefined}>
            <CardContent className={`flex items-center justify-between ${compact ? "py-3 px-4" : "py-4"}`}>
              <div className="min-w-0">
                <p className="font-medium truncate">{key.name}</p>
                <p className="text-sm text-muted-foreground font-mono">{key.prefix}••••••••</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Created {new Date(key.created_at).toLocaleDateString()}
                  {key.last_used_at && ` · Last used ${new Date(key.last_used_at).toLocaleDateString()}`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-3">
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
