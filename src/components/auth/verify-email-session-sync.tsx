"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";

export function VerifyEmailSessionSync() {
  const { update } = useSession();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("verified") === "1") {
      void update({ isEmailVerified: true });
    }
  }, [searchParams, update]);

  return null;
}
