export const DISCOVER_HOME = "/discover";
export const DISCOVER_MINE = "/discover/mine";
export const DISCOVER_CREATE = "/discover/create";

export function discoverBotPath(id: string): string {
  return `/discover/${id}`;
}

export function discoverBotEditPath(id: string): string {
  return `/discover/${id}/edit`;
}
