import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getCharacter } from "@kawaii/core/characters/service";
import { CharacterForm } from "@/components/characters/character-form";
import { PageHeader } from "@/components/shared/page-header";
import { DISCOVER_MINE, discoverCharacterPath } from "@kawaii/core/navigation/paths";

export default async function EditCharacterPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;

  if (!session?.user?.id) {
    redirect("/login");
  }

  const character = await getCharacter(id);

  if (!character) {
    redirect(DISCOVER_MINE);
  }

  if (character.creatorId !== session.user.id) {
    redirect(discoverCharacterPath(id));
  }

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto px-4 py-8">
        <PageHeader title={`Edit ${character.name}`} description="Update your character's settings." />
        <CharacterForm
          mode="edit"
          characterId={character.id}
          initialValues={{
            name: character.name,
            description: character.description ?? "",
            systemPrompt: character.systemPrompt,
            rules: character.rules,
            exampleDialogues: character.exampleDialogues,
            firstMessages: character.firstMessages,
            visibility: character.visibility,
            tags: character.tags,
            imageUrl: character.imageUrl,
          }}
        />
      </div>
    </main>
  );
}
