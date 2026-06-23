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

interface NsfwPromptDialogProps {
  open: boolean;
  canEnableNsfw: boolean;
  onContinue: () => void;
}

export function NsfwPromptDialog({ open, canEnableNsfw, onContinue }: NsfwPromptDialogProps) {
  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="gap-0 overflow-hidden p-0 sm:max-w-md">
        <AlertDialogHeader className="place-items-start gap-2 px-5 pb-4 pt-5 text-left">
          <AlertDialogTitle>
            {canEnableNsfw ? "Want NSFW content?" : "Content limited"}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-pretty leading-relaxed">
            {canEnableNsfw ? (
              <>
                Mature content was detected in this conversation. To allow NSFW content, turn it
                on in your profile settings — you must be 18 or older. Otherwise, this chat will
                stay safe-for-work.
              </>
            ) : (
              <>
                Mature content was limited for your account. This conversation will continue
                without explicit or provocative content.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="!-mx-0 !-mb-0 flex-col gap-2 border-t border-border/60 bg-muted/30 px-5 py-4 sm:flex-col">
          {canEnableNsfw && (
            <Button className="h-9 w-full" asChild>
              <Link href="/settings/profile" onClick={onContinue}>
                Enable NSFW in profile settings
              </Link>
            </Button>
          )}
          <Button className="h-9 w-full" variant="outline" onClick={onContinue}>
            {canEnableNsfw ? "Continue without NSFW" : "Continue"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
