"use client";

import { useState } from "react";
import { Plus, KeyRound, UserX } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createOrgUser,
  getOrgUsers,
  updateOrgUser,
} from "@/lib/api-client.client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface UsersManagerProps {
  orgSlug: string;
}

const ROLES = ["admin", "approver", "regular_user", "viewer"] as const;

export function UsersManager({ orgSlug }: UsersManagerProps) {
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<string>("regular_user");
  const [resetPassword, setResetPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { data: users = [] } = useQuery({
    queryKey: ["org-users", orgSlug],
    queryFn: () => getOrgUsers(orgSlug),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createOrgUser(orgSlug, {
        email,
        first_name: firstName,
        last_name: lastName,
        password,
        role,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org-users", orgSlug] });
      setCreateOpen(false);
      setEmail("");
      setFirstName("");
      setLastName("");
      setPassword("");
      setRole("regular_user");
      setError(null);
    },
    onError: (err: Error) => setError(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: (payload: { userId: string; password?: string; is_active?: boolean }) =>
      updateOrgUser(orgSlug, payload.userId, {
        password: payload.password,
        is_active: payload.is_active,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org-users", orgSlug] });
      setResetUserId(null);
      setResetPassword("");
      setError(null);
    },
    onError: (err: Error) => setError(err.message),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {users.length} user{users.length !== 1 ? "s" : ""} in this organization
        </p>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button variant="vibe" size="sm">
              <Plus className="h-4 w-4" />
              Add user
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create user</DialogTitle>
              <DialogDescription>
                Set an initial password (minimum 12 characters). The user can sign in with email and password.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="user-email">Email</Label>
                <Input
                  id="user-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="user-first-name">First name</Label>
                  <Input
                    id="user-first-name"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="user-last-name">Last name</Label>
                  <Input
                    id="user-last-name"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-role">Role</Label>
                <select
                  id="user-role"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-password">Password</Label>
                <Input
                  id="user-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
            <DialogFooter>
              <Button
                variant="vibe"
                onClick={() => createMutation.mutate()}
                disabled={
                  !email.trim() ||
                  !firstName.trim() ||
                  !lastName.trim() ||
                  !password ||
                  createMutation.isPending
                }
              >
                Create user
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="divide-y rounded-lg border">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex flex-wrap items-center justify-between gap-3 p-4"
          >
            <div>
              <p className="font-medium">{user.display_name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{user.role}</Badge>
              {!user.is_active && <Badge variant="destructive">Inactive</Badge>}
              <Dialog
                open={resetUserId === user.id}
                onOpenChange={(open) => {
                  setResetUserId(open ? user.id : null);
                  setResetPassword("");
                  setError(null);
                }}
              >
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <KeyRound className="h-4 w-4" />
                    Reset password
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Reset password</DialogTitle>
                    <DialogDescription>
                      Set a new password for {user.email}.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2">
                    <Label htmlFor="reset-password">New password</Label>
                    <Input
                      id="reset-password"
                      type="password"
                      value={resetPassword}
                      onChange={(e) => setResetPassword(e.target.value)}
                    />
                    {error && <p className="text-sm text-destructive">{error}</p>}
                  </div>
                  <DialogFooter>
                    <Button
                      variant="vibe"
                      disabled={!resetPassword || updateMutation.isPending}
                      onClick={() =>
                        updateMutation.mutate({
                          userId: user.id,
                          password: resetPassword,
                        })
                      }
                    >
                      Save password
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              {user.is_active && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    updateMutation.mutate({ userId: user.id, is_active: false })
                  }
                >
                  <UserX className="h-4 w-4" />
                  Deactivate
                </Button>
              )}
            </div>
          </div>
        ))}
        {users.length === 0 && (
          <p className="p-4 text-sm text-muted-foreground">No users yet.</p>
        )}
      </div>
    </div>
  );
}
