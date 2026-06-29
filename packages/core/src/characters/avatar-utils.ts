const GRADIENTS = [
  "from-violet-600/80 to-fuchsia-600/80",
  "from-indigo-600/80 to-violet-600/80",
  "from-purple-600/80 to-pink-600/80",
  "from-blue-600/80 to-indigo-600/80",
  "from-fuchsia-600/80 to-rose-600/80",
  "from-violet-500/80 to-purple-700/80",
] as const;

export function getCharacterInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function getCharacterAvatarGradient(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}
