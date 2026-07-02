"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Upload } from "lucide-react";
import { CharacterCoverImage } from "@/components/characters/character-cover-image";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { uploadCharacterImage } from "@/components/characters/character-image-upload";
import { toast, toastApiError } from "@/lib/toast";

interface ImageModelOption {
  openRouterId: string;
  name: string;
  creditCost: number;
}

interface CharacterAvatarPickerProps {
  characterName: string;
  characterDescription: string;
  characterSystemPrompt?: string;
  characterRules?: string;
  defaultImageGenPrompt?: string;
  currentImageUrl?: string | null;
  onFileChange: (file: File | null) => void;
}

function base64ToFile(base64: string, contentType: string, filename: string): File {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], filename, { type: contentType });
}

export function CharacterAvatarPicker({
  characterName,
  characterDescription,
  characterSystemPrompt = "",
  characterRules = "",
  defaultImageGenPrompt = "",
  currentImageUrl,
  onFileChange,
}: CharacterAvatarPickerProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [models, setModels] = useState<ImageModelOption[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [selectedModelId, setSelectedModelId] = useState("");
  const [prompt, setPrompt] = useState("");
  const [loadingModels, setLoadingModels] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!prompt.trim() && defaultImageGenPrompt.trim()) {
      setPrompt(defaultImageGenPrompt.trim());
    }
  }, [defaultImageGenPrompt, prompt]);

  useEffect(() => {
    fetch("/api/image-models")
      .then((res) => res.json())
      .then((data: { models?: ImageModelOption[]; balance?: number; error?: string }) => {
        if (data.models) {
          setModels(data.models);
          if (data.models[0]) setSelectedModelId(data.models[0].openRouterId);
        }
        if (typeof data.balance === "number") setBalance(data.balance);
        setLoadingModels(false);
      })
      .catch(() => setLoadingModels(false));
  }, []);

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
  const selectedModel = models.find((model) => model.openRouterId === selectedModelId);

  async function handleGenerate() {
    if (!selectedModelId) return;
    setGenerating(true);

    try {
      const res = await fetch("/api/characters/generate-avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelId: selectedModelId,
          prompt: prompt.trim() || undefined,
          imageGenPrompt: !prompt.trim() ? defaultImageGenPrompt.trim() || undefined : undefined,
          name: characterName.trim() || undefined,
          description: characterDescription.trim() || undefined,
          systemPrompt: characterSystemPrompt.trim() || undefined,
          rules: characterRules.trim() || undefined,
        }),
      });

      const data = (await res.json()) as {
        imageBase64?: string;
        contentType?: string;
        balance?: number;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate avatar");
      }

      if (!data.imageBase64 || !data.contentType) {
        throw new Error("No image returned from generator");
      }

      const ext = data.contentType.includes("webp")
        ? "webp"
        : data.contentType.includes("jpeg")
          ? "jpg"
          : "png";
      const file = base64ToFile(data.imageBase64, data.contentType, `avatar.${ext}`);
      handleFileChange(file);
      if (typeof data.balance === "number") setBalance(data.balance);
      toast.success("Avatar generated");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to generate avatar");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-3">
      <Label>Cover image</Label>
      <div className="w-full max-w-[13rem]">
        <CharacterCoverImage
          name={characterName || "Bot"}
          imageUrl={displayUrl}
          aspectClass="aspect-[3/4]"
        />
      </div>

      <Tabs defaultValue="upload" className="gap-3">
        <TabsList className="grid h-9 w-full max-w-md grid-cols-2 gap-1 rounded-lg border border-border/40 bg-muted/30 p-1">
          <TabsTrigger
            value="upload"
            className="h-7 flex-none gap-1.5 rounded-md px-2 text-xs font-medium sm:text-sm"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload
          </TabsTrigger>
          <TabsTrigger
            value="generate"
            className="h-7 flex-none gap-1.5 rounded-md px-2 text-xs font-medium sm:text-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Generate with AI
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-3 pt-3">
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
          <p className="text-xs text-muted-foreground">JPEG, PNG, or WebP. Max 2MB.</p>
        </TabsContent>

        <TabsContent value="generate" className="space-y-3 pt-3">
          {loadingModels ? (
            <p className="text-sm text-muted-foreground">Loading image models...</p>
          ) : models.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No image generation models are available on your plan yet.
            </p>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="image-model">Image model</Label>
                <Select
                  value={selectedModelId}
                  onValueChange={(value) => {
                    if (value) setSelectedModelId(value);
                  }}
                >
                  <SelectTrigger id="image-model">
                    <SelectValue placeholder="Select a model" />
                  </SelectTrigger>
                  <SelectContent>
                    {models.map((model) => (
                      <SelectItem key={model.openRouterId} value={model.openRouterId}>
                        {model.name}
                        {model.creditCost > 0 ? ` (${model.creditCost} credits)` : " (free)"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="avatar-prompt">Prompt (optional)</Label>
                <Textarea
                  id="avatar-prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Leave blank to use the image generation prompt from Advanced settings, or auto-build from name and description."
                  rows={3}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                {selectedModel ? (
                  <span>
                    Cost: {selectedModel.creditCost > 0 ? `${selectedModel.creditCost} credits` : "Free"}
                  </span>
                ) : null}
                {balance !== null ? <span>Your balance: {balance.toLocaleString()} credits</span> : null}
              </div>

              <Button
                type="button"
                size="sm"
                onClick={handleGenerate}
                disabled={generating || !selectedModelId}
              >
                {generating ? "Generating..." : "Generate avatar"}
              </Button>
            </>
          )}
        </TabsContent>
      </Tabs>

    </div>
  );
}

export { uploadCharacterImage };
