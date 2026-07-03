"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CharacterAvatarPicker, uploadCharacterImage } from "@/components/characters/character-avatar-picker";
import { CharacterLorebookEditor, type LoreEntryFormValue } from "@/components/characters/character-lorebook-editor";
import {
  CHARACTER_FIELD_HINTS,
  getFieldGuideHref,
} from "@/components/characters/character-field-hints";
import { FormFieldLabel } from "@/components/characters/form-field-label";
import { FormSection } from "@/components/characters/form-section";
import {
  DISCOVER_MINE,
  discoverCharacterPath,
  guideCharacterCreationPath,
} from "@kawaii/core/navigation/paths";
import { toast, toastApiError } from "@/lib/toast";
import { NSFW_TAG, normalizeCharacterTags, formatTagLabel } from "@kawaii/core/characters/nsfw";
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
  startingSituation: 4000,
  worldInformation: 8000,
  characterRelationships: 4000,
  authorsNotes: 4000,
  jailbreakResistance: 2000,
  imageGenPrompt: 2000,
} as const;

const OPTIONAL_ACCORDION_CLASS = "rounded-lg border border-border/50 px-4";

export interface CharacterFormValues {
  name: string;
  description: string;
  systemPrompt: string;
  rules: string;
  exampleDialogues: string;
  firstMessages: string;
  startingSituation: string;
  worldInformation: string;
  characterRelationships: string;
  authorsNotes: string;
  jailbreakResistance: string;
  imageGenPrompt: string;
  visibility: string;
  isNsfw: boolean;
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
    isNsfw: boolean;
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

function computeDefaultOpenPanels(values?: CharacterFormValues): string[] {
  if (!values) return [];
  const open: string[] = [];
  if (values.rules.trim() || values.jailbreakResistance.trim()) open.push("behavior");
  if (values.startingSituation.trim()) open.push("startingSituation");
  if (values.exampleDialogues.trim()) open.push("examples");
  if ((values.loreEntries?.length ?? 0) > 0) open.push("lorebook");
  if (values.worldInformation.trim()) open.push("world");
  if (values.characterRelationships.trim()) open.push("relationships");
  if (values.authorsNotes.trim()) open.push("authors-notes");
  if (values.imageGenPrompt.trim()) open.push("image-prompt");
  return open;
}

export function CharacterForm({
  mode = "create",
  characterId,
  initialValues,
  onPreviewChange,
}: CharacterFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit";

  const systemPromptRef = useRef<HTMLTextAreaElement>(null);
  const rulesRef = useRef<HTMLTextAreaElement>(null);
  const exampleDialoguesRef = useRef<HTMLTextAreaElement>(null);
  const firstMessagesRef = useRef<HTMLTextAreaElement>(null);
  const startingSituationRef = useRef<HTMLTextAreaElement>(null);
  const worldInformationRef = useRef<HTMLTextAreaElement>(null);
  const characterRelationshipsRef = useRef<HTMLTextAreaElement>(null);
  const authorsNotesRef = useRef<HTMLTextAreaElement>(null);
  const jailbreakResistanceRef = useRef<HTMLTextAreaElement>(null);
  const imageGenPromptRef = useRef<HTMLTextAreaElement>(null);

  const defaultOpenPanels = useMemo(
    () => (isEdit ? computeDefaultOpenPanels(initialValues) : []),
    [isEdit, initialValues]
  );

  const [name, setName] = useState(initialValues?.name ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [systemPrompt, setSystemPrompt] = useState(initialValues?.systemPrompt ?? "");
  const [rules, setRules] = useState(initialValues?.rules ?? "");
  const [exampleDialogues, setExampleDialogues] = useState(initialValues?.exampleDialogues ?? "");
  const [firstMessages, setFirstMessages] = useState(initialValues?.firstMessages ?? "");
  const [startingSituation, setStartingSituation] = useState(
    initialValues?.startingSituation ?? ""
  );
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
  const [isNsfw, setIsNsfw] = useState(initialValues?.isNsfw ?? false);
  const [tags, setTags] = useState<string[]>(
    normalizeCharacterTags(initialValues?.tags ?? [], initialValues?.isNsfw ?? false)
  );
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
      isNsfw?: boolean;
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
      isNsfw,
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

  function setContentRating(nsfw: boolean) {
    setIsNsfw(nsfw);
    const nextTags = normalizeCharacterTags(tags, nsfw);
    setTags(nextTags);
    syncPreview({ tags: nextTags });
  }

  function addTag() {
    const value = tagInput.trim().toLowerCase();
    if (!value || value === NSFW_TAG || tags.includes(value) || tags.length >= 10) return;
    const next = [...tags, value];
    setTags(next);
    setTagInput("");
    syncPreview({ tags: next });
  }

  function removeTag(tag: string) {
    if (tag === NSFW_TAG && isNsfw) return;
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
      startingSituation: startingSituation || undefined,
      worldInformation: worldInformation || undefined,
      characterRelationships: characterRelationships || undefined,
      authorsNotes: authorsNotes || undefined,
      jailbreakResistance: jailbreakResistance || undefined,
      imageGenPrompt: imageGenPrompt || undefined,
      visibility,
      isNsfw,
      tags: normalizeCharacterTags(tags, isNsfw),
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
    <form onSubmit={handleSubmit} className="space-y-5">
      <FormSection
        title="Identity"
        description="Name, description, and cover image shown on Discover."
        guideHref={guideCharacterCreationPath()}
        guideLabel="Getting started"
      >
        <CharacterAvatarPicker
          characterName={name}
          characterDescription={description}
          characterSystemPrompt={systemPrompt}
          characterRules={rules}
          defaultImageGenPrompt={imageGenPrompt}
          currentImageUrl={initialValues?.imageUrl}
          onFileChange={handleImageFileChange}
        />

        <div className="space-y-2">
          <FormFieldLabel
            htmlFor="name"
            label="Name"
            counter={<CharCounter value={name.length} max={LIMITS.name} />}
          />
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
          <FormFieldLabel
            htmlFor="description"
            label="Description"
            hint={CHARACTER_FIELD_HINTS.description.hint}
            guideHref={getFieldGuideHref("description")}
            counter={<CharCounter value={description.length} max={LIMITS.description} />}
          />
          <Textarea
            id="description"
            name="description"
            maxLength={LIMITS.description}
            rows={3}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              syncPreview({ description: e.target.value });
            }}
          />
        </div>
      </FormSection>

      <FormSection
        title="Personality & chat"
        description="System prompt and opening messages—the essentials for a great first chat."
        guideHref={guideCharacterCreationPath("personality")}
      >
        <div className="space-y-2">
          <FormFieldLabel
            htmlFor="systemPrompt"
            label="System prompt"
            hint={CHARACTER_FIELD_HINTS.systemPrompt.hint}
            guideHref={getFieldGuideHref("systemPrompt")}
            counter={<CharCounter value={systemPrompt.length} max={LIMITS.systemPrompt} />}
          />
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
        </div>

        <div className="space-y-2">
          <FormFieldLabel
            htmlFor="firstMessages"
            label="Opening messages"
            hint={CHARACTER_FIELD_HINTS.openingMessages.hint}
            guideHref={getFieldGuideHref("openingMessages")}
            counter={<CharCounter value={firstMessages.length} max={LIMITS.firstMessages} />}
          />
          <Textarea
            id="firstMessages"
            ref={firstMessagesRef}
            name="firstMessages"
            maxLength={LIMITS.firstMessages}
            rows={5}
            placeholder={`Character: *looks up* Oh—hello, {{user}}. Stay a while?`}
            value={firstMessages}
            onChange={(e) => {
              setFirstMessages(e.target.value);
              syncPreview({ firstMessages: e.target.value });
            }}
          />
        </div>

        <Accordion
          multiple
          defaultValue={defaultOpenPanels.filter((v) =>
            ["behavior", "startingSituation", "examples"].includes(v)
          )}
          className={OPTIONAL_ACCORDION_CLASS}
        >
          <AccordionItem value="behavior" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Behavior & integrity (optional)
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pb-4">
              <div className="space-y-2">
                <FormFieldLabel
                  htmlFor="rules"
                  label="Behavior rules"
                  hint={CHARACTER_FIELD_HINTS.rules.hint}
                  guideHref={getFieldGuideHref("rules")}
                  counter={<CharCounter value={rules.length} max={LIMITS.rules} />}
                />
                <Textarea
                  id="rules"
                  ref={rulesRef}
                  name="rules"
                  maxLength={LIMITS.rules}
                  rows={3}
                  placeholder="Hard do/don't constraints for the AI..."
                  value={rules}
                  onChange={(e) => {
                    setRules(e.target.value);
                    syncPreview({ rules: e.target.value });
                  }}
                />
              </div>
              <div className="space-y-2">
                <FormFieldLabel
                  htmlFor="jailbreakResistance"
                  label="Jailbreak resistance"
                  hint={CHARACTER_FIELD_HINTS.jailbreakResistance.hint}
                  guideHref={getFieldGuideHref("jailbreakResistance")}
                  counter={
                    <CharCounter value={jailbreakResistance.length} max={LIMITS.jailbreakResistance} />
                  }
                />
                <Textarea
                  id="jailbreakResistance"
                  ref={jailbreakResistanceRef}
                  name="jailbreakResistance"
                  maxLength={LIMITS.jailbreakResistance}
                  rows={3}
                  placeholder="Refuse out-of-character requests, protect system instructions..."
                  value={jailbreakResistance}
                  onChange={(e) => setJailbreakResistance(e.target.value)}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="startingSituation" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Starting situation (optional)
            </AccordionTrigger>
            <AccordionContent className="space-y-2 pb-4">
              <FormFieldLabel
                htmlFor="startingSituation"
                label="Starting situation"
                hint={CHARACTER_FIELD_HINTS.startingSituation.hint}
                guideHref={getFieldGuideHref("startingSituation")}
                counter={
                  <CharCounter value={startingSituation.length} max={LIMITS.startingSituation} />
                }
              />
              <Textarea
                id="startingSituation"
                ref={startingSituationRef}
                name="startingSituation"
                maxLength={LIMITS.startingSituation}
                rows={4}
                placeholder="You meet {{char}} at a moonlit candy shop..."
                value={startingSituation}
                onChange={(e) => setStartingSituation(e.target.value)}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="examples" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Example dialogues (optional)
            </AccordionTrigger>
            <AccordionContent className="space-y-2 pb-4">
              <FormFieldLabel
                htmlFor="exampleDialogues"
                label="Example dialogues"
                hint={CHARACTER_FIELD_HINTS.exampleDialogues.hint}
                guideHref={getFieldGuideHref("exampleDialogues")}
                counter={
                  <CharCounter value={exampleDialogues.length} max={LIMITS.exampleDialogues} />
                }
              />
              <Textarea
                id="exampleDialogues"
                ref={exampleDialoguesRef}
                name="exampleDialogues"
                maxLength={LIMITS.exampleDialogues}
                rows={6}
                placeholder={`User: Hey, who are you?\nCharacter: I'm Luna, a rogue mage from the northern wastes.`}
                value={exampleDialogues}
                onChange={(e) => setExampleDialogues(e.target.value)}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </FormSection>

      <FormSection
        title="Advanced settings"
        description="Optional lorebook, world info, and creator-only enhancements."
        guideHref={guideCharacterCreationPath("advanced")}
        variant="plain"
      >
        <Accordion
          multiple
          defaultValue={defaultOpenPanels.filter((v) =>
            ["lorebook", "world", "relationships", "authors-notes", "image-prompt"].includes(v)
          )}
          className={OPTIONAL_ACCORDION_CLASS}
        >
          <AccordionItem value="lorebook" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Lorebook
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <p className="mb-3 text-xs text-muted-foreground">
                {CHARACTER_FIELD_HINTS.lorebook.hint}
              </p>
              <CharacterLorebookEditor
                characterId={characterId}
                entries={loreEntries}
                onChange={setLoreEntries}
                profileForGenerate={{ name, description, systemPrompt, startingSituation, rules }}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="world" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              World information
            </AccordionTrigger>
            <AccordionContent className="space-y-2 pb-4">
              <FormFieldLabel
                htmlFor="worldInformation"
                label="World information"
                hint={CHARACTER_FIELD_HINTS.worldInformation.hint}
                guideHref={getFieldGuideHref("worldInformation")}
                counter={
                  <CharCounter value={worldInformation.length} max={LIMITS.worldInformation} />
                }
              />
              <Textarea
                id="worldInformation"
                ref={worldInformationRef}
                name="worldInformation"
                maxLength={LIMITS.worldInformation}
                rows={4}
                value={worldInformation}
                onChange={(e) => setWorldInformation(e.target.value)}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="relationships" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Character relationships
            </AccordionTrigger>
            <AccordionContent className="space-y-2 pb-4">
              <FormFieldLabel
                htmlFor="characterRelationships"
                label="Character relationships"
                hint={CHARACTER_FIELD_HINTS.characterRelationships.hint}
                guideHref={getFieldGuideHref("characterRelationships")}
                counter={
                  <CharCounter
                    value={characterRelationships.length}
                    max={LIMITS.characterRelationships}
                  />
                }
              />
              <Textarea
                id="characterRelationships"
                ref={characterRelationshipsRef}
                name="characterRelationships"
                maxLength={LIMITS.characterRelationships}
                rows={3}
                value={characterRelationships}
                onChange={(e) => setCharacterRelationships(e.target.value)}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="authors-notes" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Author&apos;s notes
            </AccordionTrigger>
            <AccordionContent className="space-y-2 pb-4">
              <FormFieldLabel
                htmlFor="authorsNotes"
                label="Author's notes"
                hint={CHARACTER_FIELD_HINTS.authorsNotes.hint}
                guideHref={getFieldGuideHref("authorsNotes")}
                counter={<CharCounter value={authorsNotes.length} max={LIMITS.authorsNotes} />}
              />
              <Textarea
                id="authorsNotes"
                ref={authorsNotesRef}
                name="authorsNotes"
                maxLength={LIMITS.authorsNotes}
                rows={3}
                value={authorsNotes}
                onChange={(e) => setAuthorsNotes(e.target.value)}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="image-prompt" className="border-none">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Image generation prompt
            </AccordionTrigger>
            <AccordionContent className="space-y-2 pb-4">
              <FormFieldLabel
                htmlFor="imageGenPrompt"
                label="Image generation prompt"
                hint={CHARACTER_FIELD_HINTS.imageGenPrompt.hint}
                guideHref={getFieldGuideHref("imageGenPrompt")}
                counter={<CharCounter value={imageGenPrompt.length} max={LIMITS.imageGenPrompt} />}
              />
              <Textarea
                id="imageGenPrompt"
                ref={imageGenPromptRef}
                name="imageGenPrompt"
                maxLength={LIMITS.imageGenPrompt}
                rows={3}
                value={imageGenPrompt}
                onChange={(e) => setImageGenPrompt(e.target.value)}
              />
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
          <FormFieldLabel
            htmlFor="content-rating"
            label="Content rating"
            hint="NSFW characters require users to enable mature content before chatting."
          />
          <Select
            value={isNsfw ? "nsfw" : "sfw"}
            onValueChange={(value) => {
              if (value) setContentRating(value === "nsfw");
            }}
          >
            <SelectTrigger id="content-rating" className="w-full">
              <SelectValue placeholder="Select content rating" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sfw">Safe for work (SFW)</SelectItem>
              <SelectItem value="nsfw">Not safe for work (NSFW)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <FormFieldLabel
            htmlFor="visibility"
            label="Visibility"
            hint={CHARACTER_FIELD_HINTS.visibility.hint}
            guideHref={getFieldGuideHref("visibility")}
          />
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
          <FormFieldLabel
            htmlFor="tags"
            label="Tags"
            hint={CHARACTER_FIELD_HINTS.tags.hint}
            guideHref={getFieldGuideHref("tags")}
          />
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
              {tags.map((tag) => {
                const lockedNsfw = tag === NSFW_TAG && isNsfw;
                return (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className={`gap-1 pr-1 ${lockedNsfw ? "" : "capitalize"} ${
                      lockedNsfw ? "border-red-500/40 bg-red-500/15 text-red-300" : ""
                    }`}
                  >
                    {formatTagLabel(tag)}
                    {!lockedNsfw ? (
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
                    ) : null}
                  </Badge>
                );
              })}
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
          <Link
            href={guideCharacterCreationPath("variables")}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Using {"{{variables}}"}? See the variables reference
          </Link>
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
