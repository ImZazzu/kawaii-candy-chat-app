"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { getCharacterAvatarGradient, getCharacterInitials } from "@kawaii/core/characters/avatar-utils";
import { normalizeCharacterImageUrl } from "@kawaii/core/storage/config";

interface CharacterCoverImageProps {
  name: string;
  imageUrl?: string | null;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export function CharacterCoverImage({
  name,
  imageUrl,
  className,
  aspectClass = "aspect-[4/5]",
  priority = false,
}: CharacterCoverImageProps) {
  const gradient = getCharacterAvatarGradient(name);
  const initials = getCharacterInitials(name);
  const [imageError, setImageError] = useState(false);
  const resolvedImageUrl = normalizeCharacterImageUrl(imageUrl);
  const showImage = Boolean(resolvedImageUrl) && !imageError;
  const useUnoptimized =
    resolvedImageUrl?.startsWith("/api/media/") || resolvedImageUrl?.includes("?v=");

  useEffect(() => {
    setImageError(false);
  }, [resolvedImageUrl]);

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-lg border border-border/40 bg-muted/30",
        aspectClass,
        className
      )}
    >
      {showImage ? (
        <Image
          src={resolvedImageUrl!}
          alt={name}
          fill
          priority={priority}
          unoptimized={useUnoptimized}
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-base group-hover:scale-[1.02]"
          onError={() => setImageError(true)}
        />
      ) : (
        <div
          className={cn(
            "flex h-full w-full items-center justify-center bg-gradient-to-br text-xl font-bold text-white sm:text-2xl",
            gradient
          )}
        >
          {initials}
        </div>
      )}
    </div>
  );
}
