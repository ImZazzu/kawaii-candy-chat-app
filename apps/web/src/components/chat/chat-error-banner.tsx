import Link from "next/link";
import { Button } from "@/components/ui/button";

interface ChatErrorBannerProps {
  message: string;
  code?: string | null;
}

function shouldShowUpgrade(message: string, code?: string | null) {
  if (code === "DAILY_LIMIT_REACHED") return true;
  if (code === "CONTEXT_BUDGET_EXCEEDED") return false;
  return message.toLowerCase().includes("higher subscription") || message.toLowerCase().includes("upgrade");
}

export function ChatErrorBanner({ message, code }: ChatErrorBannerProps) {
  const showUpgrade = shouldShowUpgrade(message, code);

  return (
    <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm">
      <p className="text-destructive">{message}</p>
      {showUpgrade && (
        <Button size="sm" className="mt-2" asChild>
          <Link href="/upgrade">Upgrade plan</Link>
        </Button>
      )}
    </div>
  );
}
