"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildFirstMessageVariableContext,
  substituteCreatorText,
} from "@kawaii/core/chat/variables";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { toast, toastApiError } from "@/lib/toast";

interface PinnedMemory {
  id: string;
  category: string;
  content: string;
  source: string;
  confidence: number;
  isActive: boolean;
}

interface TimelineEvent {
  id: string;
  eventType: string;
  title: string;
  description: string;
  occurredAt: string;
  isActive: boolean;
}

interface WorldState {
  location?: string | null;
  timeOfDay?: string | null;
  charactersPresent?: string[] | null;
  mood?: string | null;
  activeGoal?: string | null;
  plotThreads?: string[] | null;
}

interface MemorySubstitutionContext {
  character: {
    name: string;
    description: string | null;
    systemPrompt: string;
    rules: string;
  };
  persona: {
    name: string;
    appearance: string;
    personality: string;
    background: string | null;
    speakingStyle: string | null;
    pronouns: string | null;
  } | null;
}

interface MemoryData {
  startingSituationSnapshot?: string | null;
  contextSeededAt?: string | null;
  substitutionContext?: MemorySubstitutionContext | null;
  memoryState: {
    rollingSummary: string | null;
    worldState: WorldState | null;
    lastExtractedAt: string | null;
  } | null;
  pinnedMemories: PinnedMemory[];
  timelineEvents: TimelineEvent[];
  characterMemory: {
    relationship?: string | null;
    emotionalState?: string | null;
    speechNotes?: string | null;
    experiences?: string | null;
  } | null;
  health: {
    pinnedCount: number;
    timelineCount: number;
    summaryLength: number;
    lastExtractedAt: string | null;
  };
}

interface ChatMemoryPanelsProps {
  conversationId: string;
  open: boolean;
  messageCount?: number;
}

function formatRelativeTime(iso: string | null): string {
  if (!iso) return "Never";
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function ChatMemoryPanels({ conversationId, open, messageCount }: ChatMemoryPanelsProps) {
  const [memory, setMemory] = useState<MemoryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [worldDraft, setWorldDraft] = useState<WorldState>({});

  const loadMemory = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setLoading(true);
    }
    try {
      const res = await fetch(`/api/chats/${conversationId}/memory`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load memory");
      setMemory(data);
    } catch (err) {
      if (!options?.silent) {
        toastApiError(err, "Failed to load memory");
      }
    } finally {
      if (!options?.silent) {
        setLoading(false);
      }
    }
  }, [conversationId]);

  useEffect(() => {
    if (!open) return;
    void loadMemory();
  }, [open, loadMemory]);

  useEffect(() => {
    if (!open || messageCount === undefined) return;
    const timeoutId = window.setTimeout(() => {
      void loadMemory({ silent: true });
    }, 2500);
    return () => window.clearTimeout(timeoutId);
  }, [messageCount, open, loadMemory]);

  useEffect(() => {
    if (!open) return;
    const intervalId = window.setInterval(() => {
      void loadMemory({ silent: true });
    }, 5000);
    return () => window.clearInterval(intervalId);
  }, [open, loadMemory]);

  useEffect(() => {
    setWorldDraft(memory?.memoryState?.worldState ?? {});
  }, [memory?.memoryState?.worldState, memory?.health?.lastExtractedAt]);

  async function handleRebuild(
    action: "rebuild" | "reset" | "migrate_custom" | "reseed_context"
  ) {
    setSaving(true);
    try {
      const res = await fetch(`/api/chats/${conversationId}/memory/rebuild`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");
      setMemory(data);
      toast.success(
        action === "reset"
          ? "Auto memory cleared"
          : action === "migrate_custom"
            ? "Custom memory migrated"
            : action === "reseed_context"
              ? "Current context reseeded from opening setup"
              : "Memory rebuilt"
      );
    } catch (err) {
      toastApiError(err, "Memory action failed");
    } finally {
      setSaving(false);
    }
  }

  async function saveWorldState(worldState: WorldState) {
    setSaving(true);
    try {
      const res = await fetch(`/api/chats/${conversationId}/memory`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ worldState }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setMemory(data);
      toast.success("Current context updated");
    } catch (err) {
      toastApiError(err, "Failed to save current context");
    } finally {
      setSaving(false);
    }
  }

  const variableContext = useMemo(() => {
    if (!memory?.substitutionContext) return null;
    const { character, persona } = memory.substitutionContext;
    return buildFirstMessageVariableContext(character, persona);
  }, [memory?.substitutionContext]);

  function displayPinnedContent(content: string): string {
    if (!variableContext) return content;
    return substituteCreatorText(content, variableContext);
  }

  if (loading && !memory) {
    return <p className="text-sm text-muted-foreground">Loading memory...</p>;
  }

  if (!memory) return null;

  const charMem = memory.characterMemory;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border/50 bg-muted/20 p-3 text-sm">
        <p className="font-medium">Memory health</p>
        <p className="mt-1 text-muted-foreground">
          {memory.health.pinnedCount} pinned facts · {memory.health.timelineCount} timeline events ·
          summary {memory.health.summaryLength} chars · updated{" "}
          {formatRelativeTime(memory.health.lastExtractedAt)}
          {memory.contextSeededAt
            ? ` · context seeded ${formatRelativeTime(memory.contextSeededAt)}`
            : ""}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => handleRebuild("rebuild")}
          >
            Rebuild summary
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => handleRebuild("reseed_context")}
          >
            Reseed current context
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => handleRebuild("migrate_custom")}
          >
            Import custom memory
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => handleRebuild("reset")}
          >
            Clear auto memory
          </Button>
        </div>
      </div>

      <Accordion className="rounded-lg border border-border/50 px-4">
        <AccordionItem value="context" className="border-none">
          <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
            Current context
          </AccordionTrigger>
          <AccordionContent className="space-y-3 pb-4">
            <p className="text-xs text-muted-foreground">
              Live scene and character state merged into the AI prompt each message. Updates
              automatically after replies; edit fields below to override.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Location</Label>
                <Input
                  value={worldDraft.location ?? ""}
                  id="mem-location"
                  onChange={(e) =>
                    setWorldDraft((prev) => ({ ...prev, location: e.target.value || null }))
                  }
                  onBlur={() => saveWorldState(worldDraft)}
                />
              </div>
              <div className="space-y-1">
                <Label>Time of day</Label>
                <Input
                  value={worldDraft.timeOfDay ?? ""}
                  id="mem-time"
                  onChange={(e) =>
                    setWorldDraft((prev) => ({ ...prev, timeOfDay: e.target.value || null }))
                  }
                  onBlur={() => saveWorldState(worldDraft)}
                />
              </div>
              <div className="space-y-1">
                <Label>Mood</Label>
                <Input
                  value={worldDraft.mood ?? ""}
                  id="mem-mood"
                  onChange={(e) =>
                    setWorldDraft((prev) => ({ ...prev, mood: e.target.value || null }))
                  }
                  onBlur={() => saveWorldState(worldDraft)}
                />
              </div>
              <div className="space-y-1">
                <Label>Active goal</Label>
                <Input
                  value={worldDraft.activeGoal ?? ""}
                  id="mem-goal"
                  onChange={(e) =>
                    setWorldDraft((prev) => ({ ...prev, activeGoal: e.target.value || null }))
                  }
                  onBlur={() => saveWorldState(worldDraft)}
                />
              </div>
            </div>
            {charMem?.relationship || charMem?.emotionalState ? (
              <div className="space-y-1 rounded-md border border-border/40 bg-background/50 p-2 text-sm">
                {charMem.relationship ? (
                  <p>
                    <span className="text-muted-foreground">Relationship:</span>{" "}
                    {charMem.relationship}
                  </p>
                ) : null}
                {charMem.emotionalState ? (
                  <p>
                    <span className="text-muted-foreground">Emotional state:</span>{" "}
                    {charMem.emotionalState}
                  </p>
                ) : null}
              </div>
            ) : null}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="pinned" className="border-none">
          <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
            Pinned memories ({memory.pinnedMemories.length})
          </AccordionTrigger>
          <AccordionContent className="space-y-2 pb-4">
            {memory.pinnedMemories.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Important facts will appear here as you chat.
              </p>
            ) : (
              memory.pinnedMemories.map((item) => (
                <div
                  key={item.id}
                  className="rounded-md border border-border/40 bg-background/50 p-2 text-sm"
                >
                  <div className="mb-1 flex items-center gap-2">
                    <Badge variant="secondary" className="text-[10px] capitalize">
                      {item.category.replace("_", " ")}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {item.source}
                    </Badge>
                  </div>
                  <p>{displayPinnedContent(item.content)}</p>
                </div>
              ))
            )}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="timeline" className="border-none">
          <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
            Timeline ({memory.timelineEvents.length})
          </AccordionTrigger>
          <AccordionContent className="space-y-2 pb-4">
            {memory.timelineEvents.length === 0 ? (
              <p className="text-xs text-muted-foreground">Major story events will appear here.</p>
            ) : (
              memory.timelineEvents.map((event) => (
                <div key={event.id} className="rounded-md border border-border/40 p-2 text-sm">
                  <p className="font-medium">{event.title}</p>
                  <p className="text-xs text-muted-foreground capitalize">{event.eventType}</p>
                  <p className="mt-1 text-muted-foreground">{event.description}</p>
                </div>
              ))
            )}
          </AccordionContent>
        </AccordionItem>

        {charMem?.experiences || charMem?.speechNotes ? (
          <AccordionItem value="character" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Character memory details
            </AccordionTrigger>
            <AccordionContent className="space-y-2 pb-4 text-sm">
              {charMem.speechNotes ? (
                <p>
                  <span className="text-muted-foreground">Speech notes:</span> {charMem.speechNotes}
                </p>
              ) : null}
              {charMem.experiences ? (
                <p>
                  <span className="text-muted-foreground">Experiences:</span> {charMem.experiences}
                </p>
              ) : null}
            </AccordionContent>
          </AccordionItem>
        ) : null}

        {memory.memoryState?.rollingSummary ? (
          <AccordionItem value="summary" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Conversation summary
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <Textarea
                readOnly
                value={memory.memoryState.rollingSummary}
                rows={5}
                className="text-sm"
              />
            </AccordionContent>
          </AccordionItem>
        ) : null}
      </Accordion>
    </div>
  );
}
