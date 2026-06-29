import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getCharacterAvatarGradient, getCharacterInitials } from "@kawaii/core/characters/avatar-utils";

const sizeClasses = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
  xl: "h-20 w-20 text-xl",
} as const;

interface CharacterAvatarProps {
  name: string;
  size?: keyof typeof sizeClasses;
  className?: string;
}

export function CharacterAvatar({ name, size = "md", className }: CharacterAvatarProps) {
  const gradient = getCharacterAvatarGradient(name);
  const initials = getCharacterInitials(name);

  return (
    <Avatar className={cn("border border-violet-500/25", sizeClasses[size], className)}>
      <AvatarFallback
        className={cn(
          "bg-gradient-to-br font-semibold text-white",
          gradient
        )}
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
