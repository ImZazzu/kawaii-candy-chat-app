import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { GradientText } from "@/components/gradient-text";
import { Button } from "@/components/ui/button";
import { PersonaList } from "@/components/settings/personas/persona-list";
import { listPersonas } from "@kawaii/core/persona/service";

export default async function SettingsPersonasPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { personas, defaultPersonaId } = await listPersonas(session.user.id);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            <GradientText as="span">Personas</GradientText>
          </h1>
          <p className="mt-2 text-muted-foreground">
            Define who you are in roleplay. Your default persona is applied to new chats automatically.
          </p>
        </div>
        <Button asChild>
          <Link href="/settings/personas/new">New persona</Link>
        </Button>
      </div>

      <PersonaList personas={personas} defaultPersonaId={defaultPersonaId} />
    </div>
  );
}
