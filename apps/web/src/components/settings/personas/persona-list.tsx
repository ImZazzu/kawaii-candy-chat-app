"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Pencil, Star } from "lucide-react";
import type { UserPersona } from "@prisma/client";
import { GlowCard } from "@/components/glow-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PersonaDeleteDialog } from "./persona-delete-dialog";
import { toast, toastApiError } from "@/lib/toast";
import { personaEditPath, personaNewPath } from "@kawaii/core/navigation/paths";
import { PersonaAvatar } from "@/components/personas/persona-avatar";

interface PersonaListProps {
  personas: UserPersona[];
  defaultPersonaId: string | null;
}

export function PersonaList({ personas, defaultPersonaId }: PersonaListProps) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function setDefault(personaId: string | null) {
    setBusyId(personaId ?? "none");
    try {
      const res = await fetch("/api/user/personas/default", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ personaId }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "Failed to update default");
      }
      toast.success(personaId ? "Default persona updated" : "Default persona cleared");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to update default");
    } finally {
      setBusyId(null);
    }
  }

  async function duplicatePersona(personaId: string) {
    setBusyId(personaId);
    try {
      const res = await fetch(`/api/user/personas/${personaId}/duplicate`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "Failed to duplicate");
      }
      toast.success("Persona duplicated");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to duplicate");
    } finally {
      setBusyId(null);
    }
  }

  async function deletePersona(personaId: string) {
    const res = await fetch(`/api/user/personas/${personaId}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(typeof data.error === "string" ? data.error : "Failed to delete");
    }
    toast.success("Persona deleted");
    router.refresh();
  }

  if (personas.length === 0) {
    return (
      <GlowCard className="p-8 text-center">
        <h2 className="text-lg font-semibold">No personas yet</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Create a persona so AI characters know who you are in roleplay. Set a default to use it
          automatically in new chats.
        </p>
        <Button asChild className="mt-6">
          <Link href={personaNewPath()}>Create your first persona</Link>
        </Button>
      </GlowCard>
    );
  }

  return (
    <div className="space-y-4">
      {personas.map((persona) => {
        const isDefault = persona.id === defaultPersonaId;
        const isBusy = busyId === persona.id;

        return (
          <GlowCard key={persona.id} className="p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 gap-3">
                <PersonaAvatar name={persona.name} imageUrl={persona.imageUrl} size="md" />
                <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold">{persona.name}</h2>
                  {isDefault ? (
                    <Badge variant="secondary" className="border-violet-500/30 bg-violet-500/10 text-violet-300">
                      Default
                    </Badge>
                  ) : null}
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground">{persona.personality}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {!isDefault ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() => void setDefault(persona.id)}
                  >
                    <Star className="mr-1.5 h-3.5 w-3.5" />
                    Set default
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() => void setDefault(null)}
                  >
                    Clear default
                  </Button>
                )}
                <Button type="button" size="sm" variant="outline" asChild>
                  <Link href={personaEditPath(persona.id)}>
                    <Pencil className="mr-1.5 h-3.5 w-3.5" />
                    Edit
                  </Link>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isBusy}
                  onClick={() => void duplicatePersona(persona.id)}
                >
                  <Copy className="mr-1.5 h-3.5 w-3.5" />
                  Duplicate
                </Button>
                <PersonaDeleteDialog
                  personaName={persona.name}
                  onConfirm={() => deletePersona(persona.id)}
                />
              </div>
            </div>
          </GlowCard>
        );
      })}
    </div>
  );
}
