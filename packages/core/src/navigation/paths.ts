export const DISCOVER_HOME = "/discover";
export const DISCOVER_MINE = "/discover/mine";
export const DISCOVER_CREATE = "/discover/create";

export function discoverCharacterPath(id: string): string {
  return `/discover/${id}`;
}

export function discoverCharacterEditPath(id: string): string {
  return `/discover/${id}/edit`;
}
