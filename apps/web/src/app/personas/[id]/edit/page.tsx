import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { GradientText } from "@/components/gradient-text";
import { PersonaForm } from "@/components/settings/personas/persona-form";
import { getOwnedPersona } from "@kawaii/core/persona/service";

export default async function EditPersonaPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;

  let persona;
  try {
    persona = await getOwnedPersona(id, session.user.id);
  } catch {
    notFound();
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          <GradientText as="span">Edit persona</GradientText>
        </h1>
        <p className="mt-2 text-muted-foreground">Update how AI characters perceive you in roleplay.</p>
      </div>

      <PersonaForm
        mode="edit"
        personaId={persona.id}
        initialValues={{
          name: persona.name,
          appearance: persona.appearance,
          personality: persona.personality,
          background: persona.background ?? "",
          speakingStyle: persona.speakingStyle ?? "",
          pronouns: persona.pronouns ?? "",
          imageUrl: persona.imageUrl ?? null,
        }}
      />
    </div>
  );
}
