"use client";

import { CharacterAvatar } from "@/components/shared/character-avatar";
import { cn } from "@/lib/utils";

const floatingAvatars = [
  { name: "Vesper", className: "left-[8%] top-[18%] animate-float opacity-20" },
  { name: "Luna", className: "right-[12%] top-[28%] animate-float-delayed opacity-15" },
  { name: "Kai", className: "left-[18%] bottom-[22%] animate-float-slow opacity-15" },
  { name: "Mira", className: "right-[20%] bottom-[18%] animate-float opacity-25" },
];

export function RegisterPageBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-hero-radial">
      <div className="absolute inset-0 bg-auth-mesh opacity-80" />
      {floatingAvatars.map((avatar) => (
        <div key={avatar.name} className={cn("absolute hidden lg:block", avatar.className)}>
          <CharacterAvatar name={avatar.name} size="lg" />
        </div>
      ))}
    </div>
  );
}
