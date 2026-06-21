import { BotForm } from "@/components/bots/bot-form";
import { PageHeader } from "@/components/shared/page-header";

export default function CreateBotPage() {
  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto px-4 py-8">
        <PageHeader
          title="Create Character"
          description="Build a unique AI personality with custom rules and example dialogues."
        />
        <BotForm />
      </div>
    </main>
  );
}
