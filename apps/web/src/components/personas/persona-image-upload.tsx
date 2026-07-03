"use client";

import { useRef, useState } from "react";
import { PersonaAvatar } from "@/components/personas/persona-avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface PersonaImageUploadProps {
  personaName: string;
  currentImageUrl?: string | null;
  onFileChange: (file: File | null) => void;
}

export function PersonaImageUpload({
  personaName,
  currentImageUrl,
  onFileChange,
}: PersonaImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  function handleFileChange(file: File | null) {
    if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
      onFileChange(file);
    } else {
      setPreviewUrl(null);
      onFileChange(null);
    }
  }

  const displayUrl = previewUrl ?? currentImageUrl;

  return (
    <div className="space-y-3">
      <Label>Avatar</Label>
      <PersonaAvatar name={personaName || "You"} imageUrl={displayUrl} size="lg" />
      <div className="flex gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            handleFileChange(file);
            e.target.value = "";
          }}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
          {displayUrl ? "Change image" : "Upload image"}
        </Button>
        {displayUrl ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              if (inputRef.current) inputRef.current.value = "";
              handleFileChange(null);
            }}
          >
            Remove
          </Button>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground">
        JPEG, PNG, or WebP. Max 2MB. Shown in chat when you send messages.
      </p>
    </div>
  );
}

export async function uploadPersonaImage(personaId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`/api/user/personas/${personaId}/image`, { method: "POST", body: formData });
  const data = (await res.json()) as { imageUrl?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.error || "Failed to upload image");
  }
  return data.imageUrl;
}
