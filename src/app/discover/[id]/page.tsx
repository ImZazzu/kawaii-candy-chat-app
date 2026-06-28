import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getBot } from "@/lib/bot/service";
import { getLikeState } from "@/lib/bot/likes/service";
import { listComments, getCommentCount } from "@/lib/bot/comments/service";
import { getUser } from "@/lib/user/service";
import { BotDetail } from "@/components/bots/bot-detail";

export default async function BotDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;
  const bot = await getBot(id);

  if (!bot) {
    return (
      <main className="min-h-screen bg-app-subtle">
        <div className="container mx-auto px-4 py-8 sm:px-6">
          <p className="text-muted-foreground">Bot not found</p>
        </div>
      </main>
    );
  }

  if (bot.visibility !== "public" && bot.creatorId !== session?.user?.id) {
    redirect("/login");
  }

  const isOwner = bot.creatorId === session?.user?.id;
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
        <BotDetail
          bot={{
            id: bot.id,
            name: bot.name,
            description: bot.description,
            imageUrl: bot.imageUrl,
            systemPrompt: bot.systemPrompt,
            rules: bot.rules,
            exampleDialogues: bot.exampleDialogues,
            visibility: bot.visibility,
            tags: bot.tags,
            createdAt: bot.createdAt,
            updatedAt: bot.updatedAt,
            isFeatured: bot.isFeatured,
            creatorId: bot.creatorId,
            creator: bot.creator,
            _count: bot._count,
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
