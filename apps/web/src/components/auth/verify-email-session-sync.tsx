"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { toast } from "@/lib/toast";

export function VerifyEmailSessionSync() {
  const { update } = useSession();
  const searchParams = useSearchParams();
  const firedVerified = useRef(false);

  useEffect(() => {
    if (searchParams.get("verified") === "1" && !firedVerified.current) {
      firedVerified.current = true;
      toast.success("Email verified — you're all set");
      void update({ isEmailVerified: true });
    }
  }, [searchParams, update]);

  return null;
}
