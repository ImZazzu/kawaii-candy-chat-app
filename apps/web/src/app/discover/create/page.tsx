import { CharacterCreateClient } from "@/components/characters/character-create-client";
import { WelcomeBanner } from "@/components/characters/welcome-banner";

interface CreateBotPageProps {
  searchParams: Promise<{ welcome?: string }>;
}

export default async function CreateBotPage({ searchParams }: CreateBotPageProps) {
  const params = await searchParams;

  return (
    <CharacterCreateClient
      mode="create"
      welcomeBanner={<WelcomeBanner show={params.welcome === "1"} />}
    />
  );
}
