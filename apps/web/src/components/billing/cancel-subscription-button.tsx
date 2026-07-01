"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toast, toastApiError } from "@/lib/toast";

interface CancelSubscriptionButtonProps {
  disabled?: boolean;
  onCanceled: () => void;
}

export function CancelSubscriptionButton({ disabled, onCanceled }: CancelSubscriptionButtonProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  async function handleCancel() {
    setLoading(true);
    try {
      const res = await fetch("/api/billing/cancel", { method: "POST" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Could not cancel subscription");
      toast.success("Subscription will cancel at the end of your billing period.");
      setOpen(false);
      onCanceled();
    } catch (err) {
      toastApiError(err, "Could not cancel subscription");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={<Button variant="outline" disabled={disabled} />}
      >
        Cancel subscription
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel subscription?</AlertDialogTitle>
          <AlertDialogDescription>
            Your plan stays active until the end of the current billing period. You will not be
            charged again.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Keep subscription</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              void handleCancel();
            }}
            disabled={loading}
          >
            {loading ? "Canceling..." : "Cancel at period end"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
