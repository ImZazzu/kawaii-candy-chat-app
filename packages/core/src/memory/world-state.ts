import type { WorldState } from "./types";

/** Keep only meaningful world-state fields from an extraction patch. */
export function normalizeWorldStatePatch(
  patch: WorldState | null | undefined
): Partial<WorldState> {
  if (!patch) return {};

  const cleaned: Partial<WorldState> = {};

  if (patch.location?.trim()) {
    cleaned.location = patch.location.trim();
  }
  if (patch.timeOfDay?.trim()) {
    cleaned.timeOfDay = patch.timeOfDay.trim();
  }
  if (patch.mood?.trim()) {
    cleaned.mood = patch.mood.trim();
  }
  if (patch.activeGoal?.trim()) {
    cleaned.activeGoal = patch.activeGoal.trim();
  }
  if (patch.charactersPresent?.length) {
    cleaned.charactersPresent = patch.charactersPresent
      .map((name) => name.trim())
      .filter(Boolean);
  }
  if (patch.plotThreads?.length) {
    cleaned.plotThreads = patch.plotThreads.map((thread) => thread.trim()).filter(Boolean);
  }

  return cleaned;
}
