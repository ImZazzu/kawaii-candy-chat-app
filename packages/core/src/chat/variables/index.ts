export { PersonaRequiredError } from "./errors";
export { buildVariableContext, buildFirstMessageVariableContext, type VariableContext } from "./context";
export { substituteVariables, substituteOptionalText, substituteVariablesDeep, substituteOptionalTextDeep } from "./substitute";
export {
  substituteCreatorText,
  substituteCreatorOptionalText,
  substituteTriggeredLore,
  substitutePinnedContent,
} from "./character-text";
export {
  VARIABLE_DEFINITIONS,
  VARIABLE_GROUPS,
  getVariablesByGroup,
  type VariableDefinition,
  type VariableGroup,
} from "./registry";
export {
  CHARACTER_FORM_VARIABLE_FIELDS,
  CHAT_SETTINGS_VARIABLE_FIELDS,
  VARIABLE_FORM_FIELD_LABELS,
  CHAT_SETTINGS_FIELD_LABELS,
  getVariablesForFormField,
  getSubstitutionFieldMatrix,
  type VariableFormField,
  type ChatSettingsVariableField,
} from "./form-fields";
