import { CharacterForm } from "@/components/characters/character-form";
import { WelcomeBanner } from "@/components/characters/welcome-banner";
import { PageHeader } from "@/components/shared/page-header";

interface CreateBotPageProps {
  searchParams: Promise<{ welcome?: string }>;
}

export default async function CreateBotPage({ searchParams }: CreateBotPageProps) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto px-4 py-8">
        <WelcomeBanner show={params.welcome === "1"} />
        <PageHeader
          title="Create Character"
          description="Build a unique AI personality with custom rules and example dialogues."
        />
        <CharacterForm />
      </div>
    </main>
  );
}
