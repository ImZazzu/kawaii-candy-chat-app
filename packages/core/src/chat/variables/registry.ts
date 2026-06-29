export type VariableGroup = "system" | "character" | "persona";

export interface VariableDefinition {
  key: string;
  token: string;
  label: string;
  description: string;
  group: VariableGroup;
}

export const VARIABLE_DEFINITIONS: VariableDefinition[] = [
  {
    key: "char",
    token: "{{char}}",
    label: "char",
    description: "Character display name",
    group: "system",
  },
  {
    key: "user",
    token: "{{user}}",
    label: "user",
    description: "Active persona display name",
    group: "system",
  },
  {
    key: "user_first_name",
    token: "{{user_first_name}}",
    label: "user_first_name",
    description: "First word of the persona display name",
    group: "system",
  },
  {
    key: "char_name",
    token: "{{char_name}}",
    label: "char_name",
    description: "Character display name (alias of char)",
    group: "character",
  },
  {
    key: "char_description",
    token: "{{char_description}}",
    label: "char_description",
    description: "Character description field",
    group: "character",
  },
  {
    key: "char_personality",
    token: "{{char_personality}}",
    label: "char_personality",
    description: "Character personality / system prompt field",
    group: "character",
  },
  {
    key: "char_rules",
    token: "{{char_rules}}",
    label: "char_rules",
    description: "Character behavior rules field",
    group: "character",
  },
  {
    key: "persona_name",
    token: "{{persona_name}}",
    label: "persona_name",
    description: "Active persona display name (alias of user)",
    group: "persona",
  },
  {
    key: "persona_appearance",
    token: "{{persona_appearance}}",
    label: "persona_appearance",
    description: "Persona appearance field",
    group: "persona",
  },
  {
    key: "persona_personality",
    token: "{{persona_personality}}",
    label: "persona_personality",
    description: "Persona personality field",
    group: "persona",
  },
  {
    key: "persona_background",
    token: "{{persona_background}}",
    label: "persona_background",
    description: "Persona background field",
    group: "persona",
  },
  {
    key: "persona_speaking_style",
    token: "{{persona_speaking_style}}",
    label: "persona_speaking_style",
    description: "Persona speaking style field",
    group: "persona",
  },
  {
    key: "persona_pronouns",
    token: "{{persona_pronouns}}",
    label: "persona_pronouns",
    description: "Persona pronouns field",
    group: "persona",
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
