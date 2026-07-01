"use client";

import { useRef, useState } from "react";
import { CharacterCoverImage } from "@/components/characters/character-cover-image";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface CharacterImageUploadProps {
  characterName: string;
  currentImageUrl?: string | null;
  onFileChange: (file: File | null) => void;
}

export function CharacterImageUpload({ characterName, currentImageUrl, onFileChange }: CharacterImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  function handleFileChange(file: File | null) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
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
      <Label>Cover image</Label>
      <CharacterCoverImage name={characterName || "Bot"} imageUrl={displayUrl} aspectClass="aspect-[4/5] max-h-64" />
      <div className="flex gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
          {displayUrl ? "Change image" : "Upload image"}
        </Button>
        {displayUrl && (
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
        )}
      </div>
      <p className="text-xs text-muted-foreground">JPEG, PNG, or WebP. Max 2MB.</p>
    </div>
  );
}

async function uploadCharacterImage(characterId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`/api/characters/${characterId}/image`, { method: "POST", body: formData });
  const data = (await res.json()) as { imageUrl?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.error || "Failed to upload image");
  }
  return data.imageUrl;
}

export { uploadCharacterImage };
