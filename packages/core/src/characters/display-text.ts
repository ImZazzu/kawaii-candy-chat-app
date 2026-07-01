import { buildFirstMessageVariableContext } from "../chat/variables/context";
import type { VariableContextCharacterInput } from "../chat/variables/context";
import { substituteVariables } from "../chat/variables/substitute";

/** Substitute {{tokens}} when displaying character text outside of live chat (no persona). */
export function substituteCharacterDisplayText(
  text: string | null | undefined,
  character: VariableContextCharacterInput
): string {
  if (!text?.trim()) return text?.trim() ?? "";
  const context = buildFirstMessageVariableContext(character, null);
  return substituteVariables(text, context);
}
