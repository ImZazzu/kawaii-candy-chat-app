"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GlowCard } from "@/components/glow-card";
import { Separator } from "@/components/ui/separator";
import { CharacterAvatarPicker, uploadCharacterImage } from "@/components/characters/character-avatar-picker";
import { CharacterVariablesReference } from "@/components/characters/character-variables-reference";
import { DISCOVER_MINE, discoverCharacterPath } from "@kawaii/core/navigation/paths";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const VISIBILITY_OPTIONS = ["private", "unlisted", "public"] as const;

export interface CharacterFormValues {
  name: string;
  description: string;
  systemPrompt: string;
  rules: string;
  exampleDialogues: string;
  firstMessages: string;
  visibility: string;
  tags: string[];
  imageUrl?: string | null;
}

interface CharacterFormProps {
  mode?: "create" | "edit";
  characterId?: string;
  initialValues?: CharacterFormValues;
}

export function CharacterForm({ mode = "create", characterId, initialValues }: CharacterFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit";

  const [name, setName] = useState(initialValues?.name ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [systemPrompt, setSystemPrompt] = useState(initialValues?.systemPrompt ?? "");
  const [rules, setRules] = useState(initialValues?.rules ?? "");
  const [exampleDialogues, setExampleDialogues] = useState(initialValues?.exampleDialogues ?? "");
  const [firstMessages, setFirstMessages] = useState(initialValues?.firstMessages ?? "");
  const [visibility, setVisibility] = useState(initialValues?.visibility ?? "private");
  const [tags, setTags] = useState<string[]>(initialValues?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function addTag() {
    const value = tagInput.trim().toLowerCase();
    if (!value) return;
    if (tags.includes(value)) return;
    if (tags.length >= 10) return;
    setTags([...tags, value]);
    setTagInput("");
  }

  function removeTag(tag: string) {
    setTags(tags.filter((t) => t !== tag));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const body = {
      name,
      description,
      systemPrompt,
      rules,
      exampleDialogues,
      firstMessages,
      visibility,
      tags,
    };

    const url = isEdit && characterId ? `/api/characters/${characterId}` : "/api/characters";
    const method = isEdit ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || (isEdit ? "Failed to update bot" : "Failed to create bot"));
      }

      const character = await res.json();

      if (imageFile) {
        await uploadCharacterImage(character.id, imageFile);
      }

      router.push(discoverCharacterPath(character.id));
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <GlowCard className="w-full max-w-2xl p-6">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="text-xl">{isEdit ? "Edit Bot" : "Create Bot"}</CardTitle>
        <CardDescription>
          {isEdit
            ? "Update your character's personality, rules, and visibility."
            : "Define your character's personality and share it with the community."}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <CharacterAvatarPicker
            characterName={name}
            characterDescription={description}
            currentImageUrl={initialValues?.imageUrl}
            onFileChange={setImageFile}
          />

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              name="name"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="systemPrompt">System Prompt</Label>
            <p className="text-sm text-muted-foreground">
              Defines personality and backstory. Combined with your bot&apos;s name, description, and
              rules when chatting.
            </p>
            <Textarea
              id="systemPrompt"
              name="systemPrompt"
              required
              maxLength={8000}
              rows={6}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="rules">Behavior Rules</Label>
            <p className="text-sm text-muted-foreground">
              Do/don&apos;t constraints for your character. Injected into the system message at chat
              time—not just shown on the detail page.
            </p>
            <Textarea
              id="rules"
              name="rules"
              maxLength={4000}
              rows={4}
              value={rules}
              onChange={(e) => setRules(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="exampleDialogues">Example Dialogues</Label>
            <p className="text-sm text-muted-foreground">
              Few-shot examples prepended to each chat request. Use{" "}
              <code className="text-xs">User:</code> and <code className="text-xs">Assistant:</code>{" "}
              prefixes on each line.
            </p>
            <Textarea
              id="exampleDialogues"
              name="exampleDialogues"
              maxLength={4000}
              rows={6}
              placeholder={`User: Hey, who are you?\nAssistant: I'm Luna, a rogue mage from the northern wastes.\nUser: Tell me about your magic.\nAssistant: *leans in* Fire and shadow—nothing subtle.`}
              value={exampleDialogues}
              onChange={(e) => setExampleDialogues(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="firstMessages">Opening Messages</Label>
            <p className="text-sm text-muted-foreground">
              Shown automatically when someone starts a new chat. Plain text works (treated as the
              bot speaking). For multiple messages, separate paragraphs with a blank line, or use{" "}
              <code className="text-xs">Assistant:</code> / <code className="text-xs">User:</code>{" "}
              prefixes. Variables like <code className="text-xs">{`{{char}}`}</code> and{" "}
              <code className="text-xs">{`{{user}}`}</code> are supported.
            </p>
            <Textarea
              id="firstMessages"
              name="firstMessages"
              maxLength={4000}
              rows={6}
              placeholder={`Assistant: *looks up from her book* Oh—hello, {{user}}. I wasn't expecting company.\nAssistant: *smiles softly* Stay a while?`}
              value={firstMessages}
              onChange={(e) => setFirstMessages(e.target.value)}
            />
          </div>

          <CharacterVariablesReference />

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="visibility">Visibility</Label>
            <Select value={visibility} onValueChange={(v) => v && setVisibility(v)}>
              <SelectTrigger className="w-full">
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
              <Button type="button" variant="secondary" onClick={addTag}>
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="cursor-pointer" onClick={() => removeTag(tag)}>
                  {tag} x
                </Badge>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex gap-3">
            <Button type="button" variant="outline" className="flex-1" asChild disabled={loading}>
              <Link href={isEdit && characterId ? discoverCharacterPath(characterId) : DISCOVER_MINE}>Cancel</Link>
            </Button>
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? (isEdit ? "Saving..." : "Creating...") : isEdit ? "Save Changes" : "Create Bot"}
            </Button>
          </div>
        </div>
      </form>
    </GlowCard>
  );
}
