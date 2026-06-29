import { redirect } from "next/navigation";
import Link from "next/link";
import { DISCOVER_HOME } from "@kawaii/core/navigation/paths";
import { auth } from "@/lib/auth";
import { listConversationsByUser } from "@kawaii/core/chat/repository";
import { ChatSummaryCard } from "@/components/creator/chat-summary-card";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";

export default async function ChatsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const chats = await listConversationsByUser(session.user.id);

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto px-4 py-8">
        <PageHeader
          title="Your Chats"
          description="Pick up where you left off with any character."
          actions={
            <Button variant="outline" asChild>
              <Link href={DISCOVER_HOME}>Discover Bots</Link>
            </Button>
          }
        />

        {chats.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No conversations yet"
            description="Start chatting with a character from Discover."
            actionLabel="Discover Bots"
            actionHref={DISCOVER_HOME}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {chats.map((chat) => (
              <ChatSummaryCard key={chat.id} chat={chat} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
