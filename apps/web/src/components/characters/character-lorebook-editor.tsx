"use client";

import { useState } from "react";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast, toastApiError } from "@/lib/toast";

export interface LoreEntryFormValue {
  id?: string;
  title: string;
  category: string;
  content: string;
  keywords: string[];
  priority: string;
  sortOrder: number;
  isActive: boolean;
  source: string;
}

const CATEGORIES = ["location", "character", "item", "world_rule", "organization", "other"];
const PRIORITIES = ["low", "medium", "high"];

interface CharacterLorebookEditorProps {
  characterId?: string;
  entries: LoreEntryFormValue[];
  onChange: (entries: LoreEntryFormValue[]) => void;
  profileForGenerate?: {
    name: string;
    description: string;
    systemPrompt: string;
    startingSituation: string;
    rules: string;
  };
}

export function CharacterLorebookEditor({
  characterId,
  entries,
  onChange,
  profileForGenerate,
}: CharacterLorebookEditorProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [generating, setGenerating] = useState(false);

  function updateEntry(index: number, patch: Partial<LoreEntryFormValue>) {
    const next = entries.map((e, i) => (i === index ? { ...e, ...patch } : e));
    onChange(next);
  }

  function addEntry() {
    onChange([
      ...entries,
      {
        title: "",
        category: "other",
        content: "",
        keywords: [],
        priority: "medium",
        sortOrder: entries.length,
        isActive: true,
        source: "manual",
      },
    ]);
    setEditingIndex(entries.length);
  }

  async function handleGenerate() {
    if (!characterId && !profileForGenerate?.name) {
      toast.error("Save a name and personality first");
      return;
    }
    setGenerating(true);
    try {
      const url = characterId
        ? `/api/characters/${characterId}/lore/generate`
        : "/api/characters/lore/generate-draft";
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForGenerate ?? {}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");

      const generated: LoreEntryFormValue[] = (data.entries ?? []).map(
        (e: LoreEntryFormValue, i: number) => ({
          ...e,
          sortOrder: entries.length + i,
          isActive: true,
          source: "ai_generated",
        })
      );
      onChange([...entries, ...generated]);
      toast.success(`Added ${generated.length} draft lore entries`);
    } catch (err) {
      toastApiError(err, "Failed to generate lore");
    } finally {
      setGenerating(false);
    }
  }

  const editing = editingIndex !== null ? entries[editingIndex] : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={addEntry}>
          <Plus className="mr-1 h-3 w-3" />
          Add entry
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={generating}
          onClick={() => void handleGenerate()}
        >
          <Sparkles className="mr-1 h-3 w-3" />
          {generating ? "Generating..." : "Generate from character"}
        </Button>
      </div>

      {entries.length > 0 ? (
        <div className="overflow-x-auto rounded-md border border-border/50">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border/50 bg-muted/30 text-left">
                <th className="px-2 py-2">Title</th>
                <th className="px-2 py-2">Category</th>
                <th className="px-2 py-2">Triggers</th>
                <th className="px-2 py-2">Priority</th>
                <th className="px-2 py-2" />
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, index) => (
                <tr
                  key={entry.id ?? `draft-${index}`}
                  className="cursor-pointer border-b border-border/30 hover:bg-muted/20"
                  onClick={() => setEditingIndex(index)}
                >
                  <td className="px-2 py-2 font-medium">{entry.title || "Untitled"}</td>
                  <td className="px-2 py-2 capitalize">{entry.category}</td>
                  <td className="px-2 py-2 text-muted-foreground">
                    {entry.keywords.slice(0, 3).join(", ") || "—"}
                  </td>
                  <td className="px-2 py-2 capitalize">{entry.priority}</td>
                  <td className="px-2 py-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChange(entries.filter((_, i) => i !== index));
                        if (editingIndex === index) setEditingIndex(null);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Lore entries inject world knowledge when users mention trigger keywords.
        </p>
      )}

      {editing ? (
        <div className="space-y-3 rounded-md border border-violet-500/30 bg-violet-500/5 p-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Title</Label>
              <Input
                value={editing.title}
                onChange={(e) => updateEntry(editingIndex!, { title: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Category</Label>
              <Select
                value={editing.category}
                onValueChange={(v) => v && updateEntry(editingIndex!, { category: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c} className="capitalize">
                      {c.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Priority</Label>
              <Select
                value={editing.priority}
                onValueChange={(v) => v && updateEntry(editingIndex!, { priority: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p} className="capitalize">
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Triggers (comma-separated)</Label>
              <Input
                value={editing.keywords.join(", ")}
                onChange={(e) =>
                  updateEntry(editingIndex!, {
                    keywords: e.target.value
                      .split(",")
                      .map((k) => k.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="crystal kingdom, capital"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Content</Label>
            <Textarea
              value={editing.content}
              onChange={(e) => updateEntry(editingIndex!, { content: e.target.value })}
              rows={4}
            />
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => setEditingIndex(null)}>
            Done editing
          </Button>
        </div>
      ) : null}
    </div>
  );
}
