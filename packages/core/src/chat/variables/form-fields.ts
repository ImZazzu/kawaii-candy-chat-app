import type { VariableDefinition } from "./registry";
import { VARIABLE_DEFINITIONS } from "./registry";

export type VariableFormField =
  | "description"
  | "systemPrompt"
  | "rules"
  | "exampleDialogues"
  | "firstMessages"
  | "startingSituation"
  | "worldInformation"
  | "characterRelationships"
  | "authorsNotes"
  | "jailbreakResistance"
  | "imageGenPrompt"
  | "lorebookEntry";

export type ChatSettingsVariableField = "customMemory" | "customPrompt";

export const CHARACTER_FORM_VARIABLE_FIELDS: VariableFormField[] = [
  "description",
  "systemPrompt",
  "rules",
  "exampleDialogues",
  "firstMessages",
  "startingSituation",
  "worldInformation",
  "characterRelationships",
  "authorsNotes",
  "jailbreakResistance",
  "imageGenPrompt",
  "lorebookEntry",
];

export const CHAT_SETTINGS_VARIABLE_FIELDS: ChatSettingsVariableField[] = [
  "customMemory",
  "customPrompt",
];

export const VARIABLE_FORM_FIELD_LABELS: Record<VariableFormField, string> = {
  description: "Description",
  systemPrompt: "System prompt",
  rules: "Behavior rules",
  exampleDialogues: "Example dialogues",
  firstMessages: "Opening messages",
  startingSituation: "Starting situation",
  worldInformation: "World information",
  characterRelationships: "Character relationships",
  authorsNotes: "Author's notes",
  jailbreakResistance: "Jailbreak resistance",
  imageGenPrompt: "Image generation prompt",
  lorebookEntry: "Lorebook entry (title & content)",
};

export const CHAT_SETTINGS_FIELD_LABELS: Record<ChatSettingsVariableField, string> = {
  customMemory: "Conversation memory (per chat)",
  customPrompt: "Custom instructions (per chat)",
};

export function getVariablesForFormField(field: VariableFormField): VariableDefinition[] {
  return VARIABLE_DEFINITIONS.filter((definition) => definition.formFields.includes(field));
}

export function getSubstitutionFieldMatrix(): {
  field: VariableFormField;
  label: string;
  tokens: string[];
}[] {
  return CHARACTER_FORM_VARIABLE_FIELDS.map((field) => ({
    field,
    label: VARIABLE_FORM_FIELD_LABELS[field],
    tokens: getVariablesForFormField(field).map((definition) => definition.token),
  }));
}
