"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CharacterAvatarPicker, uploadCharacterImage } from "@/components/characters/character-avatar-picker";
import { CharacterLorebookEditor, type LoreEntryFormValue } from "@/components/characters/character-lorebook-editor";
import { FormSection } from "@/components/characters/form-section";
import { VariableFieldChips } from "@/components/characters/variable-field-chips";
import {
  DISCOVER_MINE,
  discoverCharacterPath,
  guideCharacterCreationPath,
} from "@kawaii/core/navigation/paths";
import { toast, toastApiError } from "@/lib/toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const VISIBILITY_OPTIONS = ["private", "unlisted", "public"] as const;

const LIMITS = {
  name: 100,
  description: 1000,
  systemPrompt: 8000,
  rules: 4000,
  exampleDialogues: 4000,
  firstMessages: 4000,
  scenario: 4000,
  worldInformation: 8000,
  characterRelationships: 4000,
  authorsNotes: 4000,
  jailbreakResistance: 2000,
  imageGenPrompt: 2000,
} as const;

export interface CharacterFormValues {
  name: string;
  description: string;
  systemPrompt: string;
  rules: string;
  exampleDialogues: string;
  firstMessages: string;
  scenario: string;
  worldInformation: string;
  characterRelationships: string;
  authorsNotes: string;
  jailbreakResistance: string;
  imageGenPrompt: string;
  visibility: string;
  tags: string[];
  imageUrl?: string | null;
  loreEntries?: LoreEntryFormValue[];
}

interface CharacterFormProps {
  mode?: "create" | "edit";
  characterId?: string;
  initialValues?: CharacterFormValues;
  onPreviewChange?: (state: {
    name: string;
    description: string;
    systemPrompt: string;
    rules: string;
    firstMessages: string;
    visibility: string;
    tags: string[];
    imagePreviewUrl: string | null;
  }) => void;
}

function CharCounter({ value, max }: { value: number; max: number }) {
  return (
    <span className="text-xs text-muted-foreground">
      {value}/{max}
    </span>
  );
}

export function CharacterForm({
  mode = "create",
  characterId,
  initialValues,
  onPreviewChange,
}: CharacterFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit";

  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const systemPromptRef = useRef<HTMLTextAreaElement>(null);
  const rulesRef = useRef<HTMLTextAreaElement>(null);
  const exampleDialoguesRef = useRef<HTMLTextAreaElement>(null);
  const firstMessagesRef = useRef<HTMLTextAreaElement>(null);
  const scenarioRef = useRef<HTMLTextAreaElement>(null);
  const worldInformationRef = useRef<HTMLTextAreaElement>(null);
  const characterRelationshipsRef = useRef<HTMLTextAreaElement>(null);
  const authorsNotesRef = useRef<HTMLTextAreaElement>(null);
  const jailbreakResistanceRef = useRef<HTMLTextAreaElement>(null);
  const imageGenPromptRef = useRef<HTMLTextAreaElement>(null);

  const [name, setName] = useState(initialValues?.name ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [systemPrompt, setSystemPrompt] = useState(initialValues?.systemPrompt ?? "");
  const [rules, setRules] = useState(initialValues?.rules ?? "");
  const [exampleDialogues, setExampleDialogues] = useState(initialValues?.exampleDialogues ?? "");
  const [firstMessages, setFirstMessages] = useState(initialValues?.firstMessages ?? "");
  const [scenario, setScenario] = useState(initialValues?.scenario ?? "");
  const [worldInformation, setWorldInformation] = useState(initialValues?.worldInformation ?? "");
  const [characterRelationships, setCharacterRelationships] = useState(
    initialValues?.characterRelationships ?? ""
  );
  const [authorsNotes, setAuthorsNotes] = useState(initialValues?.authorsNotes ?? "");
  const [jailbreakResistance, setJailbreakResistance] = useState(
    initialValues?.jailbreakResistance ?? ""
  );
  const [imageGenPrompt, setImageGenPrompt] = useState(initialValues?.imageGenPrompt ?? "");
  const [loreEntries, setLoreEntries] = useState<LoreEntryFormValue[]>(
    initialValues?.loreEntries ?? []
  );
  const [visibility, setVisibility] = useState(initialValues?.visibility ?? "private");
  const [tags, setTags] = useState<string[]>(initialValues?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function syncPreview(
    overrides: Partial<{
      name: string;
      description: string;
      systemPrompt: string;
      rules: string;
      firstMessages: string;
      visibility: string;
      tags: string[];
      imagePreviewUrl: string | null;
    }> = {}
  ) {
    onPreviewChange?.({
      name,
      description,
      systemPrompt,
      rules,
      firstMessages,
      visibility,
      tags,
      imagePreviewUrl: imagePreviewUrl ?? initialValues?.imageUrl ?? null,
      ...overrides,
    });
  }

  function handleImageFileChange(file: File | null) {
    setImageFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreviewUrl(url);
      syncPreview({ imagePreviewUrl: url });
    } else {
      setImagePreviewUrl(null);
      syncPreview({ imagePreviewUrl: initialValues?.imageUrl ?? null });
    }
  }

  function addTag() {
    const value = tagInput.trim().toLowerCase();
    if (!value || tags.includes(value) || tags.length >= 10) return;
    const next = [...tags, value];
    setTags(next);
    setTagInput("");
    syncPreview({ tags: next });
  }

  function removeTag(tag: string) {
    const next = tags.filter((t) => t !== tag);
    setTags(next);
    syncPreview({ tags: next });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const body = {
      name,
      description,
      systemPrompt,
      rules,
      exampleDialogues,
      firstMessages,
      scenario: scenario || undefined,
      worldInformation: worldInformation || undefined,
      characterRelationships: characterRelationships || undefined,
      authorsNotes: authorsNotes || undefined,
      jailbreakResistance: jailbreakResistance || undefined,
      imageGenPrompt: imageGenPrompt || undefined,
      visibility,
      tags,
    };

    const url = isEdit && characterId ? `/api/characters/${characterId}` : "/api/characters";
    const method = isEdit ? "PATCH" : "POST";

    try {
      if (isEdit && characterId && imageFile) {
        await uploadCharacterImage(characterId, imageFile);
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || (isEdit ? "Failed to update character" : "Failed to create character"));
      }

      const character = await res.json();
      const targetId = (isEdit && characterId ? characterId : character.id) as string;

      if (loreEntries.length > 0) {
        await fetch(`/api/characters/${targetId}/lore`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ entries: loreEntries }),
        });
      }

      if (!isEdit && imageFile) {
        await uploadCharacterImage(targetId, imageFile);
      }

      toast.success(isEdit ? "Character saved" : "Character created");
      router.push(discoverCharacterPath(targetId));
      router.refresh();
    } catch (err) {
      toastApiError(err, isEdit ? "Failed to update character" : "Failed to create character");
      setLoading(false);
    }
  }

  const cancelHref =
    isEdit && characterId ? discoverCharacterPath(characterId) : DISCOVER_MINE;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <FormSection
        title="Identity"
        description="Name, description, and cover image shown on Discover."
        guideHref={guideCharacterCreationPath()}
        guideLabel="Getting started"
      >
        <CharacterAvatarPicker
          characterName={name}
          characterDescription={description}
          currentImageUrl={initialValues?.imageUrl}
          onFileChange={handleImageFileChange}
        />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="name">Name</Label>
            <CharCounter value={name.length} max={LIMITS.name} />
          </div>
          <Input
            id="name"
            name="name"
            required
            maxLength={LIMITS.name}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              syncPreview({ name: e.target.value });
            }}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="description">Description</Label>
            <CharCounter value={description.length} max={LIMITS.description} />
          </div>
          <Textarea
            id="description"
            ref={descriptionRef}
            name="description"
            maxLength={LIMITS.description}
            rows={3}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              syncPreview({ description: e.target.value });
            }}
          />
          <VariableFieldChips field="description" textareaRef={descriptionRef} />
        </div>
      </FormSection>

      <FormSection
        title="Personality"
        description="Core voice and behavior constraints injected into every chat."
        guideHref={guideCharacterCreationPath("personality")}
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="systemPrompt">System prompt</Label>
            <CharCounter value={systemPrompt.length} max={LIMITS.systemPrompt} />
          </div>
          <Textarea
            id="systemPrompt"
            ref={systemPromptRef}
            name="systemPrompt"
            required
            maxLength={LIMITS.systemPrompt}
            rows={6}
            placeholder="Describe personality, backstory, tone, and how the character speaks..."
            value={systemPrompt}
            onChange={(e) => {
              setSystemPrompt(e.target.value);
              syncPreview({ systemPrompt: e.target.value });
            }}
          />
          <VariableFieldChips field="systemPrompt" textareaRef={systemPromptRef} />
        </div>

        <Accordion className="rounded-lg border border-border/50 px-4">
          <AccordionItem value="rules" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Behavior rules (optional)
            </AccordionTrigger>
            <AccordionContent className="space-y-2 pb-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="rules">Rules</Label>
                <CharCounter value={rules.length} max={LIMITS.rules} />
              </div>
              <Textarea
                id="rules"
                ref={rulesRef}
                name="rules"
                maxLength={LIMITS.rules}
                rows={4}
                placeholder="Hard do/don't constraints for the AI..."
                value={rules}
                onChange={(e) => {
                  setRules(e.target.value);
                  syncPreview({ rules: e.target.value });
                }}
              />
              <VariableFieldChips field="rules" textareaRef={rulesRef} />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </FormSection>

      <FormSection
        title="Scenario"
        description="Opening scene or situation injected when a user starts a new chat."
        guideHref={guideCharacterCreationPath("scenario")}
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="scenario">Scenario</Label>
            <CharCounter value={scenario.length} max={LIMITS.scenario} />
          </div>
          <Textarea
            id="scenario"
            ref={scenarioRef}
            name="scenario"
            maxLength={LIMITS.scenario}
            rows={4}
            placeholder="You meet {{char}} at a moonlit candy shop..."
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
          />
          <VariableFieldChips field="scenario" textareaRef={scenarioRef} />
        </div>
      </FormSection>

      <FormSection
        title="Conversation"
        description="Few-shot examples and opening messages for stronger first impressions."
        guideHref={guideCharacterCreationPath("dialogues")}
        guideLabel="Dialogues guide"
      >
        <Accordion className="rounded-lg border border-border/50 px-4">
          <AccordionItem value="examples" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Example dialogues (optional)
            </AccordionTrigger>
            <AccordionContent className="space-y-2 pb-4">
              <p className="text-xs text-muted-foreground">
                Use <code className="text-[10px]">User:</code> and{" "}
                <code className="text-[10px]">Assistant:</code> prefixes.{" "}
                <Link
                  href={guideCharacterCreationPath("dialogues")}
                  className="text-violet-300 hover:underline"
                >
                  Format guide
                </Link>
              </p>
              <Textarea
                id="exampleDialogues"
                ref={exampleDialoguesRef}
                name="exampleDialogues"
                maxLength={LIMITS.exampleDialogues}
                rows={6}
                placeholder={`User: Hey, who are you?\nAssistant: I'm Luna, a rogue mage from the northern wastes.`}
                value={exampleDialogues}
                onChange={(e) => setExampleDialogues(e.target.value)}
              />
              <VariableFieldChips field="exampleDialogues" textareaRef={exampleDialoguesRef} />
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="firstMessages">Opening messages</Label>
            <CharCounter value={firstMessages.length} max={LIMITS.firstMessages} />
          </div>
          <p className="text-xs text-muted-foreground">
            Shown when a user starts a new chat.{" "}
            <Link
              href={guideCharacterCreationPath("greetings")}
              className="text-violet-300 hover:underline"
            >
              Greetings guide
            </Link>
          </p>
          <Textarea
            id="firstMessages"
            ref={firstMessagesRef}
            name="firstMessages"
            maxLength={LIMITS.firstMessages}
            rows={5}
            placeholder={`Assistant: *looks up* Oh—hello, {{user}}. Stay a while?`}
            value={firstMessages}
            onChange={(e) => {
              setFirstMessages(e.target.value);
              syncPreview({ firstMessages: e.target.value });
            }}
          />
          <VariableFieldChips field="firstMessages" textareaRef={firstMessagesRef} />
        </div>

        <p className="text-xs text-muted-foreground">
          <Link
            href={guideCharacterCreationPath("variables")}
            className="text-violet-300 hover:underline"
          >
            View complete variable reference
          </Link>
        </p>
      </FormSection>

      <FormSection
        title="Advanced settings"
        description="Optional lorebook, world info, and creator-only prompt enhancements."
        guideHref={guideCharacterCreationPath("advanced")}
      >
        <Accordion className="rounded-lg border border-border/50 px-4">
          <AccordionItem value="lorebook" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Lorebook
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <CharacterLorebookEditor
                characterId={characterId}
                entries={loreEntries}
                onChange={setLoreEntries}
                profileForGenerate={{ name, description, systemPrompt, scenario, rules }}
              />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="world" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              World information
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <Textarea
                ref={worldInformationRef}
                maxLength={LIMITS.worldInformation}
                rows={4}
                value={worldInformation}
                onChange={(e) => setWorldInformation(e.target.value)}
              />
              <VariableFieldChips field="worldInformation" textareaRef={worldInformationRef} />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="relationships" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Character relationships
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <Textarea
                ref={characterRelationshipsRef}
                maxLength={LIMITS.characterRelationships}
                rows={3}
                value={characterRelationships}
                onChange={(e) => setCharacterRelationships(e.target.value)}
              />
              <VariableFieldChips
                field="characterRelationships"
                textareaRef={characterRelationshipsRef}
              />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="authors-notes" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Author&apos;s notes
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <Textarea
                ref={authorsNotesRef}
                maxLength={LIMITS.authorsNotes}
                rows={3}
                value={authorsNotes}
                onChange={(e) => setAuthorsNotes(e.target.value)}
              />
              <VariableFieldChips field="authorsNotes" textareaRef={authorsNotesRef} />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="jailbreak" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Jailbreak resistance
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <Textarea
                ref={jailbreakResistanceRef}
                maxLength={LIMITS.jailbreakResistance}
                rows={3}
                value={jailbreakResistance}
                onChange={(e) => setJailbreakResistance(e.target.value)}
              />
              <VariableFieldChips field="jailbreakResistance" textareaRef={jailbreakResistanceRef} />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="image-prompt" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Image generation prompt
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <Textarea
                ref={imageGenPromptRef}
                maxLength={LIMITS.imageGenPrompt}
                rows={3}
                value={imageGenPrompt}
                onChange={(e) => setImageGenPrompt(e.target.value)}
              />
              <VariableFieldChips field="imageGenPrompt" textareaRef={imageGenPromptRef} />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </FormSection>

      <FormSection
        title="Publish"
        description="Control who can find and chat with your character."
        guideHref={guideCharacterCreationPath("publishing")}
      >
        <div className="space-y-2">
          <Label htmlFor="visibility">Visibility</Label>
          <Select
            value={visibility}
            onValueChange={(v) => {
              if (v) {
                setVisibility(v);
                syncPreview({ visibility: v });
              }
            }}
          >
            <SelectTrigger id="visibility" className="w-full">
              <SelectValue placeholder="Select visibility" />
            </SelectTrigger>
            <SelectContent>
              {VISIBILITY_OPTIONS.map((option) => (
                <SelectItem key={option} value={option} className="capitalize">
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tags">Tags</Label>
          <div className="flex gap-2">
            <Input
              id="tags"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag();
                }
              }}
              maxLength={30}
              placeholder="Add a tag and press Enter"
            />
            <Button type="button" variant="outline" size="sm" className="shrink-0" onClick={addTag}>
              Add
            </Button>
          </div>
          {tags.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="gap-1 pr-1 capitalize"
                >
                  {tag}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-5 rounded-sm"
                    onClick={() => removeTag(tag)}
                    aria-label={`Remove tag ${tag}`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          ) : null}
        </div>
      </FormSection>

      <div className="sticky bottom-0 z-10 -mx-1 border-t border-border/50 bg-background/95 px-1 py-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={loading}>
            {loading ? (isEdit ? "Saving..." : "Creating...") : isEdit ? "Save changes" : "Create character"}
          </Button>
          <Button type="button" variant="outline" asChild disabled={loading}>
            <Link href={cancelHref}>Cancel</Link>
          </Button>
          {!isEdit ? (
            <Link
              href={guideCharacterCreationPath()}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Read the creation guide
            </Link>
          ) : null}
        </div>
      </div>
    </form>
  );
}
