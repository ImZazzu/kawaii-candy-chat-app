import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getBotAvatarGradient, getBotInitials } from "@/lib/bot/avatar-utils";

const sizeClasses = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
  xl: "h-20 w-20 text-xl",
} as const;

interface BotAvatarProps {
  name: string;
  size?: keyof typeof sizeClasses;
  className?: string;
}

export function BotAvatar({ name, size = "md", className }: BotAvatarProps) {
  const gradient = getBotAvatarGradient(name);
  const initials = getBotInitials(name);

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
