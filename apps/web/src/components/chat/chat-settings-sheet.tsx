"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PERSONAS_HOME } from "@kawaii/core/navigation/paths";
import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  DEFAULT_CONVERSATION_AI_SETTINGS,
  MAX_CUSTOM_MEMORY_CHARS,
  type ConversationSettingsState,
} from "@kawaii/core/chat/conversation-settings";
import { toast, toastApiError } from "@/lib/toast";
import { ChatMemoryPanels } from "@/components/chat/chat-memory-panels";
import { PersonaAvatar } from "@/components/personas/persona-avatar";

export interface ChatPersonaDisplay {
  id: string;
  name: string;
  imageUrl?: string | null;
}

interface PersonaOption extends ChatPersonaDisplay {}

interface ChatSettingsSheetProps {
  conversationId: string;
  initialSettings: ConversationSettingsState;
  initialPersona?: ChatPersonaDisplay | null;
  memoryDepthName?: string | null;
  memoryBudgetTokens: number;
  messageCount: number;
  onSaved: (settings: ConversationSettingsState, persona: ChatPersonaDisplay | null) => void;
  disabled?: boolean;
}

function RangeField({
  label,
  value,
  min,
  max,
  step,
  displayValue,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <span className="text-xs text-muted-foreground">{displayValue}</span>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(values) => {
          const next = Array.isArray(values) ? values[0] : values;
          if (typeof next === "number") onChange(next);
        }}
      />
    </div>
  );
}

export function ChatSettingsSheet({
  conversationId,
  initialSettings,
  initialPersona,
  memoryDepthName,
  memoryBudgetTokens,
  messageCount,
  onSaved,
  disabled,
}: ChatSettingsSheetProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [personas, setPersonas] = useState<PersonaOption[]>([]);
  const [personasLoading, setPersonasLoading] = useState(false);

  const [title, setTitle] = useState(initialSettings.title ?? "");
  const [personaId, setPersonaId] = useState(initialSettings.personaId ?? "");
  const [customMemory, setCustomMemory] = useState(initialSettings.customMemory ?? "");
  const [customPrompt, setCustomPrompt] = useState(initialSettings.customPrompt ?? "");
  const [temperature, setTemperature] = useState(
    initialSettings.temperature ?? DEFAULT_CONVERSATION_AI_SETTINGS.temperature
  );
  const [maxTokens, setMaxTokens] = useState(
    initialSettings.maxTokens ?? DEFAULT_CONVERSATION_AI_SETTINGS.maxTokens
  );
  const [topP, setTopP] = useState(initialSettings.topP ?? DEFAULT_CONVERSATION_AI_SETTINGS.topP);

  const personaItems = useMemo(() => {
    const items = personas.map((persona) => ({ value: persona.id, label: persona.name }));

    if (
      personaId &&
      !personas.some((persona) => persona.id === personaId) &&
      initialPersona
    ) {
      items.push({ value: personaId, label: initialPersona.name });
    }

    return items;
  }, [personas, personaId, initialPersona]);

  function resetForm() {
    setTitle(initialSettings.title ?? "");
    setPersonaId(initialSettings.personaId ?? "");
    setCustomMemory(initialSettings.customMemory ?? "");
    setCustomPrompt(initialSettings.customPrompt ?? "");
    setTemperature(initialSettings.temperature ?? DEFAULT_CONVERSATION_AI_SETTINGS.temperature);
    setMaxTokens(initialSettings.maxTokens ?? DEFAULT_CONVERSATION_AI_SETTINGS.maxTokens);
    setTopP(initialSettings.topP ?? DEFAULT_CONVERSATION_AI_SETTINGS.topP);
  }

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setPersonasLoading(true);

    void fetch("/api/user/personas")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(typeof data.error === "string" ? data.error : "Failed to load personas");
        }
        if (!cancelled) {
          setPersonas(
            Array.isArray(data.personas)
              ? data.personas.map((persona: PersonaOption) => ({
                  id: persona.id,
                  name: persona.name,
                  imageUrl: persona.imageUrl ?? null,
                }))
              : []
          );
          setPersonaId((current) => {
            if (current) return current;
            const first = Array.isArray(data.personas) ? data.personas[0] : null;
            return first?.id ?? "";
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          toastApiError(err, "Failed to load personas");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setPersonasLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open]);

  async function handleSave() {
    setLoading(true);

    if (!personaId) {
      toast.error("Select a persona for this chat before saving.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/chats/${conversationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || null,
          personaId: personaId,
          customMemory: customMemory.trim() || null,
          customPrompt: customPrompt.trim() || null,
          temperature,
          maxTokens,
          topP,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toastApiError(new Error(typeof data.error === "string" ? data.error : "Failed to save settings"));
        return;
      }

      const saved: ConversationSettingsState = {
        title: data.title ?? null,
        customMemory: data.customMemory ?? null,
        customPrompt: data.customPrompt ?? null,
        temperature: data.temperature ?? null,
        maxTokens: data.maxTokens ?? null,
        topP: data.topP ?? null,
        personaId: data.personaId ?? null,
      };
      const persona =
        saved.personaId != null
          ? personas.find((item) => item.id === saved.personaId) ??
            (initialPersona?.id === saved.personaId ? initialPersona : null)
          : null;
      onSaved(saved, persona);
      toast.success("Chat settings saved");
      setOpen(false);
    } catch (err) {
      toastApiError(err, "Failed to save settings");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) resetForm();
      }}
    >
      <DialogTrigger
        render={
          <Button variant="outline" size="icon" disabled={disabled} aria-label="Chat settings">
            <Settings className="h-4 w-4" />
          </Button>
        }
      />
      <DialogContent className="flex max-h-[85vh] flex-col gap-4 overflow-y-auto px-5 py-4 sm:max-w-lg">
        <DialogHeader className="shrink-0 space-y-1.5">
          <DialogTitle>Chat settings</DialogTitle>
          <DialogDescription>
            Tune this conversation&apos;s AI behavior and add memory the character should remember.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="persona" className="flex flex-col gap-3">
          <TabsList variant="line" className="h-7 w-fit shrink-0 gap-0.5">
            <TabsTrigger value="persona" className="h-7 flex-none px-2.5 text-xs">
              Persona
            </TabsTrigger>
            <TabsTrigger value="chat" className="h-7 flex-none px-2.5 text-xs">
              Chat
            </TabsTrigger>
            <TabsTrigger value="ai" className="h-7 flex-none px-2.5 text-xs">
              AI
            </TabsTrigger>
            <TabsTrigger value="context" className="h-7 flex-none px-2.5 text-xs">
              Context
            </TabsTrigger>
          </TabsList>

          <TabsContent value="persona" className="mt-0 flex flex-col gap-4">
            <div className="space-y-2">
                <Label htmlFor="chat-persona">Persona for this chat</Label>
                <Select
                  items={personaItems}
                  value={personaId}
                  onValueChange={(value) => setPersonaId(value ?? "")}
                  disabled={personasLoading || loading || personas.length === 0}
                >
                  <SelectTrigger id="chat-persona" className="w-full">
                    <SelectValue placeholder={personasLoading ? "Loading..." : "Select persona"} />
                  </SelectTrigger>
                  <SelectContent>
                    {personas.map((persona) => (
                      <SelectItem key={persona.id} value={persona.id}>
                        <span className="flex items-center gap-2">
                          <PersonaAvatar name={persona.name} imageUrl={persona.imageUrl} size="xs" />
                          {persona.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!personaId ? (
                  <p className="text-xs text-amber-400">
                    {personas.length === 0
                      ? "Create a persona before you can send messages in this chat."
                      : "Select a persona so characters know who you are in this chat."}
                  </p>
                ) : null}
                <p className="text-xs text-muted-foreground">
                  <Link href={PERSONAS_HOME} className="text-violet-300 hover:underline">
                    Manage personas
                  </Link>
                </p>
            </div>
          </TabsContent>

          <TabsContent value="chat" className="mt-0 flex flex-col gap-4">
            <div className="space-y-2">
                <Label htmlFor="chat-title">Title (optional)</Label>
                <Input
                  id="chat-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Late night chat"
                />
            </div>
          </TabsContent>

          <TabsContent value="ai" className="mt-0 flex flex-col gap-4">
            <RangeField
                label="Temperature"
                value={temperature}
                min={0}
                max={2}
                step={0.1}
                displayValue={temperature.toFixed(1)}
                onChange={setTemperature}
              />
              <RangeField
                label="Max tokens"
                value={maxTokens}
                min={256}
                max={4096}
                step={64}
                displayValue={String(maxTokens)}
                onChange={setMaxTokens}
              />
              <p className="text-xs text-muted-foreground">
                Max reply length per message. Higher values reserve more of the model context window
                for the AI reply, leaving less room for chat history and memory. Your plan allows up
                to {memoryBudgetTokens.toLocaleString()} prompt tokens; the selected model may
                limit this further.
              </p>
              <RangeField
                label="Top P"
                value={topP}
                min={0}
                max={1}
                step={0.05}
                displayValue={topP.toFixed(2)}
                onChange={setTopP}
            />
            <div className="space-y-2 border-t border-border/50 pt-4">
              <Label htmlFor="custom-prompt">Custom instructions (this chat only)</Label>
              <Textarea
                id="custom-prompt"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g. Stay in character as a fantasy innkeeper..."
                rows={4}
              />
            </div>
          </TabsContent>

          <TabsContent value="context" className="mt-0 flex flex-col gap-4">
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Your plan includes{" "}
                <strong>{memoryDepthName ?? "memory depth"}</strong> — up to{" "}
                <strong>{memoryBudgetTokens.toLocaleString()}</strong> tokens in the prompt envelope
                (your selected model may limit this further). This conversation has{" "}
                <strong>{messageCount}</strong> total messages.
              </p>
              <p className="text-sm text-muted-foreground">
                Memory updates automatically after each message. Pinned facts, world state, and
                summaries are injected into the AI context within your plan budget.
              </p>
            </div>

            <ChatMemoryPanels conversationId={conversationId} open={open} messageCount={messageCount} />

            <Accordion className="rounded-lg border border-border/50 px-4">
              <AccordionItem value="custom-memory" className="border-none">
                <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
                  Advanced override (custom memory)
                </AccordionTrigger>
                <AccordionContent className="space-y-2 pb-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="custom-memory">Custom memory</Label>
                    <span className="text-xs text-muted-foreground">
                      {customMemory.length}/{MAX_CUSTOM_MEMORY_CHARS}
                    </span>
                  </div>
                  <Textarea
                    id="custom-memory"
                    value={customMemory}
                    onChange={(e) => setCustomMemory(e.target.value.slice(0, MAX_CUSTOM_MEMORY_CHARS))}
                    placeholder="Manual notes the AI should always remember..."
                    rows={4}
                    maxLength={MAX_CUSTOM_MEMORY_CHARS}
                  />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </TabsContent>
        </Tabs>

        <DialogFooter className="!-mx-0 !-mb-0 mt-1 shrink-0 gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
            Cancel
          </Button>
          <Button type="button" variant="outline" onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save settings"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
