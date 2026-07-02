"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import {
  CHAT_SETTINGS_FIELD_LABELS,
  CHAT_SETTINGS_VARIABLE_FIELDS,
  VARIABLE_DEFINITIONS,
  VARIABLE_GROUPS,
  getSubstitutionFieldMatrix,
  getVariablesByGroup,
} from "@kawaii/core/chat/variables";
import { guideCharacterCreationPath } from "@kawaii/core/navigation/paths";
import { Button } from "@/components/ui/button";
import { GlowCard } from "@/components/glow-card";

function CopyTokenButton({ token }: { token: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-7 w-7 shrink-0"
      onClick={handleCopy}
      aria-label={`Copy ${token}`}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
    </Button>
  );
}

export function VariablesReference() {
  const fieldMatrix = getSubstitutionFieldMatrix();

  return (
    <div className="space-y-10">
      <section id="substitution" className="scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">How substitution works</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          <li>Placeholders use double curly braces: {"{{char}}"}, {"{{user}}"}, {"{{persona_pronouns}}"}, and so on.</li>
          <li>Substitution runs when a message is sent—not when you save the character form.</li>
          <li>Unknown {"{{tokens}}"} are left unchanged in the text.</li>
          <li>
            Live chat requires an active persona; opening-message previews use a fallback where{" "}
            {"{{user}}"} becomes &quot;You&quot; if no persona is selected.
          </li>
          <li>
            Lorebook entry title and content support template variables. Trigger keywords stay
            literal—they are matched on stored text before substitution runs.
          </li>
          <li>
            Nested tokens resolve in up to three passes: e.g. a field containing{" "}
            {"{{char_personality}}"} inserts the stored personality text, and if that text contains{" "}
            {"{{user}}"}, it resolves in the same substitution chain.
          </li>
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">
          <Link href={guideCharacterCreationPath()} className="text-violet-300 hover:underline">
            Getting started
          </Link>
          {" · "}
          <Link href={guideCharacterCreationPath("memory")} className="text-violet-300 hover:underline">
            Chat memory guide
          </Link>
        </p>
      </section>

      <section id="substitution-timing" className="scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">When substitution runs</h2>
        <div className="mt-4 overflow-x-auto rounded-lg border border-border/50">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border/50 bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">When</th>
                <th className="px-4 py-3 font-medium">What gets substituted</th>
                <th className="px-4 py-3 font-medium">{"{{user}}"} source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 text-muted-foreground">
              <tr className="bg-background/40">
                <td className="px-4 py-3">Each chat message send</td>
                <td className="px-4 py-3">
                  Personality, rules, description, examples, custom memory/prompt, world info,
                  relationships, author notes, integrity, triggered lore, pinned facts (inject-time)
                </td>
                <td className="px-4 py-3">Active persona name</td>
              </tr>
              <tr className="bg-background/40">
                <td className="px-4 py-3">Chat creation</td>
                <td className="px-4 py-3">Opening messages, starting situation seed + snapshot</td>
                <td className="px-4 py-3">Persona name, or &quot;You&quot; if none</td>
              </tr>
              <tr className="bg-background/40">
                <td className="px-4 py-3">Character browse / create preview</td>
                <td className="px-4 py-3">Description, personality, rules, examples on profile</td>
                <td className="px-4 py-3">&quot;You&quot; preview fallback</td>
              </tr>
              <tr className="bg-background/40">
                <td className="px-4 py-3">Avatar generation</td>
                <td className="px-4 py-3">Image generation prompt / inline generate prompt</td>
                <td className="px-4 py-3">&quot;You&quot; during create/edit</td>
              </tr>
              <tr className="bg-background/40">
                <td className="px-4 py-3">Chat memory UI</td>
                <td className="px-4 py-3">Opening setup snapshot; pinned memory display</td>
                <td className="px-4 py-3">Persona name or &quot;You&quot;</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="all-tokens" className="scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">All tokens</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Every placeholder below is defined in the platform registry. Substitution runs at chat send
          time using the active persona and character fields.
        </p>
        <div className="mt-4 overflow-x-auto rounded-lg border border-border/50">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border/50 bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Token</th>
                <th className="px-4 py-3 font-medium">Group</th>
                <th className="px-4 py-3 font-medium">Runtime source</th>
                <th className="px-4 py-3 font-medium">Description</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {VARIABLE_DEFINITIONS.map((definition) => (
                <tr key={definition.key} className="bg-background/40">
                  <td className="px-4 py-3 font-mono text-xs text-violet-200">{definition.token}</td>
                  <td className="px-4 py-3 capitalize text-muted-foreground">{definition.group}</td>
                  <td className="px-4 py-3 text-muted-foreground">{definition.runtimeSource}</td>
                  <td className="px-4 py-3 text-muted-foreground">{definition.description}</td>
                  <td className="px-4 py-3">
                    <CopyTokenButton token={definition.token} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="field-matrix" className="scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">Character form fields</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Which tokens you can insert in each character creation field (auto-exposed as chips in the
          form).
        </p>
        <div className="mt-4 space-y-3">
          {fieldMatrix.map((row) => (
            <GlowCard key={row.field} className="p-4">
              <p className="text-sm font-medium text-foreground">{row.label}</p>
              <p className="mt-2 flex flex-wrap gap-1.5">
                {row.tokens.map((token) => (
                  <code
                    key={token}
                    className="rounded-md border border-border/50 bg-muted/30 px-2 py-0.5 font-mono text-xs text-violet-200"
                  >
                    {token}
                  </code>
                ))}
              </p>
            </GlowCard>
          ))}
        </div>
      </section>

      <section id="chat-settings" className="scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">Per-chat settings</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          These fields are configured per conversation in chat settings. They support the same tokens
          as character fields.
        </p>
        <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
          {CHAT_SETTINGS_VARIABLE_FIELDS.map((field) => (
            <li key={field} className="rounded-md border border-border/50 bg-muted/20 px-3 py-2">
              {CHAT_SETTINGS_FIELD_LABELS[field]}
            </li>
          ))}
        </ul>
      </section>

      <section id="groups" className="scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">By group</h2>
        <div className="mt-4 space-y-6">
          {VARIABLE_GROUPS.map((group) => (
            <div key={group.id}>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {group.title}
              </h3>
              <ul className="mt-3 space-y-2">
                {getVariablesByGroup(group.id).map((definition) => (
                  <li
                    key={definition.key}
                    className="flex items-start gap-2 rounded-md border border-border/50 bg-background/40 px-3 py-2"
                  >
                    <code className="shrink-0 font-mono text-xs text-violet-200">
                      {definition.token}
                    </code>
                    <span className="min-w-0 flex-1 text-xs text-muted-foreground">
                      {definition.description}
                    </span>
                    <CopyTokenButton token={definition.token} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="runtime" className="scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">Runtime behavior</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          <li>Live chat requires an active persona; tokens like {"{{user}}"} use that persona&apos;s name.</li>
          <li>
            Opening message previews use a fallback: {"{{user}}"} becomes &quot;You&quot; when no persona
            is selected.
          </li>
          <li>Unknown {"{{tokens}}"} are left unchanged in the text.</li>
          <li>Empty optional persona fields substitute as an empty string.</li>
          <li>
            Nested tokens resolve in up to three passes: {"{{char_personality}}"} inserts stored
            personality text; if that text contains {"{{user}}"}, it resolves in the same chain.
          </li>
        </ul>
      </section>

      <section id="examples" className="scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">Examples</h2>
        <div className="mt-4 space-y-4">
          <GlowCard className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Opening message</p>
            <pre className="mt-2 whitespace-pre-wrap rounded-md bg-muted/20 p-3 font-mono text-xs text-foreground">
              {`Character: *looks up* Oh—hello, {{user}}. I wasn't expecting company.`}
            </pre>
          </GlowCard>
          <GlowCard className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Behavior rule</p>
            <pre className="mt-2 whitespace-pre-wrap rounded-md bg-muted/20 p-3 font-mono text-xs text-foreground">
              {`Always address {{user}} by name. Use {{persona_pronouns}} when referring to them.`}
            </pre>
          </GlowCard>
          <GlowCard className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Starting situation</p>
            <pre className="mt-2 whitespace-pre-wrap rounded-md bg-muted/20 p-3 font-mono text-xs text-foreground">
              {`You meet {{char}} at a moonlit candy shop. {{user}} has just arrived from the city.`}
            </pre>
          </GlowCard>
          <GlowCard className="p-4">
            <p className="text-xs font-medium text-muted-foreground">World information</p>
            <pre className="mt-2 whitespace-pre-wrap rounded-md bg-muted/20 p-3 font-mono text-xs text-foreground">
              {`The kingdom of Lumenfall trades in enchanted sweets. {{char}} runs the only shop open after midnight.`}
            </pre>
          </GlowCard>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          <Link
            href={guideCharacterCreationPath("starting-situation")}
            className="text-violet-300 hover:underline"
          >
            Starting situation guide
          </Link>
          {" · "}
          <Link href={guideCharacterCreationPath("greetings")} className="text-violet-300 hover:underline">
            Opening messages guide
          </Link>
          {" · "}
          <Link href={guideCharacterCreationPath("dialogues")} className="text-violet-300 hover:underline">
            Example dialogues guide
          </Link>
          {" · "}
          <Link href={guideCharacterCreationPath("advanced")} className="text-violet-300 hover:underline">
            Advanced settings guide
          </Link>
        </p>
      </section>
    </div>
  );
}
