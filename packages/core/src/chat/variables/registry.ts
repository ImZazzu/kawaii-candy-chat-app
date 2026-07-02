import type { VariableFormField } from "./form-fields";

export type VariableGroup = "system" | "character" | "persona";

const ALL_FORM_FIELDS: VariableFormField[] = [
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

export interface VariableDefinition {
  key: string;
  token: string;
  label: string;
  description: string;
  group: VariableGroup;
  formFields: VariableFormField[];
  runtimeSource: string;
}

export const VARIABLE_DEFINITIONS: VariableDefinition[] = [
  {
    key: "char",
    token: "{{char}}",
    label: "char",
    description: "Character display name",
    group: "system",
    formFields: ALL_FORM_FIELDS,
    runtimeSource: "Character name",
  },
  {
    key: "user",
    token: "{{user}}",
    label: "user",
    description: "Active persona display name",
    group: "system",
    formFields: ALL_FORM_FIELDS,
    runtimeSource: "Active persona name",
  },
  {
    key: "user_first_name",
    token: "{{user_first_name}}",
    label: "user_first_name",
    description: "First word of the persona display name",
    group: "system",
    formFields: ALL_FORM_FIELDS,
    runtimeSource: "First word of persona name",
  },
  {
    key: "char_name",
    token: "{{char_name}}",
    label: "char_name",
    description: "Character display name (alias of char)",
    group: "character",
    formFields: ALL_FORM_FIELDS,
    runtimeSource: "Character name",
  },
  {
    key: "char_description",
    token: "{{char_description}}",
    label: "char_description",
    description: "Character description field",
    group: "character",
    formFields: ALL_FORM_FIELDS,
    runtimeSource: "Character description",
  },
  {
    key: "char_personality",
    token: "{{char_personality}}",
    label: "char_personality",
    description: "Character personality / system prompt field",
    group: "character",
    formFields: ALL_FORM_FIELDS,
    runtimeSource: "Character system prompt",
  },
  {
    key: "char_rules",
    token: "{{char_rules}}",
    label: "char_rules",
    description: "Character behavior rules field",
    group: "character",
    formFields: ALL_FORM_FIELDS,
    runtimeSource: "Character behavior rules",
  },
  {
    key: "persona_name",
    token: "{{persona_name}}",
    label: "persona_name",
    description: "Active persona display name (alias of user)",
    group: "persona",
    formFields: ALL_FORM_FIELDS,
    runtimeSource: "Active persona name",
  },
  {
    key: "persona_appearance",
    token: "{{persona_appearance}}",
    label: "persona_appearance",
    description: "Persona appearance field",
    group: "persona",
    formFields: ALL_FORM_FIELDS,
    runtimeSource: "Persona appearance",
  },
  {
    key: "persona_personality",
    token: "{{persona_personality}}",
    label: "persona_personality",
    description: "Persona personality field",
    group: "persona",
    formFields: ALL_FORM_FIELDS,
    runtimeSource: "Persona personality",
  },
  {
    key: "persona_background",
    token: "{{persona_background}}",
    label: "persona_background",
    description: "Persona background field",
    group: "persona",
    formFields: ALL_FORM_FIELDS,
    runtimeSource: "Persona background",
  },
  {
    key: "persona_speaking_style",
    token: "{{persona_speaking_style}}",
    label: "persona_speaking_style",
    description: "Persona speaking style field",
    group: "persona",
    formFields: ALL_FORM_FIELDS,
    runtimeSource: "Persona speaking style",
  },
  {
    key: "persona_pronouns",
    token: "{{persona_pronouns}}",
    label: "persona_pronouns",
    description: "Persona pronouns field",
    group: "persona",
    formFields: ALL_FORM_FIELDS,
    runtimeSource: "Persona pronouns",
  },
];

export const VARIABLE_GROUPS: { id: VariableGroup; title: string }[] = [
  { id: "system", title: "System" },
  { id: "character", title: "Character" },
  { id: "persona", title: "Persona" },
];

export function getVariablesByGroup(group: VariableGroup): VariableDefinition[] {
  return VARIABLE_DEFINITIONS.filter((definition) => definition.group === group);
}
