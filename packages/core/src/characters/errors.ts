export class NsfwCharacterBlockedError extends Error {
  readonly code = "NSFW_DISABLED";

  constructor() {
    super("NSFW is toggled off. Please toggle it on to use this character.");
    this.name = "NsfwCharacterBlockedError";
  }
}
