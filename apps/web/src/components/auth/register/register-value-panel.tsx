import { GradientText } from "@/components/gradient-text";
import { RegisterChatDemo } from "@/components/auth/register/register-chat-demo";
import { RegisterBenefitPills } from "@/components/auth/register/register-benefit-pills";
import { getMarketingStats } from "@kawaii/core/marketing/stats";
import {
  registerHeadline,
  registerSocialProofFallback,
} from "@kawaii/core/marketing/register-copy";

export async function RegisterValuePanel() {
  const stats = await getMarketingStats();

  return (
    <div className="hidden flex-col justify-center gap-8 lg:flex">
      <div>
        <h2 className="text-4xl font-extrabold tracking-tight xl:text-5xl">
          <GradientText as="span">{registerHeadline}</GradientText>
        </h2>
        <p className="mt-4 max-w-lg text-lg text-muted-foreground">
          Join a growing community of roleplayers and creators. Build characters, chat in real time,
          and earn when your audience shows up for your stories.
        </p>
      </div>

      <RegisterChatDemo />

      <div className="space-y-4">
        <RegisterBenefitPills />
        <p className="text-sm text-muted-foreground">
          {stats
            ? `${stats.publicCharacterCount}+ public characters · ${stats.totalConversations}+ conversations started`
            : registerSocialProofFallback}
        </p>
      </div>
    </div>
  );
}
