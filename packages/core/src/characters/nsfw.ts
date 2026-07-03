export const NSFW_TAG = "nsfw";

export function formatTagLabel(tag: string): string {
  return tag === NSFW_TAG ? "NSFW" : tag;
}

/** Hide the stored nsfw tag when the dedicated NSFW badge is shown. */
export function getTagsForDisplay(tags: string[], isNsfw: boolean): string[] {
  if (!isNsfw) return tags;
  return tags.filter((tag) => tag !== NSFW_TAG);
}

export function normalizeCharacterTags(tags: string[], isNsfw: boolean): string[] {
  const withoutNsfw = tags
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => tag && tag !== NSFW_TAG);
  const unique = [...new Set(withoutNsfw)];
  return isNsfw ? [...unique, NSFW_TAG].slice(0, 10) : unique;
}

export function assertCharacterTagsMatchNsfw(tags: string[], isNsfw: boolean): void {
  const hasNsfwTag = tags.includes(NSFW_TAG);
  if (isNsfw && !hasNsfwTag) {
    throw new Error("NSFW characters must include the nsfw tag");
  }
  if (!isNsfw && hasNsfwTag) {
    throw new Error("SFW characters cannot include the nsfw tag");
  }
}
