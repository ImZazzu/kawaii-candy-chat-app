import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { listMyBots } from "@/lib/bot/service";
import { BotList } from "@/components/bots/bot-list";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export default async function MyBotsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const bots = await listMyBots(session.user.id);

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto px-4 py-8">
        <PageHeader
          title="My Bots"
          description="Manage the characters you've created."
          actions={
            <Button asChild>
              <Link href="/bots/create">Create Bot</Link>
            </Button>
          }
        />
        <BotList bots={bots} emptyMessage="You haven't created any bots yet." />
      </div>
    </main>
  );
}
