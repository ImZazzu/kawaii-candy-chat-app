"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Heart, Loader2, MessageSquare, Pencil, Trash2 } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GlowCard } from "@/components/glow-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BotCoverImage } from "@/components/bots/bot-cover-image";
import { BotCommentsSection, BotCommentItem } from "@/components/bots/bot-comments-section";
import { BotSocialActions } from "@/components/bots/bot-social-actions";
import { StatPill } from "@/components/shared/stat-pill";
import { UserProfileLink } from "@/components/shared/user-profile-link";
import {
  DISCOVER_HOME,
  DISCOVER_MINE,
  discoverBotEditPath,
  discoverBotPath,
} from "@/lib/discover/paths";

export interface BotDetailData {
  id: string;
  name: string;
  description: string | null;
  imageUrl?: string | null;
  systemPrompt: string;
  rules: string;
  exampleDialogues: string;
  visibility: string;
  tags: string[];
  creatorId: string;
  creator: { id: string; name: string | null; handle?: string | null } | null;
  _count?: { likes: number; conversations: number };
}

interface BotDetailProps {
  bot: BotDetailData;
  isOwner: boolean;
  isLoggedIn: boolean;
  likedByCurrentUser: boolean;
  currentUserCredits: number;
  initialComments: BotCommentItem[];
  commentCount: number;
}

export function BotDetail({
  bot,
  isOwner,
  isLoggedIn,
  likedByCurrentUser,
  currentUserCredits,
  initialComments,
  commentCount,
}: BotDetailProps) {
  const router = useRouter();
  const [startingChat, setStartingChat] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const likes = bot._count?.likes ?? 0;
  const chats = bot._count?.conversations ?? 0;

  async function startChat() {
    setStartingChat(true);
    setActionError(null);

    const res = await fetch("/api/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ botId: bot.id }),
    });

    setStartingChat(false);

    if (!res.ok) {
      const data = await res.json();
      setActionError(data.error || "Failed to start chat");
      return;
    }

    const conversation = await res.json();
    router.push(`/chat/${conversation.id}`);
  }

  async function deleteBot() {
    setDeleting(true);
    const res = await fetch(`/api/bots/${bot.id}`, { method: "DELETE" });
    setDeleting(false);

    if (!res.ok) {
      const data = await res.json();
      setActionError(data.error || "Failed to delete bot");
      return;
    }

    router.push(DISCOVER_MINE);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-1 sm:px-2">
      <Link
        href={DISCOVER_HOME}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-base hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Discover
      </Link>

      <GlowCard className="overflow-hidden p-0">
        <div className="h-1.5 bg-gradient-to-r from-violet-600/80 via-fuchsia-600/60 to-violet-600/80" />
        <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-[220px_1fr] md:items-start">
          <BotCoverImage
            name={bot.name}
            imageUrl={bot.imageUrl}
            aspectClass="aspect-[4/5]"
            priority
            className="mx-auto w-full max-w-[220px]"
          />

          <div className="flex min-w-0 flex-col gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{bot.name}</h1>
              {bot.creator && (
                <p className="mt-1 text-sm text-muted-foreground">
                  Created by{" "}
                  <UserProfileLink
                    handle={bot.creator.handle}
                    name={bot.creator.name}
                    preferHandle
                    className="text-muted-foreground"
                  />
                </p>
              )}
            </div>

            {bot.description && (
              <p className="text-sm leading-relaxed text-muted-foreground">{bot.description}</p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <StatPill icon={Heart} value={likes} label="likes" />
              <StatPill icon={MessageSquare} value={chats} label="chats" />
              <Badge variant="outline" className="capitalize">
                {bot.visibility}
              </Badge>
              {bot.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="capitalize">
                  {tag}
                </Badge>
              ))}
            </div>

            <BotSocialActions
              botId={bot.id}
              creatorId={bot.creatorId}
              isLoggedIn={isLoggedIn}
              isOwner={isOwner}
              initialLiked={likedByCurrentUser}
              initialLikeCount={likes}
              initialCredits={currentUserCredits}
            />

            <Button
              size="lg"
              className="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500"
              onClick={startChat}
              disabled={startingChat}
            >
              {startingChat ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Starting...
                </>
              ) : (
                "Start Chat"
              )}
            </Button>

            {actionError && <p className="text-sm text-destructive">{actionError}</p>}
          </div>
        </div>
      </GlowCard>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-6">
          <Tabs defaultValue="personality" className="max-w-2xl">
            <TabsList>
              <TabsTrigger value="personality">Personality</TabsTrigger>
              {bot.rules && <TabsTrigger value="rules">Rules</TabsTrigger>}
              {bot.exampleDialogues && <TabsTrigger value="examples">Examples</TabsTrigger>}
            </TabsList>

            <TabsContent value="personality" className="mt-4">
              <GlowCard className="p-5 sm:p-6">
                <ScrollArea className="max-h-80">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                    {bot.systemPrompt}
                  </p>
                </ScrollArea>
              </GlowCard>
            </TabsContent>

            {bot.rules && (
              <TabsContent value="rules" className="mt-4">
                <GlowCard className="p-5 sm:p-6">
                  <ScrollArea className="max-h-80">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                      {bot.rules}
                    </p>
                  </ScrollArea>
                </GlowCard>
              </TabsContent>
            )}

            {bot.exampleDialogues && (
              <TabsContent value="examples" className="mt-4">
                <GlowCard className="p-5 sm:p-6">
                  <ScrollArea className="max-h-80">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                      {bot.exampleDialogues}
                    </p>
                  </ScrollArea>
                </GlowCard>
              </TabsContent>
            )}
          </Tabs>

          <BotCommentsSection
            botId={bot.id}
            isLoggedIn={isLoggedIn}
            initialComments={initialComments}
            initialCount={commentCount}
          />
        </div>

        <aside className="w-full max-w-sm space-y-4 lg:sticky lg:top-20 lg:self-start">
          <GlowCard className="p-5 sm:p-6">
            <h3 className="font-semibold">Quick actions</h3>
            <Separator className="my-4" />
            <div className="space-y-3">
              <Button className="w-full" onClick={startChat} disabled={startingChat}>
                {startingChat ? "Starting..." : "Start Chat"}
              </Button>

              <BotSocialActions
                botId={bot.id}
                creatorId={bot.creatorId}
                isLoggedIn={isLoggedIn}
                isOwner={isOwner}
                initialLiked={likedByCurrentUser}
                initialLikeCount={likes}
                initialCredits={currentUserCredits}
                layout="stack"
              />

              {isOwner && (
                <>
                  <Button variant="outline" className="w-full" asChild>
                    <Link href={discoverBotEditPath(bot.id)}>
                      <Pencil className="h-4 w-4" />
                      Edit Bot
                    </Link>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger
                      render={
                        <Button variant="destructive" className="w-full" disabled={deleting}>
                          <Trash2 className="h-4 w-4" />
                          Delete Bot
                        </Button>
                      }
                    />
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete {bot.name}?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete the bot and all associated conversations. This
                          action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          variant="destructive"
                          onClick={deleteBot}
                          disabled={deleting}
                        >
                          {deleting ? "Deleting..." : "Delete"}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
              )}
            </div>
          </GlowCard>

          {bot.creator && (
            <GlowCard className="p-5 sm:p-6">
              <h3 className="font-semibold">Creator</h3>
              <Separator className="my-4" />
              <UserProfileLink
                handle={bot.creator.handle}
                name={bot.creator.name}
                preferHandle
                className="text-sm font-medium"
              />
            </GlowCard>
          )}
        </aside>
      </div>
    </div>
  );
}
