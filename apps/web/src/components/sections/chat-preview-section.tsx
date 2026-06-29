import { GlowCard } from "@/components/glow-card";
import { CharacterAvatar } from "@/components/shared/character-avatar";

const messages = [
  { role: "user" as const, text: "Who are you, really?" },
  {
    role: "assistant" as const,
    text: "*adjusts her cloak, eyes glinting* I am Vesper — keeper of the midnight library. Ask your question before the candles burn out.",
  },
  { role: "user" as const, text: "Tell me about the lost kingdom." },
  {
    role: "assistant" as const,
    text: "Ah… you feel it too, don't you? The kingdom didn't fall. It was hidden — folded between pages no mortal was meant to read.",
  },
];

export function ChatPreviewSection() {
  return (
    <section aria-labelledby="chat-preview-heading" className="px-4 py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 id="chat-preview-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
              Conversations that stay in character
            </h2>
            <p className="mt-4 text-muted-foreground">
              Every character follows the personality you define. Responses stream in real time so
              roleplay feels immediate, immersive, and alive.
            </p>
          </div>

          <GlowCard className="p-0">
            <div className="border-b border-border/50 px-4 py-3">
              <div className="flex items-center gap-3">
                <CharacterAvatar name="Vesper" size="sm" />
                <div>
                  <p className="text-sm font-semibold">Vesper</p>
                  <p className="text-xs text-muted-foreground">Keeper of the midnight library</p>
                </div>
              </div>
            </div>
            <div className="space-y-3 p-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={
                    message.role === "user"
                      ? "ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-violet-600/20 px-4 py-2 text-sm"
                      : "mr-auto max-w-[85%] rounded-2xl rounded-bl-md bg-muted/60 px-4 py-2 text-sm text-muted-foreground"
                  }
                >
                  {message.text}
                </div>
              ))}
            </div>
          </GlowCard>
        </div>
      </div>
    </section>
  );
}
