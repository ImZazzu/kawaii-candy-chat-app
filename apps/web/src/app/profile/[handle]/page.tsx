import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { CharacterList } from "@/components/characters/character-list";
import { CharacterAvatar } from "@/components/shared/character-avatar";
import { GradientText } from "@/components/gradient-text";
import { attachLikedByMeToCharacters } from "@kawaii/core/characters/likes/enrich";
import { getPublicCharactersByCreator, getUserByHandle } from "@kawaii/core/user/profile";
import { getProfilePath } from "@kawaii/core/user/handle";
import { buildPageMetadata } from "@/lib/seo";
import { BRAND_NAME } from "@kawaii/core/config/brand";

interface ProfilePageProps {
  params: Promise<{ handle: string }>;
}

export async function generateMetadata({ params }: ProfilePageProps) {
  const { handle } = await params;
  const user = await getUserByHandle(handle);
  if (!user?.handle) return {};

  const displayName = user.name ?? `@${user.handle}`;
  return buildPageMetadata({
    title: `${displayName} — ${BRAND_NAME}`,
    description: `View ${displayName}'s public AI characters on ${BRAND_NAME}.`,
    path: getProfilePath(user.handle).slice(1),
  });
}

export default async function PublicProfilePage({ params }: ProfilePageProps) {
  const { handle } = await params;
  const session = await auth();
  const user = await getUserByHandle(handle);
  if (!user?.handle) notFound();

  const characters = await attachLikedByMeToCharacters(
    await getPublicCharactersByCreator(user.id),
    session?.user?.id
  );
  const displayName = user.name ?? user.handle;

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto px-4 py-10">
        <div className="mb-10 flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left">
          <CharacterAvatar name={displayName} size="xl" className="mb-4 sm:mb-0 sm:mr-6" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              <GradientText as="span">{displayName}</GradientText>
            </h1>
            <p className="mt-1 font-mono text-sm text-violet-400">@{user.handle}</p>
            <p className="mt-3 text-sm text-muted-foreground">
              {user._count.characters} public character{user._count.characters === 1 ? "" : "s"} · Member since{" "}
              {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {characters.length === 0 ? (
          <p className="text-center text-muted-foreground">No public characters yet.</p>
        ) : (
          <>
            <h2 className="mb-4 text-xl font-semibold">Creations</h2>
            <CharacterList characters={characters} showCreator={false} isLoggedIn={Boolean(session?.user?.id)} />
          </>
        )}
      </div>
    </main>
  );
}
