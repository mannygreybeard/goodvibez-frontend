"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Camera, KeyRound, Loader2, Trash2, User as UserIcon } from "lucide-react";
import type { User } from "@/lib/mock-data";
import { updateProfile, uploadAvatar, deleteAvatar } from "@/lib/api-client.client";
import { ApiKeysManager } from "@/components/settings/api-keys-manager";
import { UserAvatar } from "@/components/user/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface UserProfileMenuProps {
  orgSlug: string;
  avatarClassName?: string;
  user: Pick<
    User,
    | "name"
    | "email"
    | "role"
    | "avatar_url"
    | "first_name"
    | "last_name"
    | "profile_editable"
    | "oauth_provider"
  >;
}

function formatRole(role: User["role"]): string {
  switch (role) {
    case "admin":
      return "Admin";
    case "super_admin":
      return "Super Admin";
    default:
      return "Member";
  }
}

function formatProvider(provider: string): string {
  switch (provider) {
    case "github":
      return "GitHub";
    case "google":
      return "Google";
    case "okta":
      return "Okta";
    default:
      return provider;
  }
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <dt className="text-sm text-muted-foreground shrink-0">{label}</dt>
      <dd className="text-sm font-medium text-right break-all">{value}</dd>
    </div>
  );
}

export function UserProfileMenu({
  orgSlug,
  avatarClassName,
  user: initialUser,
}: UserProfileMenuProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(initialUser);
  const [firstName, setFirstName] = useState(initialUser.first_name ?? "");
  const [lastName, setLastName] = useState(initialUser.last_name ?? "");
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  const editable = user.profile_editable ?? false;

  const profileMutation = useMutation({
    mutationFn: () =>
      updateProfile(orgSlug, {
        first_name: firstName.trim() || null,
        last_name: lastName.trim() || null,
      }),
    onSuccess: (updated) => {
      setUser((prev) => ({ ...prev, ...updated }));
      setProfileError(null);
      setProfileSaved(true);
      router.refresh();
      setTimeout(() => setProfileSaved(false), 2000);
    },
    onError: (err: Error) => {
      setProfileError(err.message);
      setProfileSaved(false);
    },
  });

  const avatarUploadMutation = useMutation({
    mutationFn: (file: File) => uploadAvatar(orgSlug, file),
    onSuccess: (updated) => {
      setUser((prev) => ({ ...prev, ...updated }));
      setProfileError(null);
      router.refresh();
    },
    onError: (err: Error) => setProfileError(err.message),
  });

  const avatarDeleteMutation = useMutation({
    mutationFn: () => deleteAvatar(orgSlug),
    onSuccess: (updated) => {
      setUser((prev) => ({ ...prev, ...updated, avatar_url: undefined }));
      setProfileError(null);
      router.refresh();
    },
    onError: (err: Error) => setProfileError(err.message),
  });

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setUser(initialUser);
      setFirstName(initialUser.first_name ?? "");
      setLastName(initialUser.last_name ?? "");
      setProfileError(null);
      setProfileSaved(false);
    }
  };

  const handleAvatarSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      avatarUploadMutation.mutate(file);
    }
    event.target.value = "";
  };

  const avatarBusy = avatarUploadMutation.isPending || avatarDeleteMutation.isPending;

  useEffect(() => {
    setUser(initialUser);
    setFirstName(initialUser.first_name ?? "");
    setLastName(initialUser.last_name ?? "");
  }, [initialUser]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-full outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-label="Open profile"
      >
        <UserAvatar
          orgSlug={orgSlug}
          name={user.name}
          avatarUrl={user.avatar_url}
          size="sm"
          className={avatarClassName}
        />
        <span className="hidden text-sm font-medium lg:inline">{user.name}</span>
      </button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start gap-4">
              <div className="relative shrink-0">
                <UserAvatar
                  orgSlug={orgSlug}
                  name={user.name}
                  avatarUrl={user.avatar_url}
                  size="md"
                  editable={editable && !avatarBusy}
                  onClick={editable ? () => fileInputRef.current?.click() : undefined}
                />
                {editable && (
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleAvatarSelect}
                  />
                )}
                {avatarBusy && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
                    <Loader2 className="h-5 w-5 animate-spin text-white" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1 text-left">
                <DialogTitle className="truncate">{user.name}</DialogTitle>
                <DialogDescription className="sr-only">
                  Profile for {user.name}
                </DialogDescription>
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <Badge variant={user.role === "admin" ? "info" : "secondary"}>
                    {formatRole(user.role)}
                  </Badge>
                  {!editable && user.oauth_provider && (
                    <span className="text-xs">
                      Managed by {formatProvider(user.oauth_provider)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </DialogHeader>

          <section>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <UserIcon className="h-4 w-4 text-muted-foreground" />
              Account
            </h3>

            {editable ? (
              <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="profile-first-name">First name</Label>
                    <Input
                      id="profile-first-name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="profile-last-name">Last name</Label>
                    <Input
                      id="profile-last-name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Last name"
                    />
                  </div>
                </div>
                <dl className="divide-y border-t pt-2">
                  {user.email && <DetailRow label="Email" value={user.email} />}
                  <DetailRow label="Role" value={formatRole(user.role)} />
                </dl>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="vibe"
                    size="sm"
                    onClick={() => profileMutation.mutate()}
                    disabled={profileMutation.isPending || (!firstName.trim() && !lastName.trim())}
                  >
                    {profileMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving
                      </>
                    ) : profileSaved ? (
                      "Saved"
                    ) : (
                      "Save profile"
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={avatarBusy}
                  >
                    <Camera className="h-4 w-4" />
                    Upload avatar
                  </Button>
                  {user.avatar_url && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => avatarDeleteMutation.mutate()}
                      disabled={avatarBusy}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                      Remove avatar
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <dl className="rounded-lg border bg-muted/30 px-4 divide-y">
                {user.email && <DetailRow label="Email" value={user.email} />}
                {user.first_name && <DetailRow label="First name" value={user.first_name} />}
                {user.last_name && <DetailRow label="Last name" value={user.last_name} />}
                {!user.first_name && !user.last_name && user.name && (
                  <DetailRow label="Display name" value={user.name} />
                )}
                <DetailRow label="Role" value={formatRole(user.role)} />
              </dl>
            )}

            {profileError && (
              <p className="mt-2 text-sm text-destructive">{profileError}</p>
            )}
          </section>

          <Separator />

          <section>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <KeyRound className="h-4 w-4 text-muted-foreground" />
              API Keys
            </h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Create keys to authenticate MCP agents and CI pipelines on your behalf.
            </p>
            <ApiKeysManager orgSlug={orgSlug} scope="user" compact />
          </section>

          <div className="flex justify-end pt-2">
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
