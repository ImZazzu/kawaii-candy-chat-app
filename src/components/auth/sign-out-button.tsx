"use client";

import { signOut } from "next-auth/react";
import { Button, type ButtonProps } from "@/components/ui/button";

interface SignOutButtonProps {
  className?: string;
  size?: ButtonProps["size"];
}

export function SignOutButton({ className, size = "default" }: SignOutButtonProps) {
  return (
    <Button
      variant="outline"
      size={size}
      className={className}
      onClick={() => signOut({ callbackUrl: "/login" })}
    >
      Sign out
    </Button>
  );
}
