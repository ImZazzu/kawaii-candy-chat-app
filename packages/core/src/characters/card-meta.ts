export const RECENT_BADGE_DAYS = 7;
const MS_PER_MINUTE = 60 * 1000;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

export function getRecentBadgeCutoff(now = new Date()): Date {
  return new Date(now.getTime() - RECENT_BADGE_DAYS * MS_PER_DAY);
}

export function isNewCharacter(createdAt: Date | string, now = new Date()): boolean {
  const created = new Date(createdAt);
  return now.getTime() - created.getTime() < RECENT_BADGE_DAYS * MS_PER_DAY;
}

export function isRecentlyUpdated(
  updatedAt: Date | string,
  createdAt: Date | string,
  now = new Date()
): boolean {
  const created = new Date(createdAt);
  const updated = new Date(updatedAt);
  const nowMs = now.getTime();
  const isPastNewWindow = nowMs - created.getTime() >= RECENT_BADGE_DAYS * MS_PER_DAY;
  const editedRecently = nowMs - updated.getTime() < RECENT_BADGE_DAYS * MS_PER_DAY;
  return isPastNewWindow && editedRecently && updated.getTime() > created.getTime();
}

export function formatRelativeUpdatedAt(updatedAt: Date | string, now = new Date()): string {
  const updated = new Date(updatedAt);
  const diffMs = Math.max(0, now.getTime() - updated.getTime());

  if (diffMs < MS_PER_MINUTE) {
    return "Updated just now";
  }

  const diffMinutes = Math.floor(diffMs / MS_PER_MINUTE);
  if (diffMinutes < 60) {
    return `Updated ${diffMinutes}m ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `Updated ${diffHours}h ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return `Updated ${diffDays}d ago`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) {
    return `Updated ${diffMonths}mo ago`;
  }

  const diffYears = Math.floor(diffDays / 365);
  return `Updated ${diffYears}y ago`;
}

export function getVisibleTagCount(isCompact: boolean): number {
  return isCompact ? 2 : 3;
}

export function splitTagsForDisplay(tags: string[], maxVisible: number) {
  const visible = tags.slice(0, maxVisible);
  const overflow = Math.max(0, tags.length - visible.length);
  return { visible, overflow };
}
