"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { getProfilePath } from "@kawaii/core/user/handle";

interface UserProfileLinkProps {
  handle?: string | null;
  name?: string | null;
  className?: string;
  fallback?: string;
  preferHandle?: boolean;
  stopPropagation?: boolean;
  children?: React.ReactNode;
}

export function UserProfileLink({
  handle,
  name,
  className,
  fallback = "Anonymous",
  preferHandle = false,
  stopPropagation = false,
  children,
}: UserProfileLinkProps) {
  const label =
    children ??
    (preferHandle && handle ? `@${handle}` : name ?? fallback);

  if (!handle) {
    return <span className={className}>{label}</span>;
  }

  return (
    <Link
      href={getProfilePath(handle)}
      className={cn("hover:text-foreground hover:underline", className)}
      onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
    >
      {label}
    </Link>
  );
}
