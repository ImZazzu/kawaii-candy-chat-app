"use client";

import Link from "next/link";
import { PRIVACY_PATH, TERMS_PATH } from "@kawaii/core/marketing/legal";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface RegisterTermsConsentProps {
  id?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

const linkClassName = "text-violet-400 underline-offset-4 hover:text-violet-300 hover:underline";

export function RegisterTermsConsent({
  id = "register-terms-consent",
  checked,
  onCheckedChange,
}: RegisterTermsConsentProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/30 px-3 py-3">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        className="mt-0.5"
      />
      <Label htmlFor={id} className="cursor-pointer text-xs leading-relaxed text-muted-foreground">
        I agree to the{" "}
        <Link
          href={TERMS_PATH}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClassName}
        >
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link
          href={PRIVACY_PATH}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClassName}
        >
          Privacy Policy
        </Link>
        .
      </Label>
    </div>
  );
}
