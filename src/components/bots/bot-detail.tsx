"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Brain,
  Loader2,
  MessageSquare,
  MessagesSquare,
  Pencil,
  Shield,
  Trash2,
} from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BotCoverImage } from "@/components/bots/bot-cover-image";
import { BotCommentsSection, BotCommentItem } from "@/components/bots/bot-comments-section";
import { BotCreatorCard } from "@/components/bots/bot-creator-card";
import { BotLikeButton } from "@/components/bots/bot-like-button";
import { BotMetaLine, BotStatusBadges } from "@/components/bots/bot-meta-badges";
import { BotSocialActions } from "@/components/bots/bot-social-actions";
import { GradientText } from "@/components/gradient-text";
import { StatPill } from "@/components/shared/stat-pill";
import { UserProfileLink } from "@/components/shared/user-profile-link";
import { splitTagsForDisplay } from "@/lib/bot/card-meta";
import {
  DISCOVER_HOME,
  DISCOVER_MINE,
  discoverBotEditPath,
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
  createdAt?: string | Date;
  updatedAt?: string | Date;
  isFeatured?: boolean;
  creatorId: string;
  creator: { id: string; name: string | null; handle?: string | null } | null;
  _count?: { likes: number; conversations: number; comments?: number };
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

function ContentPanel({ label, content }: { label: string; content: string }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-border/50 bg-muted/15 p-5">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="max-h-96 overflow-x-hidden overflow-y-auto pr-1">
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground/85 [overflow-wrap:anywhere]">
          {content}
        </p>
      </div>
    </div>
  );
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
  const comments = bot._count?.comments ?? commentCount;
  const tags = bot.tags ?? [];
  const { visible: visibleTags, overflow: tagOverflow } = splitTagsForDisplay(tags, 4);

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
    router.push(`/chat/${conversation.id}?opening=1`);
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
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href={DISCOVER_HOME}
        className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Discover
      </Link>

      <GlowCard className="overflow-hidden p-0">
        <div className="h-1 bg-gradient-to-r from-violet-600/80 via-fuchsia-600/60 to-violet-600/80" />
        <div className="grid gap-5 p-5 sm:p-6 md:grid-cols-[200px_1fr] md:items-start">
          <BotCoverImage
            name={bot.name}
            imageUrl={bot.imageUrl}
            aspectClass="aspect-[3/4]"
            priority
            className="mx-auto w-full max-w-[200px]"
          />

          <div className="flex min-w-0 flex-col gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-start gap-2">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  <GradientText as="span">{bot.name}</GradientText>
                </h1>
                <BotStatusBadges
                  createdAt={bot.createdAt}
                  updatedAt={bot.updatedAt}
                  isFeatured={bot.isFeatured}
                />
              </div>

              {bot.creator && (
                <p className="text-sm text-muted-foreground">
                  Created by{" "}
                  <UserProfileLink
                    handle={bot.creator.handle}
                    name={bot.creator.name}
                    preferHandle
                    className="text-violet-300 hover:text-violet-200"
                  />
                </p>
              )}
            </div>

            {bot.description && (
              <p className="text-sm leading-relaxed text-foreground/80">{bot.description}</p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <BotLikeButton
                botId={bot.id}
                initialLiked={likedByCurrentUser}
                initialCount={likes}
                isLoggedIn={isLoggedIn}
                size="xs"
              />
              <StatPill icon={MessageSquare} value={chats} label="chats" className="px-2 py-0.5" />
              <Badge variant="outline" className="capitalize">
                {bot.visibility}
              </Badge>
              {visibleTags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="bg-violet-600/10 capitalize text-violet-200"
                >
                  {tag}
                </Badge>
              ))}
              {tagOverflow > 0 && (
                <Badge variant="outline" className="text-muted-foreground">
                  +{tagOverflow}
                </Badge>
              )}
            </div>

            <BotMetaLine
              updatedAt={bot.updatedAt}
              commentCount={comments}
              className="text-xs"
            />

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                size="lg"
                className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500"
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
            </div>

            {actionError && <p className="text-sm text-destructive">{actionError}</p>}
          </div>
        </div>
      </GlowCard>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0 space-y-6">
          <Tabs defaultValue="personality" orientation="vertical" className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <TabsList variant="line" className="flex h-auto w-full shrink-0 flex-col items-stretch sm:w-44">
              <TabsTrigger
                value="personality"
                className="h-8 w-full flex-none justify-start px-3 text-xs"
              >
                <Brain className="h-3.5 w-3.5" />
                Personality
              </TabsTrigger>
              {bot.rules && (
                <TabsTrigger value="rules" className="h-8 w-full flex-none justify-start px-3 text-xs">
                  <Shield className="h-3.5 w-3.5" />
                  Rules
                </TabsTrigger>
              )}
              {bot.exampleDialogues && (
                <TabsTrigger value="examples" className="h-8 w-full flex-none justify-start px-3 text-xs">
                  <MessagesSquare className="h-3.5 w-3.5" />
                  Examples
                </TabsTrigger>
              )}
            </TabsList>

            <div className="min-w-0 flex-1">
              <TabsContent value="personality" className="mt-0">
                <ContentPanel label="Personality" content={bot.systemPrompt} />
              </TabsContent>

              {bot.rules && (
                <TabsContent value="rules" className="mt-0">
                  <ContentPanel label="Behavior rules" content={bot.rules} />
                </TabsContent>
              )}

              {bot.exampleDialogues && (
                <TabsContent value="examples" className="mt-0">
                  <ContentPanel label="Example dialogues" content={bot.exampleDialogues} />
                </TabsContent>
              )}
            </div>
          </Tabs>

          <BotCommentsSection
            botId={bot.id}
            isLoggedIn={isLoggedIn}
            initialComments={initialComments}
            initialCount={commentCount}
          />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          {bot.creator && <BotCreatorCard creator={bot.creator} />}

          {!isOwner && (
            <GlowCard className="p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Support
              </h3>
              <BotSocialActions
                botId={bot.id}
                creatorId={bot.creatorId}
                isLoggedIn={isLoggedIn}
                isOwner={isOwner}
                initialLiked={likedByCurrentUser}
                initialLikeCount={likes}
                initialCredits={currentUserCredits}
                layout="stack"
                showLike={false}
              />
            </GlowCard>
          )}

          {isOwner && (
            <GlowCard className="p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Manage
              </h3>
              <div className="space-y-2">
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
              </div>
            </GlowCard>
          )}
        </aside>
      </div>
    </div>
  );
}
