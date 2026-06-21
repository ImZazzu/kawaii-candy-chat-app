import Link from "next/link";
import { Button } from "@/components/ui/button";

interface ChatErrorBannerProps {
  message: string;
}

function isUpgradeError(message: string) {
  return message.toLowerCase().includes("higher subscription");
}

export function ChatErrorBanner({ message }: ChatErrorBannerProps) {
  const showUpgrade = isUpgradeError(message);

  return (
    <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm">
      <p className="text-destructive">{message}</p>
      {showUpgrade && (
        <Button size="sm" className="mt-2" asChild>
          <Link href="/settings/billing">Upgrade plan</Link>
        </Button>
      )}
    </div>
  );
}
