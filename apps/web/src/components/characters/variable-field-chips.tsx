"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import {
  getVariablesForFormField,
  type VariableFormField,
} from "@kawaii/core/chat/variables";
import { guideCharacterCreationPath } from "@kawaii/core/navigation/paths";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VariableFieldChipsProps {
  field: VariableFormField;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  onInsert?: (token: string) => void;
  className?: string;
}

export function VariableFieldChips({
  field,
  textareaRef,
  onInsert,
  className,
}: VariableFieldChipsProps) {
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const variables = getVariablesForFormField(field);

  function insertAtCursor(token: string) {
    if (onInsert) {
      onInsert(token);
      return;
    }

    const el = textareaRef?.current;
    if (!el) return;

    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    const next = `${el.value.slice(0, start)}${token}${el.value.slice(end)}`;

    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      "value"
    )?.set;
    nativeInputValueSetter?.call(el, next);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.focus();
    const cursor = start + token.length;
    el.setSelectionRange(cursor, cursor);
  }

  async function handleChipClick(token: string) {
    if (textareaRef?.current || onInsert) {
      insertAtCursor(token);
      return;
    }

    try {
      await navigator.clipboard.writeText(token);
      setCopiedToken(token);
      window.setTimeout(() => setCopiedToken(null), 1500);
    } catch {
      // ignore
    }
  }

  if (variables.length === 0) return null;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Variables:</span>
        <div className="flex min-w-0 flex-1 flex-wrap gap-1">
          {variables.map((definition) => (
            <Button
              key={definition.key}
              type="button"
              variant="outline"
              size="sm"
              className="h-6 px-2 font-mono text-[10px] text-violet-200"
              onClick={() => handleChipClick(definition.token)}
            >
              {copiedToken === definition.token ? (
                <Check className="h-3 w-3 text-emerald-400" />
              ) : (
                definition.token
              )}
            </Button>
          ))}
        </div>
        <Link
          href={guideCharacterCreationPath("variables")}
          className="text-[10px] text-violet-300 hover:underline"
        >
          Full reference
        </Link>
      </div>
    </div>
  );
}
