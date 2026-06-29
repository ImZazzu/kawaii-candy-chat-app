import { getMarketingStats } from "@kawaii/core/marketing/stats";
import { BRAND_NAME } from "@kawaii/core/config/brand";

export async function SocialProofSection() {
  const stats = await getMarketingStats();

  return (
    <section
      aria-label="Community stats"
      className="border-y border-border/50 bg-muted/20 px-4 py-10"
    >
      <div className="container mx-auto max-w-6xl">
        {stats ? (
          <div className="grid grid-cols-1 gap-6 text-center sm:grid-cols-2">
            <div>
              <p className="text-3xl font-bold text-gradient">{stats.publicCharacterCount}+</p>
              <p className="mt-1 text-sm text-muted-foreground">public characters created</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-gradient">{stats.totalConversations}+</p>
              <p className="mt-1 text-sm text-muted-foreground">conversations started</p>
            </div>
          </div>
        ) : (
          <p className="text-center text-sm text-muted-foreground">
            Join creators building characters on {BRAND_NAME}
          </p>
        )}
      </div>
    </section>
  );
}
