import { test, expect } from "vitest";
import { buildFirstMessageVariableContext } from "@kawaii/core/chat/variables/context";
import {
  CHARACTER_FORM_VARIABLE_FIELDS,
  VARIABLE_DEFINITIONS,
} from "@kawaii/core/chat/variables";

test("every registry key is produced by buildFirstMessageVariableContext", () => {
  const context = buildFirstMessageVariableContext(
    {
      name: "Luna",
      description: "A mage",
      systemPrompt: "Bold and witty",
      rules: "Stay in character",
    },
    null
  );

  for (const definition of VARIABLE_DEFINITIONS) {
    expect(definition.key in context, `missing key ${definition.key}`).toBe(true);
  }
});

test("every formFields entry is a known character form field", () => {
  const allowed = new Set<string>(CHARACTER_FORM_VARIABLE_FIELDS);
  for (const definition of VARIABLE_DEFINITIONS) {
    for (const field of definition.formFields) {
      expect(allowed.has(field), `${definition.key} has invalid formField ${field}`).toBe(true);
    }
  }
});

test("every character form field has at least one variable", () => {
  for (const field of CHARACTER_FORM_VARIABLE_FIELDS) {
    const matches = VARIABLE_DEFINITIONS.filter((definition) =>
      definition.formFields.includes(field)
    );
    expect(matches.length).toBeGreaterThan(0);
  }
});
