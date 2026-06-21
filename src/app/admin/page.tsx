import { prisma } from "@/lib/db";
import { getActiveProviderConfig } from "@/lib/admin/provider-config/repository";
import { GlowCard } from "@/components/glow-card";
import { GradientText } from "@/components/gradient-text";
import { Users, Bot, Plug } from "lucide-react";

export default async function AdminOverviewPage() {
  const [userCount, botCount, providerConfig] = await Promise.all([
    prisma.user.count(),
    prisma.bot.count(),
    getActiveProviderConfig("openrouter"),
  ]);

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold tracking-tight">
        Admin <GradientText as="span">Overview</GradientText>
      </h1>
      <p className="mb-8 text-muted-foreground">Manage users, subscriptions, and AI providers.</p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <GlowCard className="p-5">
          <div className="flex items-center gap-3">
            <Users className="h-6 w-6 text-violet-400" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Users</p>
              <p className="text-2xl font-bold">{userCount}</p>
            </div>
          </div>
        </GlowCard>
        <GlowCard className="p-5">
          <div className="flex items-center gap-3">
            <Bot className="h-6 w-6 text-violet-400" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Bots</p>
              <p className="text-2xl font-bold">{botCount}</p>
            </div>
          </div>
        </GlowCard>
        <GlowCard className="p-5">
          <div className="flex items-center gap-3">
            <Plug className="h-6 w-6 text-violet-400" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">OpenRouter Config</p>
              <p className="text-2xl font-bold">{providerConfig ? "Active" : "Not Set"}</p>
            </div>
          </div>
        </GlowCard>
      </div>
    </div>
  );
}
