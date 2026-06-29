import { parseChatMessageMarkup } from "@kawaii/core/chat/parse-message-markup";

interface ChatMessageContentProps {
  content: string;
  variant?: "user" | "assistant";
}

export function ChatMessageContent({ content, variant = "assistant" }: ChatMessageContentProps) {
  const segments = parseChatMessageMarkup(content);
  const thoughtClassName =
    variant === "user" ? "italic text-primary-foreground/70" : "italic text-muted-foreground";

  return (
    <p className="whitespace-pre-wrap text-sm leading-relaxed">
      {segments.map((segment, index) =>
        segment.type === "thought" ? (
          <span key={index} className={thoughtClassName}>
            {segment.content}
          </span>
        ) : (
          <span key={index}>{segment.content}</span>
        )
      )}
    </p>
  );
}
