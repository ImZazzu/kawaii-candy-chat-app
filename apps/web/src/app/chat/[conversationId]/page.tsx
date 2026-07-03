import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getConversationById } from "@kawaii/core/chat/repository";
import { ChatInterface } from "@/components/chat/chat-interface";
import { prisma } from "@kawaii/db";
import { normalizeUserTier } from "@kawaii/core/subscriptions/plans";
import { getPlanMemoryConfig } from "@kawaii/core/subscriptions/plan-limits";

export default async function ChatPage({
  params,
  searchParams,
}: {
  params: Promise<{ conversationId: string }>;
  searchParams: Promise<{ opening?: string }>;
}) {
  const session = await auth();
  const { conversationId } = await params;
  const { opening } = await searchParams;

  if (!session?.user?.id) {
    redirect("/login");
  }

  const conversation = await getConversationById(conversationId);

  if (!conversation || conversation.userId !== session.user.id) {
    redirect("/discover");
  }

  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.user.id } });
  const tier = await normalizeUserTier(user.subscriptionTier);
  const memoryConfig = await getPlanMemoryConfig(tier);

  const initialMessages = conversation.messages.map((m: { id: string; role: string; content: string }) => ({
    id: m.id,
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  return (
    <main className="bg-app-subtle">
      <div className="container mx-auto flex h-[calc(100dvh-3.5rem)] max-w-4xl flex-col px-4 py-4">
        <ChatInterface
          conversationId={conversation.id}
          characterId={conversation.character.id}
          characterName={conversation.character.name}
          characterImageUrl={conversation.character.imageUrl}
          initialMessages={initialMessages}
          initialModelId={conversation.selectedModelId}
          initialSettings={{
            title: conversation.title,
            customMemory: conversation.customMemory,
            customPrompt: conversation.customPrompt,
            temperature: conversation.temperature,
            maxTokens: conversation.maxTokens,
            topP: conversation.topP,
            personaId: conversation.personaId,
          }}
          initialPersona={
            conversation.persona
              ? {
                  id: conversation.persona.id,
                  name: conversation.persona.name,
                  imageUrl: conversation.persona.imageUrl,
                }
              : null
          }
          memoryDepthName={memoryConfig.memoryDepthName}
          memoryBudgetTokens={memoryConfig.memoryBudgetTokens}
          animateOpening={opening === "1" && initialMessages.length > 0}
        />
      </div>
    </main>
  );
}
