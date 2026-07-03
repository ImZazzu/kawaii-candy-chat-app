"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PersonaPreview } from "./persona-preview";
import { PersonaImageUpload, uploadPersonaImage } from "@/components/personas/persona-image-upload";
import { toast, toastApiError } from "@/lib/toast";
import { PERSONAS_HOME } from "@kawaii/core/navigation/paths";
import {
  PERSONA_APPEARANCE_MAX,
  PERSONA_BACKGROUND_MAX,
  PERSONA_NAME_MAX,
  PERSONA_PERSONALITY_MAX,
  PERSONA_PRONOUNS_MAX,
  PERSONA_SPEAKING_STYLE_MAX,
} from "@kawaii/core/persona/schema";

export interface PersonaFormValues {
  name: string;
  appearance: string;
  personality: string;
  background: string;
  speakingStyle: string;
  pronouns: string;
  imageUrl?: string | null;
}

interface PersonaFormProps {
  mode: "create" | "edit";
  personaId?: string;
  initialValues?: PersonaFormValues;
}

const emptyValues: PersonaFormValues = {
  name: "",
  appearance: "",
  personality: "",
  background: "",
  speakingStyle: "",
  pronouns: "",
};

export function PersonaForm({ mode, personaId, initialValues }: PersonaFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<PersonaFormValues>(initialValues ?? emptyValues);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  function updateField<K extends keyof PersonaFormValues>(field: K, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const body = {
      name: values.name.trim(),
      appearance: values.appearance.trim(),
      personality: values.personality.trim(),
      background: values.background.trim() || undefined,
      speakingStyle: values.speakingStyle.trim() || undefined,
      pronouns: values.pronouns.trim() || undefined,
    };

    try {
      const url = mode === "create" ? "/api/user/personas" : `/api/user/personas/${personaId}`;
      const method = mode === "create" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "Failed to save persona");
      }

      const savedPersonaId = mode === "create" ? (data.id as string | undefined) : personaId;
      if (imageFile && savedPersonaId) {
        await uploadPersonaImage(savedPersonaId, imageFile);
      }

      toast.success(mode === "create" ? "Persona created" : "Persona updated");
      router.push(PERSONAS_HOME);
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to save persona");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <GlowCard className="space-y-4 p-6">
        <PersonaImageUpload
          personaName={values.name}
          currentImageUrl={initialValues?.imageUrl}
          onFileChange={setImageFile}
        />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="persona-name">Name</Label>
            <span className="text-xs text-muted-foreground">
              {values.name.length}/{PERSONA_NAME_MAX}
            </span>
          </div>
          <Input
            id="persona-name"
            value={values.name}
            onChange={(e) => updateField("name", e.target.value.slice(0, PERSONA_NAME_MAX))}
            placeholder="How characters should address you"
            required
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="persona-appearance">Appearance</Label>
            <span className="text-xs text-muted-foreground">
              {values.appearance.length}/{PERSONA_APPEARANCE_MAX}
            </span>
          </div>
          <Textarea
            id="persona-appearance"
            value={values.appearance}
            onChange={(e) => updateField("appearance", e.target.value.slice(0, PERSONA_APPEARANCE_MAX))}
            placeholder="Age, build, clothing, distinctive features..."
            rows={4}
            required
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="persona-personality">Personality</Label>
            <span className="text-xs text-muted-foreground">
              {values.personality.length}/{PERSONA_PERSONALITY_MAX}
            </span>
          </div>
          <Textarea
            id="persona-personality"
            value={values.personality}
            onChange={(e) => updateField("personality", e.target.value.slice(0, PERSONA_PERSONALITY_MAX))}
            placeholder="Traits, temperament, motivations..."
            rows={4}
            required
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="persona-background">Background (optional)</Label>
            <span className="text-xs text-muted-foreground">
              {values.background.length}/{PERSONA_BACKGROUND_MAX}
            </span>
          </div>
          <Textarea
            id="persona-background"
            value={values.background}
            onChange={(e) => updateField("background", e.target.value.slice(0, PERSONA_BACKGROUND_MAX))}
            placeholder="History, occupation, relationships..."
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="persona-speaking-style">Speaking style (optional)</Label>
            <span className="text-xs text-muted-foreground">
              {values.speakingStyle.length}/{PERSONA_SPEAKING_STYLE_MAX}
            </span>
          </div>
          <Textarea
            id="persona-speaking-style"
            value={values.speakingStyle}
            onChange={(e) =>
              updateField("speakingStyle", e.target.value.slice(0, PERSONA_SPEAKING_STYLE_MAX))
            }
            placeholder="Formal, shy, witty, uses slang..."
            rows={2}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="persona-pronouns">Pronouns (optional)</Label>
            <span className="text-xs text-muted-foreground">
              {values.pronouns.length}/{PERSONA_PRONOUNS_MAX}
            </span>
          </div>
          <Input
            id="persona-pronouns"
            value={values.pronouns}
            onChange={(e) => updateField("pronouns", e.target.value.slice(0, PERSONA_PRONOUNS_MAX))}
            placeholder="e.g. she/her, he/him, they/them"
          />
          <p className="text-xs text-muted-foreground">
            Used in bot prompts via {"{{persona_pronouns}}"} when you chat with a persona.
          </p>
        </div>
      </GlowCard>

      <PersonaPreview values={values} />

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : mode === "create" ? "Create persona" : "Save changes"}
        </Button>
        <Button type="button" variant="outline" asChild>
          <Link href={PERSONAS_HOME}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
