"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { ArrowLeft, MessageSquare, Send, CornerDownRight } from "lucide-react";
import { discoverCharacterPath, PERSONAS_HOME } from "@kawaii/core/navigation/paths";
import { CharacterAvatar } from "@/components/shared/character-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { GlowCard } from "@/components/glow-card";
import { ChatMessageContent } from "@/components/chat/chat-message-content";
import { ChatErrorBanner } from "@/components/chat/chat-error-banner";
import { ChatSettingsSheet, type ChatPersonaDisplay } from "@/components/chat/chat-settings-sheet";
import { PersonaAvatar } from "@/components/personas/persona-avatar";
import { NsfwPromptDialog } from "@/components/chat/nsfw-prompt-dialog";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ConversationSettingsState } from "@kawaii/core/chat/conversation-settings";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface AvailableModel {
  id: string;
  openRouterId: string;
  name: string;
  requiredTier: string;
}

interface ChatInterfaceProps {
  conversationId: string;
  characterId: string;
  characterName: string;
  characterImageUrl?: string | null;
  initialMessages: ChatMessage[];
  initialModelId?: string | null;
  initialSettings: ConversationSettingsState;
  initialPersona?: ChatPersonaDisplay | null;
  memoryDepthName?: string | null;
  memoryBudgetTokens: number;
  animateOpening?: boolean;
}

export function ChatInterface({
  conversationId,
  characterId,
  characterName,
  characterImageUrl,
  initialMessages,
  initialModelId,
  initialSettings,
  initialPersona,
  memoryDepthName,
  memoryBudgetTokens,
  animateOpening = false,
}: ChatInterfaceProps) {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [revealedCount, setRevealedCount] = useState(
    animateOpening && initialMessages.length > 0 ? 0 : initialMessages.length
  );
  const [settings, setSettings] = useState<ConversationSettingsState>(initialSettings);
  const [activePersona, setActivePersona] = useState<ChatPersonaDisplay | null>(initialPersona ?? null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [streamErrorCode, setStreamErrorCode] = useState<string | null>(null);
  const [nsfwPromptOpen, setNsfwPromptOpen] = useState(false);
  const nsfwPromptDismissedRef = useRef(false);
  const [models, setModels] = useState<AvailableModel[]>([]);
  const [selectedModelId, setSelectedModelId] = useState(initialModelId ?? "");

  useEffect(() => {
    fetch("/api/models")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setModels(data);
          setSelectedModelId((current) => current || initialModelId || data[0].openRouterId);
        }
      })
      .catch(() => {});
  }, [initialModelId]);

  useEffect(() => {
    if (!animateOpening || initialMessages.length === 0) {
      setRevealedCount(initialMessages.length);
      return;
    }

    let count = 0;
    let timeoutId: number | undefined;

    const revealNext = () => {
      count += 1;
      setRevealedCount(count);
      if (count < initialMessages.length) {
        timeoutId = window.setTimeout(revealNext, 350);
      }
    };

    timeoutId = window.setTimeout(revealNext, 200);
    return () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [animateOpening, initialMessages.length]);

  useEffect(() => {
    if (messages.length > revealedCount) {
      setRevealedCount(messages.length);
    }
  }, [messages.length, revealedCount]);

  const displayedMessages = messages.slice(0, revealedCount);

  const streamResponse = useCallback(
    async (options: {
      action: "send" | "continue";
      content?: string;
      targetMessageId?: string;
      assistantMessageId: string;
    }) => {
      const res = await fetch(`/api/chats/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: options.action,
          content: options.content,
          modelId: selectedModelId || undefined,
          targetMessageId: options.targetMessageId,
        }),
      });

      if (!res.ok) {
        let errorMessage = options.action === "continue" ? "Failed to continue" : "Failed to send message";
        try {
          const data = await res.json();
          errorMessage = data.error || errorMessage;
        } catch {
          // ignore
        }
        throw new Error(errorMessage);
      }

      if (!res.body) {
        throw new Error("Failed to stream response");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let hadError = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const dataLine = line.trim();
          if (!dataLine.startsWith("data: ")) continue;

          const event = JSON.parse(dataLine.slice(6));

          if (event.type === "delta") {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === options.assistantMessageId
                  ? { ...msg, content: msg.content + event.content }
                  : msg
              )
            );
          } else if (event.type === "nsfw_detected") {
            if (!nsfwPromptDismissedRef.current && !session?.user?.nsfwEnabled) {
              nsfwPromptDismissedRef.current = true;
              setNsfwPromptOpen(true);
            }
          } else if (event.type === "error") {
            hadError = true;
            const err = new Error(event.message) as Error & { code?: string };
            if (event.code) err.code = event.code;
            throw err;
          } else if (event.type === "done" && event.metadata?.messageId) {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === options.assistantMessageId
                  ? { ...msg, id: event.metadata.messageId }
                  : msg
              )
            );
          }
        }
      }

      if (!hadError) {
        setMessages((prev) => {
          const assistant = prev.find((msg) => msg.id === options.assistantMessageId);
          if (assistant && !assistant.content.trim()) {
            return prev.filter((msg) => msg.id !== options.assistantMessageId);
          }
          return prev;
        });
      }
    },
    [conversationId, selectedModelId, session?.user?.nsfwEnabled]
  );

  function handleStreamFailure(
    assistantMessageId: string,
    message: string,
    code?: string,
    userMessageId?: string
  ) {
    setMessages((prev) =>
      prev.filter((msg) => msg.id !== assistantMessageId && msg.id !== userMessageId)
    );
    setStreamError(message);
    setStreamErrorCode(code ?? null);
  }

  const personaRequired = !settings.personaId;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading || personaRequired) return;

    setStreamError(null);
    setStreamErrorCode(null);
    const content = input.trim();
    const userMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      role: "user",
      content,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    const assistantMessageId = `temp-assistant-${Date.now()}`;
    setMessages((prev) => [...prev, { id: assistantMessageId, role: "assistant", content: "" }]);

    try {
      await streamResponse({ action: "send", content, assistantMessageId });
    } catch (err) {
      const error = err as Error & { code?: string };
      handleStreamFailure(assistantMessageId, error.message, error.code, userMessage.id);
    } finally {
      setLoading(false);
    }
  }

  async function handleContinue(message: ChatMessage) {
    if (loading || !message.content.trim() || personaRequired) return;

    setStreamError(null);
    setStreamErrorCode(null);
    setLoading(true);

    try {
      await streamResponse({
        action: "continue",
        targetMessageId: message.id.startsWith("temp-") ? undefined : message.id,
        assistantMessageId: message.id,
      });
    } catch (err) {
      const error = err as Error & { code?: string };
      setStreamError(error.message);
      setStreamErrorCode(error.code ?? null);
    } finally {
      setLoading(false);
    }
  }

  const lastMessage = messages[messages.length - 1];
  const isTyping = loading && lastMessage?.role === "assistant" && !lastMessage.content;

  return (
    <>
      <GlowCard
      className="flex h-full min-h-0 flex-1 flex-col overflow-hidden p-0"
      innerClassName="flex h-full min-h-0 flex-col"
    >
      <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <CharacterAvatar name={characterName} imageUrl={characterImageUrl} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{settings.title?.trim() || characterName}</p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                Playing as:
                {activePersona ? (
                  <>
                    <PersonaAvatar
                      name={activePersona.name}
                      imageUrl={activePersona.imageUrl}
                      size="xs"
                      className="inline-flex"
                    />
                    <span className="text-foreground/80">{activePersona.name}</span>
                  </>
                ) : (
                  <span className="text-foreground/80">No persona</span>
                )}
              </span>
              <span className="hidden sm:inline">·</span>
              <Link href={discoverCharacterPath(characterId)} className="inline-flex items-center gap-1 hover:text-foreground">
                <ArrowLeft className="h-3 w-3" />
                Profile
              </Link>
              <span>·</span>
              <Link href="/chats" className="inline-flex items-center gap-1 hover:text-foreground">
                <MessageSquare className="h-3 w-3" />
                All chats
              </Link>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ChatSettingsSheet
            conversationId={conversationId}
            initialSettings={settings}
            initialPersona={activePersona}
            memoryDepthName={memoryDepthName}
            memoryBudgetTokens={memoryBudgetTokens}
            messageCount={messages.length}
            onSaved={(saved, persona) => {
              setSettings(saved);
              setActivePersona(persona);
            }}
            disabled={loading}
          />
          {models.length > 0 && (
            <Select
              value={selectedModelId}
              onValueChange={(v) => v && setSelectedModelId(v)}
              disabled={loading}
            >
              <SelectTrigger className="w-[140px] sm:w-[180px]" size="sm">
                <SelectValue placeholder="Model" />
              </SelectTrigger>
              <SelectContent>
                {models.map((model) => (
                  <SelectItem key={model.id} value={model.openRouterId}>
                    {model.name}
                    {model.requiredTier !== "free" ? ` (${model.requiredTier})` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      <Separator />

      <div className="flex min-h-0 flex-1 flex-col">
        <MessageScrollerProvider autoScroll>
          <MessageScroller className="min-h-0 flex-1">
            <MessageScrollerViewport className="px-4 py-4 sm:px-6">
              <MessageScrollerContent className="gap-3">
                {models.length === 0 && (
                  <p className="text-sm text-amber-400">
                    No AI models available. An admin needs to add models in the admin dashboard.
                  </p>
                )}

                {personaRequired && (
                  <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                    <p>Select a persona in chat settings to start messaging.</p>
                    <p className="mt-1 text-xs text-amber-200/80">
                      Personas define who you are in roleplay—separate from your account profile.{" "}
                      <Link href={PERSONAS_HOME} className="underline hover:text-amber-100">
                        Manage personas
                      </Link>
                    </p>
                  </div>
                )}

                {streamError && (
                  <ChatErrorBanner message={streamError} code={streamErrorCode} />
                )}

                {messages.length === 0 && (
                  <div className="flex min-h-[200px] flex-1 flex-col items-center justify-center text-center">
                    <p className="text-sm text-muted-foreground">
                      Say hello to {characterName} to start the conversation.
                    </p>
                  </div>
                )}

                {displayedMessages.map((message) => {
                  const showTypingInBubble =
                    isTyping && message.id === lastMessage?.id && message.role === "assistant";

                  if (showTypingInBubble) {
                    return (
                      <MessageScrollerItem
                        key={message.id}
                        messageId={message.id}
                        scrollAnchor={false}
                      >
                        <div className="flex justify-start">
                          <div className="flex max-w-[85%] items-end gap-2 sm:max-w-[75%]">
                            <CharacterAvatar
                              name={characterName}
                              imageUrl={characterImageUrl}
                              size="sm"
                              className="mb-0.5 shrink-0"
                            />
                            <div className="rounded-2xl rounded-bl-md bg-muted px-4 py-3">
                              <span className="inline-flex gap-1">
                              <span className="h-2 w-2 animate-pulse rounded-full bg-muted-foreground/60" />
                              <span className="h-2 w-2 animate-pulse rounded-full bg-muted-foreground/60 [animation-delay:150ms]" />
                              <span className="h-2 w-2 animate-pulse rounded-full bg-muted-foreground/60 [animation-delay:300ms]" />
                            </span>
                            </div>
                          </div>
                        </div>
                      </MessageScrollerItem>
                    );
                  }

                  if (message.role === "assistant" && !message.content) {
                    return null;
                  }

                  const isUser = message.role === "user";
                  const isLastAssistant =
                    !isUser &&
                    message.id === lastMessage?.id &&
                    message.content.trim().length > 0 &&
                    !loading;

                  return (
                    <MessageScrollerItem
                      key={message.id}
                      messageId={message.id}
                      scrollAnchor={isUser}
                    >
                      <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`flex max-w-[85%] flex-col gap-1 sm:max-w-[75%] ${
                            isUser ? "items-end" : "items-start"
                          }`}
                        >
                          <div
                            className={`flex items-end gap-2 ${
                              isUser ? "flex-row-reverse" : "flex-row"
                            }`}
                          >
                            {isUser && activePersona ? (
                              <PersonaAvatar
                                name={activePersona.name}
                                imageUrl={activePersona.imageUrl}
                                size="sm"
                                className="mb-0.5 shrink-0"
                              />
                            ) : !isUser ? (
                              <CharacterAvatar
                                name={characterName}
                                imageUrl={characterImageUrl}
                                size="sm"
                                className="mb-0.5 shrink-0"
                              />
                            ) : null}
                            <div
                              className={`px-4 py-2.5 ${
                                isUser
                                  ? "rounded-2xl rounded-br-md bg-primary text-primary-foreground"
                                  : "rounded-2xl rounded-bl-md bg-muted"
                              }`}
                            >
                              <ChatMessageContent
                                content={message.content}
                                variant={isUser ? "user" : "assistant"}
                              />
                            </div>
                          </div>
                          {isLastAssistant && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="ml-10 h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
                              onClick={() => handleContinue(message)}
                            >
                              <CornerDownRight className="h-3 w-3" />
                              Continue
                            </Button>
                          )}
                        </div>
                      </div>
                    </MessageScrollerItem>
                  );
                })}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>

        <div className="mt-auto shrink-0 border-t border-border/50 bg-card/95 px-4 py-3 backdrop-blur-sm sm:px-6">
          <form onSubmit={handleSubmit} className="relative">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                personaRequired ? "Select a persona in chat settings to message..." : "Type a message..."
              }
              disabled={loading || models.length === 0 || personaRequired}
              className="h-12 rounded-full pr-12"
            />
            <Button
              type="submit"
              size="icon"
              className="absolute right-1 top-1 h-10 w-10 rounded-full"
              disabled={loading || !input.trim() || models.length === 0 || personaRequired}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </GlowCard>

      <NsfwPromptDialog
        open={nsfwPromptOpen}
        canEnableNsfw={Boolean(session?.user?.canEnableNsfw)}
        onContinue={() => setNsfwPromptOpen(false)}
      />
    </>
  );
}
