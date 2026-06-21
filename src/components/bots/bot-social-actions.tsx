"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Coins, Heart, Loader2 } from "lucide-react";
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
import { cn } from "@/lib/utils";

interface BotSocialActionsProps {
  botId: string;
  creatorId: string;
  isLoggedIn: boolean;
  isOwner: boolean;
  initialLiked: boolean;
  initialLikeCount: number;
  initialCredits: number;
  layout?: "row" | "stack";
}

const PRESET_TIPS = [1, 5, 10];

export function BotSocialActions({
  botId,
  creatorId,
  isLoggedIn,
  isOwner,
  initialLiked,
  initialLikeCount,
  initialCredits,
  layout = "row",
}: BotSocialActionsProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [credits, setCredits] = useState(initialCredits);
  const [likeLoading, setLikeLoading] = useState(false);
  const [tipOpen, setTipOpen] = useState(false);
  const [tipAmount, setTipAmount] = useState("5");
  const [tipLoading, setTipLoading] = useState(false);
  const [tipError, setTipError] = useState<string | null>(null);
  const [tipSuccess, setTipSuccess] = useState<string | null>(null);

  async function toggleLike() {
    if (!isLoggedIn) return;
    setLikeLoading(true);
    const res = await fetch(`/api/bots/${botId}/likes`, { method: "POST" });
    setLikeLoading(false);
    if (!res.ok) return;
    const data = await res.json();
    setLiked(data.likedByMe);
    setLikeCount(data.count);
    router.refresh();
  }

  async function sendTip(amount: number) {
    setTipLoading(true);
    setTipError(null);
    setTipSuccess(null);
    const res = await fetch(`/api/bots/${botId}/tip`, {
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
      {isLoggedIn ? (
        <Button
          variant={liked ? "default" : "outline"}
          size="sm"
          onClick={toggleLike}
          disabled={likeLoading}
          className={cn(liked && "bg-rose-600 hover:bg-rose-500")}
        >
          {likeLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Heart className={cn("h-4 w-4", liked && "fill-current")} />
          )}
          {liked ? "Liked" : "Like"} ({likeCount})
        </Button>
      ) : (
        <Button variant="outline" size="sm" asChild>
          <Link href="/login">
            <Heart className="h-4 w-4" />
            Like ({likeCount})
          </Link>
        </Button>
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
