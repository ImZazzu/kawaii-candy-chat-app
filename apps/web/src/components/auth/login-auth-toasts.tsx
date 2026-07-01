"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "@/lib/toast";

export function LoginAuthToasts() {
  const searchParams = useSearchParams();
  const firedRegistered = useRef(false);
  const firedReset = useRef(false);

  useEffect(() => {
    if (searchParams.get("registered") === "1" && !firedRegistered.current) {
      firedRegistered.current = true;
      toast.success("Account created — sign in to continue");
    }
    if (searchParams.get("reset") === "1" && !firedReset.current) {
      firedReset.current = true;
      toast.success("Password reset — sign in with your new password");
    }
  }, [searchParams]);

  return null;
}
