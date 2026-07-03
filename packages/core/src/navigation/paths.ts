export const DISCOVER_HOME = "/discover";
export const DISCOVER_MINE = "/discover/mine";
export const DISCOVER_CREATE = "/discover/create";

export const PERSONAS_HOME = "/personas";

export const GUIDES_HOME = "/guides";
export const GUIDE_CHARACTER_CREATION = "/guides/character-creation";

export function personaNewPath(): string {
  return `${PERSONAS_HOME}/new`;
}

export function personaEditPath(id: string): string {
  return `${PERSONAS_HOME}/${id}/edit`;
}

export function guideCharacterCreationPath(slug?: string): string {
  if (!slug) return GUIDE_CHARACTER_CREATION;
  return `${GUIDE_CHARACTER_CREATION}/${slug}`;
}

export function discoverCharacterPath(id: string): string {
  return `/discover/${id}`;
}

export function discoverCharacterEditPath(id: string): string {
  return `/discover/${id}/edit`;
}
