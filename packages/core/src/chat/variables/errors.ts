export class PersonaRequiredError extends Error {
  readonly code = "PERSONA_REQUIRED" as const;

  constructor(
    message = "Select a persona in chat settings before sending messages. Personas keep your roleplay identity separate from your account."
  ) {
    super(message);
    this.name = "PersonaRequiredError";
  }
}
