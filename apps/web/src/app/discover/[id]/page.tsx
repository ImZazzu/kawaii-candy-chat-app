import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getCharacter } from "@kawaii/core/characters/service";
import { getLikeState } from "@kawaii/core/characters/likes/service";
import { listComments, getCommentCount } from "@kawaii/core/characters/comments/service";
import { getUser } from "@kawaii/core/user/service";
import { CharacterDetail } from "@/components/characters/character-detail";

export default async function CharacterDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;
  const character = await getCharacter(id);

  if (!character) {
    return (
      <main className="min-h-screen bg-app-subtle">
        <div className="container mx-auto px-4 py-8 sm:px-6">
          <p className="text-muted-foreground">Character not found</p>
        </div>
      </main>
    );
  }

  if (character.visibility !== "public" && character.creatorId !== session?.user?.id) {
    redirect("/login");
  }

  const isOwner = character.creatorId === session?.user?.id;
  const isLoggedIn = !!session?.user?.id;

  const [likeState, comments, commentCount, user] = await Promise.all([
    getLikeState(id, session?.user?.id),
    listComments(id),
    getCommentCount(id),
    session?.user?.id ? getUser(session.user.id) : Promise.resolve(null),
  ]);

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto px-4 py-8 sm:px-6">
        <CharacterDetail
          character={{
            id: character.id,
            name: character.name,
            description: character.description,
            imageUrl: character.imageUrl,
            systemPrompt: character.systemPrompt,
            rules: character.rules,
            exampleDialogues: character.exampleDialogues,
            visibility: character.visibility,
            isNsfw: character.isNsfw,
            tags: character.tags,
            createdAt: character.createdAt,
            updatedAt: character.updatedAt,
            isFeatured: character.isFeatured,
            creatorId: character.creatorId,
            creator: character.creator,
            _count: character._count,
          }}
          isOwner={isOwner}
          isLoggedIn={isLoggedIn}
          likedByCurrentUser={likeState.likedByMe}
          currentUserCredits={user?.credits ?? 0}
          initialComments={comments.map((c) => ({
            id: c.id,
            content: c.content,
            createdAt: c.createdAt,
            user: c.user,
          }))}
          commentCount={commentCount}
        />
      </div>
    </main>
  );
}
