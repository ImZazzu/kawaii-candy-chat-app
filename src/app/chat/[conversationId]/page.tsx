import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getConversationById } from "@/lib/chat/repository";
import { ChatInterface } from "@/components/chat/chat-interface";

export default async function ChatPage({ params }: { params: Promise<{ conversationId: string }> }) {
  const session = await auth();
  const { conversationId } = await params;

  if (!session?.user?.id) {
    redirect("/login");
  }

  const conversation = await getConversationById(conversationId);

  if (!conversation || conversation.userId !== session.user.id) {
    redirect("/bots");
  }

  const initialMessages = conversation.messages.map((m: { id: string; role: string; content: string }) => ({
    id: m.id,
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto max-w-4xl px-4 py-6">
        <ChatInterface
        conversationId={conversation.id}
        botId={conversation.bot.id}
        botName={conversation.bot.name}
        initialMessages={initialMessages}
        initialModelId={conversation.selectedModelId}
      />
      </div>
    </main>
  );
}
