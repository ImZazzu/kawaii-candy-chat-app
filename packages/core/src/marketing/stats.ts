import { getPublicMarketingStats as getStats } from "../characters/repository";

export interface MarketingStats {
  publicCharacterCount: number;
  totalConversations: number;
}

export async function getMarketingStats(): Promise<MarketingStats | null> {
  try {
    return await getStats();
  } catch {
    return null;
  }
}
