"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getCharacterAvatarGradient, getCharacterInitials } from "@kawaii/core/characters/avatar-utils";
import { normalizePersonaImageUrl } from "@kawaii/core/storage/config";

const sizeClasses = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
} as const;

interface PersonaAvatarProps {
  name: string;
  imageUrl?: string | null;
  size?: keyof typeof sizeClasses;
  className?: string;
}

export function PersonaAvatar({ name, imageUrl, size = "md", className }: PersonaAvatarProps) {
  const gradient = getCharacterAvatarGradient(name);
  const initials = getCharacterInitials(name);
  const resolvedImageUrl = normalizePersonaImageUrl(imageUrl);
  const [imageError, setImageError] = useState(false);
  const showImage = Boolean(resolvedImageUrl) && !imageError;

  useEffect(() => {
    setImageError(false);
  }, [resolvedImageUrl]);

  return (
    <Avatar className={cn("border border-violet-500/25", sizeClasses[size], className)}>
      {showImage ? (
        <AvatarImage
          src={resolvedImageUrl!}
          alt={name}
          className="object-cover"
          onError={() => setImageError(true)}
        />
      ) : null}
      <AvatarFallback className={cn("bg-gradient-to-br font-semibold text-white", gradient)}>
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
