"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, MessageSquare, Send } from "lucide-react";
import { BotAvatar } from "@/components/shared/bot-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { GlowCard } from "@/components/glow-card";
import { ChatErrorBanner } from "@/components/chat/chat-error-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  botId: string;
  botName: string;
  initialMessages: ChatMessage[];
  initialModelId?: string | null;
}

export function ChatInterface({
  conversationId,
  botId,
  botName,
  initialMessages,
  initialModelId,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [models, setModels] = useState<AvailableModel[]>([]);
  const [selectedModelId, setSelectedModelId] = useState(initialModelId ?? "");
  const bottomRef = useRef<HTMLDivElement>(null);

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
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamError, loading]);

  function handleStreamFailure(assistantMessageId: string, message: string) {
    setMessages((prev) => prev.filter((msg) => msg.id !== assistantMessageId));
    setStreamError(message);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    setStreamError(null);

    const userMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    const assistantMessageId = `temp-assistant-${Date.now()}`;
    setMessages((prev) => [...prev, { id: assistantMessageId, role: "assistant", content: "" }]);

    try {
      const res = await fetch(`/api/chats/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: userMessage.content,
          modelId: selectedModelId || undefined,
        }),
      });

      if (!res.ok) {
        let errorMessage = "Failed to send message";
        try {
          const data = await res.json();
          errorMessage = data.error || errorMessage;
        } catch {
          // ignore parse errors
        }
        handleStreamFailure(assistantMessageId, errorMessage);
        return;
      }

      if (!res.body) {
        handleStreamFailure(assistantMessageId, "Failed to send message");
        return;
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
                msg.id === assistantMessageId ? { ...msg, content: msg.content + event.content } : msg
              )
            );
          } else if (event.type === "error") {
            hadError = true;
            handleStreamFailure(assistantMessageId, event.message);
          }
        }
      }

      if (!hadError) {
        setMessages((prev) => {
          const assistant = prev.find((msg) => msg.id === assistantMessageId);
          if (assistant && !assistant.content.trim()) {
            return prev.filter((msg) => msg.id !== assistantMessageId);
          }
          return prev;
        });
      }
    } catch (err) {
      handleStreamFailure(assistantMessageId, (err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const lastMessage = messages[messages.length - 1];
  const isTyping = loading && lastMessage?.role === "assistant" && !lastMessage.content;

  return (
    <GlowCard className="flex h-[calc(100vh-8rem)] flex-col p-0">
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <BotAvatar name={botName} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{botName}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Link href={`/bots/${botId}`} className="inline-flex items-center gap-1 hover:text-foreground">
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
        {models.length > 0 && (
          <Select
            value={selectedModelId}
            onValueChange={(v) => v && setSelectedModelId(v)}
            disabled={loading}
          >
            <SelectTrigger className="w-[160px] sm:w-[200px]" size="sm">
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

      <Separator />

      <div className="flex flex-1 flex-col gap-4 overflow-hidden px-4 py-4 sm:px-6">
        {models.length === 0 && (
          <p className="text-sm text-amber-400">
            No AI models available. An admin needs to add models in the admin dashboard.
          </p>
        )}

        {streamError && <ChatErrorBanner message={streamError} />}

        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.map((message) => {
            const showTypingInBubble =
              isTyping && message.id === lastMessage?.id && message.role === "assistant";

            if (showTypingInBubble) {
              return (
                <div key={message.id} className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-md bg-muted px-4 py-3">
                    <span className="inline-flex gap-1">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-muted-foreground/60" />
                      <span className="h-2 w-2 animate-pulse rounded-full bg-muted-foreground/60 [animation-delay:150ms]" />
                      <span className="h-2 w-2 animate-pulse rounded-full bg-muted-foreground/60 [animation-delay:300ms]" />
                    </span>
                  </div>
                </div>
              );
            }

            if (message.role === "assistant" && !message.content) {
              return null;
            }

            const isUser = message.role === "user";

            return (
              <div key={message.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] px-4 py-2.5 sm:max-w-[75%] ${
                    isUser
                      ? "rounded-2xl rounded-br-md bg-primary text-primary-foreground"
                      : "rounded-2xl rounded-bl-md bg-muted"
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSubmit} className="relative">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            disabled={loading || models.length === 0}
            className="h-12 rounded-full pr-12"
          />
          <Button
            type="submit"
            size="icon"
            className="absolute right-1 top-1 h-10 w-10 rounded-full"
            disabled={loading || !input.trim() || models.length === 0}
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </GlowCard>
  );
}
