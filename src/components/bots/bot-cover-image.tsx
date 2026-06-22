"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { getBotAvatarGradient, getBotInitials } from "@/lib/bot/avatar-utils";

interface BotCoverImageProps {
  name: string;
  imageUrl?: string | null;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export function BotCoverImage({
  name,
  imageUrl,
  className,
  aspectClass = "aspect-[4/5]",
  priority = false,
}: BotCoverImageProps) {
  const gradient = getBotAvatarGradient(name);
  const initials = getBotInitials(name);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [imageUrl]);

  const showImage = Boolean(imageUrl) && !imageError;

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
          src={imageUrl!}
          alt={name}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-base group-hover:scale-[1.02]"
          onError={() => setImageError(true)}
        />
      ) : (
        <div
          className={cn(
            "flex h-full w-full items-center justify-center bg-gradient-to-br text-2xl font-bold text-white sm:text-3xl",
            gradient
          )}
        >
          {initials}
        </div>
      )}
    </div>
  );
}
