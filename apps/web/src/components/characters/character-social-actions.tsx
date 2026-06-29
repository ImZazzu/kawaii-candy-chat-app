"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CharacterLikeButton } from "@/components/characters/character-like-button";
import { cn } from "@/lib/utils";

interface CharacterSocialActionsProps {
  characterId: string;
  creatorId: string;
  isLoggedIn: boolean;
  isOwner: boolean;
  initialLiked: boolean;
  initialLikeCount: number;
  initialCredits: number;
  layout?: "row" | "stack";
  showLike?: boolean;
}

const PRESET_TIPS = [1, 5, 10];

export function CharacterSocialActions({
  characterId,
  creatorId,
  isLoggedIn,
  isOwner,
  initialLiked,
  initialLikeCount,
  initialCredits,
  layout = "row",
  showLike = true,
}: CharacterSocialActionsProps) {
  const router = useRouter();
  const [credits, setCredits] = useState(initialCredits);
  const [tipOpen, setTipOpen] = useState(false);
  const [tipAmount, setTipAmount] = useState("5");
  const [tipLoading, setTipLoading] = useState(false);
  const [tipError, setTipError] = useState<string | null>(null);
  const [tipSuccess, setTipSuccess] = useState<string | null>(null);

  async function sendTip(amount: number) {
    setTipLoading(true);
    setTipError(null);
    setTipSuccess(null);
    const res = await fetch(`/api/characters/${characterId}/tip`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount }),
    });
    setTipLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setTipError(data.error || "Failed to send tip");
      return;
    }
    const data = await res.json();
    setCredits(data.creditsRemaining);
    setTipSuccess(`Sent ${data.amount} credits to the creator!`);
    router.refresh();
    setTimeout(() => setTipOpen(false), 1200);
  }

  const canTip = isLoggedIn && !isOwner;

  return (
    <div className={cn("flex gap-2", layout === "stack" ? "flex-col" : "flex-wrap items-center")}>
      {showLike && (
        <CharacterLikeButton
          characterId={characterId}
          initialLiked={initialLiked}
          initialCount={initialLikeCount}
          isLoggedIn={isLoggedIn}
          size="sm"
          showLabel
        />
      )}

      {canTip ? (
        <Dialog open={tipOpen} onOpenChange={setTipOpen}>
          <DialogTrigger
            render={
              <Button variant="outline" size="sm">
                <Coins className="h-4 w-4" />
                Tip creator
              </Button>
            }
          />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tip the creator</DialogTitle>
              <DialogDescription>
                Send credits to support this character&apos;s author. You have {credits} credits.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-wrap gap-2">
              {PRESET_TIPS.map((amount) => (
                <Button
                  key={amount}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setTipAmount(String(amount))}
                >
                  {amount}
                </Button>
              ))}
            </div>
            <Input
              type="number"
              min={1}
              max={credits}
              value={tipAmount}
              onChange={(e) => setTipAmount(e.target.value)}
              placeholder="Custom amount"
            />
            {tipError && <p className="text-sm text-destructive">{tipError}</p>}
            {tipSuccess && <p className="text-sm text-green-500">{tipSuccess}</p>}
            <DialogFooter>
              <Button
                onClick={() => sendTip(parseInt(tipAmount, 10))}
                disabled={tipLoading || !tipAmount || parseInt(tipAmount, 10) < 1}
              >
                {tipLoading ? "Sending..." : "Send tip"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : !isLoggedIn ? (
        <Button variant="outline" size="sm" asChild>
          <Link href="/login">
            <Coins className="h-4 w-4" />
            Tip creator
          </Link>
        </Button>
      ) : null}
    </div>
  );
}
