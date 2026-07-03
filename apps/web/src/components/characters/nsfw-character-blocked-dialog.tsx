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

interface NsfwCharacterBlockedDialogProps {
  open: boolean;
  onClose: () => void;
}

export function NsfwCharacterBlockedDialog({ open, onClose }: NsfwCharacterBlockedDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onClose()}>
      <AlertDialogContent className="gap-0 overflow-hidden p-0 sm:max-w-md">
        <AlertDialogHeader className="place-items-start gap-2 px-5 pb-4 pt-5 text-left">
          <AlertDialogTitle>NSFW is toggled off</AlertDialogTitle>
          <AlertDialogDescription className="text-pretty leading-relaxed">
            This character is marked NSFW. Turn on mature content in your profile settings to start
            chatting with them.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="!-mx-0 !-mb-0 flex-col gap-2 border-t border-border/60 bg-muted/30 px-5 py-4 sm:flex-col">
          <Button className="h-9 w-full" asChild>
            <Link href="/settings/profile" onClick={onClose}>
              Open profile settings
            </Link>
          </Button>
          <Button className="h-9 w-full" variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
