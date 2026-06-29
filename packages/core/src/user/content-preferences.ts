export const MIN_NSFW_AGE = 18;

export function canEnableNsfw(age: number | null | undefined): boolean {
  return typeof age === "number" && age >= MIN_NSFW_AGE;
}

export function isNsfwEnabled(user: { nsfwEnabled: boolean }): boolean {
  return user.nsfwEnabled;
}
