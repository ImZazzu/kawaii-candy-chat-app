import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getBot } from "@/lib/bot/service";
import { BotForm } from "@/components/bots/bot-form";
import { PageHeader } from "@/components/shared/page-header";
import { DISCOVER_MINE, discoverBotPath } from "@/lib/discover/paths";

export default async function EditBotPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;

  if (!session?.user?.id) {
    redirect("/login");
  }

  const bot = await getBot(id);

  if (!bot) {
    redirect(DISCOVER_MINE);
  }

  if (bot.creatorId !== session.user.id) {
    redirect(discoverBotPath(id));
  }

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto px-4 py-8">
        <PageHeader title={`Edit ${bot.name}`} description="Update your character's settings." />
        <BotForm
          mode="edit"
          botId={bot.id}
          initialValues={{
            name: bot.name,
            description: bot.description ?? "",
            systemPrompt: bot.systemPrompt,
            rules: bot.rules,
            exampleDialogues: bot.exampleDialogues,
            firstMessages: bot.firstMessages,
            visibility: bot.visibility,
            tags: bot.tags,
            imageUrl: bot.imageUrl,
          }}
        />
      </div>
    </main>
  );
}
