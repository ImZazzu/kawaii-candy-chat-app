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
import { CharacterCoverImage } from "@/components/characters/character-cover-image";
import { CharacterCommentsSection, CharacterCommentItem } from "@/components/characters/character-comments-section";
import { CharacterCreatorCard } from "@/components/characters/character-creator-card";
import { CharacterLikeButton } from "@/components/characters/character-like-button";
import { CharacterMetaLine, CharacterStatusBadges } from "@/components/characters/character-meta-badges";
import { CharacterSocialActions } from "@/components/characters/character-social-actions";
import { NsfwCharacterBlockedDialog } from "@/components/characters/nsfw-character-blocked-dialog";
import { SignInPromptDialog } from "@/components/auth/sign-in-prompt-dialog";
import { GradientText } from "@/components/gradient-text";
import { StatPill } from "@/components/shared/stat-pill";
import { UserProfileLink } from "@/components/shared/user-profile-link";
import { splitTagsForDisplay } from "@kawaii/core/characters/card-meta";
import { getTagsForDisplay } from "@kawaii/core/characters/nsfw";
import { substituteCharacterDisplayText } from "@kawaii/core/characters/display-text";
import {
  DISCOVER_HOME,
  DISCOVER_MINE,
  discoverCharacterEditPath,
  discoverCharacterPath,
} from "@kawaii/core/navigation/paths";

export interface CharacterDetailData {
  id: string;
  name: string;
  description: string | null;
  imageUrl?: string | null;
  systemPrompt: string;
  rules: string;
  exampleDialogues: string;
  visibility: string;
  isNsfw?: boolean;
  tags: string[];
  createdAt?: string | Date;
  updatedAt?: string | Date;
  isFeatured?: boolean;
  creatorId: string;
  creator: { id: string; name: string | null; handle?: string | null } | null;
  _count?: { likes: number; conversations: number; comments?: number };
}

interface CharacterDetailProps {
  character: CharacterDetailData;
  isOwner: boolean;
  isLoggedIn: boolean;
  likedByCurrentUser: boolean;
  currentUserCredits: number;
  initialComments: CharacterCommentItem[];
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

export function CharacterDetail({
  character,
  isOwner,
  isLoggedIn,
  likedByCurrentUser,
  currentUserCredits,
  initialComments,
  commentCount,
}: CharacterDetailProps) {
  const router = useRouter();
  const [startingChat, setStartingChat] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [nsfwBlockedOpen, setNsfwBlockedOpen] = useState(false);
  const [signInPromptOpen, setSignInPromptOpen] = useState(false);

  const likes = character._count?.likes ?? 0;
  const chats = character._count?.conversations ?? 0;
  const comments = character._count?.comments ?? commentCount;
  const tags = character.tags ?? [];
  const displayTags = getTagsForDisplay(tags, character.isNsfw ?? false);
  const { visible: visibleTags, overflow: tagOverflow } = splitTagsForDisplay(displayTags, 4);
  const characterForDisplay = {
    name: character.name,
    description: character.description,
    systemPrompt: character.systemPrompt,
    rules: character.rules,
  };
  const displayDescription = character.description
    ? substituteCharacterDisplayText(character.description, characterForDisplay)
    : null;
  const displayPersonality = substituteCharacterDisplayText(
    character.systemPrompt,
    characterForDisplay
  );
  const displayRules = substituteCharacterDisplayText(character.rules, characterForDisplay);
  const displayExamples = substituteCharacterDisplayText(
    character.exampleDialogues,
    characterForDisplay
  );

  async function startChat() {
    if (!isLoggedIn) {
      setSignInPromptOpen(true);
      return;
    }

    setStartingChat(true);
    setActionError(null);

    const res = await fetch("/api/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ characterId: character.id }),
    });

    setStartingChat(false);

    if (!res.ok) {
      const data = await res.json();
      if (res.status === 401) {
        setSignInPromptOpen(true);
        return;
      }
      if (data.code === "NSFW_DISABLED") {
        setNsfwBlockedOpen(true);
        return;
      }
      setActionError(data.error || "Failed to start chat");
      return;
    }

    const conversation = await res.json();
    router.push(`/chat/${conversation.id}?opening=1`);
  }

  async function deleteCharacter() {
    setDeleting(true);
    const res = await fetch(`/api/characters/${character.id}`, { method: "DELETE" });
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
          <CharacterCoverImage
            name={character.name}
            imageUrl={character.imageUrl}
            aspectClass="aspect-[3/4]"
            priority
            className="mx-auto w-full max-w-[200px]"
          />

          <div className="flex min-w-0 flex-col gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-start gap-2">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  <GradientText as="span">{character.name}</GradientText>
                </h1>
                <CharacterStatusBadges
                  createdAt={character.createdAt}
                  updatedAt={character.updatedAt}
                  isFeatured={character.isFeatured}
                />
              </div>

              {character.creator && (
                <p className="text-sm text-muted-foreground">
                  Created by{" "}
                  <UserProfileLink
                    handle={character.creator.handle}
                    name={character.creator.name}
                    preferHandle
                    className="text-violet-300 hover:text-violet-200"
                  />
                </p>
              )}
            </div>

            {displayDescription ? (
              <p className="text-sm leading-relaxed text-foreground/80">{displayDescription}</p>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <CharacterLikeButton
                characterId={character.id}
                initialLiked={likedByCurrentUser}
                initialCount={likes}
                isLoggedIn={isLoggedIn}
                size="xs"
              />
              <StatPill icon={MessageSquare} value={chats} label="chats" className="px-2 py-0.5" />
              <Badge variant="outline" className="capitalize">
                {character.visibility}
              </Badge>
              {character.isNsfw ? (
                <Badge className="border-red-500/40 bg-red-500/15 text-red-300">NSFW</Badge>
              ) : null}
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

            <CharacterMetaLine
              updatedAt={character.updatedAt}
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
              {character.rules && (
                <TabsTrigger value="rules" className="h-8 w-full flex-none justify-start px-3 text-xs">
                  <Shield className="h-3.5 w-3.5" />
                  Rules
                </TabsTrigger>
              )}
              {character.exampleDialogues && (
                <TabsTrigger value="examples" className="h-8 w-full flex-none justify-start px-3 text-xs">
                  <MessagesSquare className="h-3.5 w-3.5" />
                  Examples
                </TabsTrigger>
              )}
            </TabsList>

            <div className="min-w-0 flex-1">
              <TabsContent value="personality" className="mt-0">
                <ContentPanel label="Personality" content={displayPersonality} />
              </TabsContent>

              {character.rules && (
                <TabsContent value="rules" className="mt-0">
                  <ContentPanel label="Behavior rules" content={displayRules} />
                </TabsContent>
              )}

              {character.exampleDialogues && (
                <TabsContent value="examples" className="mt-0">
                  <ContentPanel label="Example dialogues" content={displayExamples} />
                </TabsContent>
              )}
            </div>
          </Tabs>

          <CharacterCommentsSection
            characterId={character.id}
            isLoggedIn={isLoggedIn}
            initialComments={initialComments}
            initialCount={commentCount}
          />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          {character.creator && <CharacterCreatorCard creator={character.creator} />}

          {!isOwner && (
            <GlowCard className="p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Support
              </h3>
              <CharacterSocialActions
                characterId={character.id}
                creatorId={character.creatorId}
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
                  <Link href={discoverCharacterEditPath(character.id)}>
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
                      <AlertDialogTitle>Delete {character.name}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete the bot and all associated conversations. This
                        action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        variant="destructive"
                        onClick={deleteCharacter}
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

      <NsfwCharacterBlockedDialog open={nsfwBlockedOpen} onClose={() => setNsfwBlockedOpen(false)} />
      <SignInPromptDialog
        open={signInPromptOpen}
        onClose={() => setSignInPromptOpen(false)}
        characterName={character.name}
        returnUrl={discoverCharacterPath(character.id)}
      />
    </div>
  );
}
