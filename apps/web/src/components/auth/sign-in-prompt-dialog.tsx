"use client";

import Link from "next/link";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface SignInPromptDialogProps {
  open: boolean;
  onClose: () => void;
  characterName?: string;
  returnUrl?: string;
}

function authHref(path: "/login" | "/register", returnUrl?: string): string {
  if (!returnUrl) return path;
  return `${path}?callbackUrl=${encodeURIComponent(returnUrl)}`;
}

export function SignInPromptDialog({
  open,
  onClose,
  characterName,
  returnUrl,
}: SignInPromptDialogProps) {
  const description = characterName
    ? `Sign in or create a free account to start chatting with ${characterName}.`
    : "Sign in or create a free account to start chatting with characters.";

  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onClose()}>
      <AlertDialogContent className="gap-0 overflow-hidden p-0 sm:max-w-md">
        <AlertDialogHeader className="place-items-start gap-2 px-5 pb-4 pt-5 text-left">
          <AlertDialogTitle>Sign in to start chatting</AlertDialogTitle>
          <AlertDialogDescription className="text-pretty leading-relaxed">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="!-mx-0 !-mb-0 flex-col gap-2 border-t border-border/60 bg-muted/30 px-5 py-4 sm:flex-col">
          <Button className="h-9 w-full" asChild>
            <Link href={authHref("/register", returnUrl)} onClick={onClose}>
              Sign up
            </Link>
          </Button>
          <Button className="h-9 w-full" variant="outline" asChild>
            <Link href={authHref("/login", returnUrl)} onClick={onClose}>
              Sign in
            </Link>
          </Button>
          <Button className="h-9 w-full" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
