import type { VariableContext } from "./context";
import type { TriggeredLoreEntry } from "../../memory/types";
import {
  substituteOptionalTextDeep,
  substituteVariablesDeep,
} from "./substitute";

export function substituteCreatorText(
  text: string,
  context: VariableContext,
  maxPasses = 3
): string {
  return substituteVariablesDeep(text, context, maxPasses);
}

export function substituteCreatorOptionalText(
  text: string | null | undefined,
  context: VariableContext,
  maxPasses = 3
): string | null {
  return substituteOptionalTextDeep(text, context, maxPasses);
}

export function substituteTriggeredLore(
  entries: TriggeredLoreEntry[],
  context: VariableContext
): TriggeredLoreEntry[] {
  return entries.map((entry) => ({
    ...entry,
    title: substituteCreatorText(entry.title, context),
    content: substituteCreatorText(entry.content, context),
  }));
}

export function substitutePinnedContent<
  T extends { content: string },
>(pins: T[], context: VariableContext): T[] {
  return pins.map((pin) => ({
    ...pin,
    content: substituteCreatorText(pin.content, context),
  }));
}
