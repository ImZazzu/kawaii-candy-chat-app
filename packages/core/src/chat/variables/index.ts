export { PersonaRequiredError } from "./errors";
export { buildVariableContext, buildFirstMessageVariableContext, type VariableContext } from "./context";
export { substituteVariables, substituteOptionalText } from "./substitute";
export {
  VARIABLE_DEFINITIONS,
  VARIABLE_GROUPS,
  getVariablesByGroup,
  type VariableDefinition,
  type VariableGroup,
} from "./registry";
