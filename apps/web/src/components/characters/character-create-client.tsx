"use client";

import { useState } from "react";
import {
  CharacterForm,
  type CharacterFormValues,
} from "@/components/characters/character-form";
import { CharacterFormPreview } from "@/components/characters/character-form-preview";
import { CharacterCreateShell } from "@/components/characters/character-create-shell";

interface CharacterCreateClientProps {
  mode: "create" | "edit";
  characterId?: string;
  initialValues?: CharacterFormValues;
  welcomeBanner?: React.ReactNode;
}

export function CharacterCreateClient({
  mode,
  characterId,
  initialValues,
  welcomeBanner,
}: CharacterCreateClientProps) {
  const [preview, setPreview] = useState({
    name: initialValues?.name ?? "",
    description: initialValues?.description ?? "",
    systemPrompt: initialValues?.systemPrompt ?? "",
    rules: initialValues?.rules ?? "",
    firstMessages: initialValues?.firstMessages ?? "",
    visibility: initialValues?.visibility ?? "private",
    tags: initialValues?.tags ?? [],
    isNsfw: initialValues?.isNsfw ?? false,
    imagePreviewUrl: initialValues?.imageUrl ?? null,
  });

  return (
    <CharacterCreateShell
      mode={mode}
      characterName={initialValues?.name}
      welcomeBanner={welcomeBanner}
      preview={
        <CharacterFormPreview
          name={preview.name}
          description={preview.description}
          systemPrompt={preview.systemPrompt}
          rules={preview.rules}
          firstMessages={preview.firstMessages}
          visibility={preview.visibility}
          tags={preview.tags}
          isNsfw={preview.isNsfw}
          imagePreviewUrl={preview.imagePreviewUrl}
        />
      }
    >
      <CharacterForm
        mode={mode}
        characterId={characterId}
        initialValues={initialValues}
        onPreviewChange={setPreview}
      />
    </CharacterCreateShell>
  );
}
