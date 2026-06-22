"use client";

import { useEffect, useState } from "react";
import { fetchAvatarBlob } from "@/lib/api-client.client";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  orgSlug: string;
  name: string;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
  editable?: boolean;
  onClick?: () => void;
}

const sizeClasses = {
  sm: "h-8 w-8 text-sm",
  md: "h-12 w-12 text-lg",
  lg: "h-16 w-16 text-xl",
};

export function UserAvatar({
  orgSlug,
  name,
  avatarUrl,
  size = "sm",
  className,
  editable = false,
  onClick,
}: UserAvatarProps) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    async function loadAvatar() {
      if (!avatarUrl) {
        setSrc(null);
        return;
      }
      if (avatarUrl.startsWith("http://") || avatarUrl.startsWith("https://")) {
        setSrc(avatarUrl);
        return;
      }
      const blobUrl = await fetchAvatarBlob(orgSlug, avatarUrl);
      if (cancelled) {
        if (blobUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(blobUrl);
        }
        return;
      }
      objectUrl = blobUrl;
      setSrc(blobUrl);
    }

    void loadAvatar();

    return () => {
      cancelled = true;
      if (objectUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [avatarUrl, orgSlug]);

  const content = src ? (
    // Blob URLs from authenticated avatar fetch; next/image does not support blob: src.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      className={cn(
        sizeClasses[size],
        "rounded-full object-cover ring-2 ring-vibe-green/20",
        className,
      )}
    />
  ) : (
    <div
      className={cn(
        sizeClasses[size],
        "flex items-center justify-center rounded-full bg-muted font-medium ring-2 ring-vibe-green/20",
        className,
      )}
    >
      {name.charAt(0)}
    </div>
  );

  if (editable && onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="group relative rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-label="Change avatar"
      >
        {content}
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
          Edit
        </span>
      </button>
    );
  }

  return content;
}
