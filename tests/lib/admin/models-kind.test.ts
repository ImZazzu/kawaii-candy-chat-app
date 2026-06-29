import { beforeEach, describe, expect, test, vi } from "vitest";

const { prismaMock, mockGetAccessibleTierSlugs } = vi.hoisted(() => ({
  prismaMock: {
    aiModel: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
  },
  mockGetAccessibleTierSlugs: vi.fn(async () => ["free", "pro"]),
}));

vi.mock("@kawaii/db", () => ({
  prisma: prismaMock,
}));

vi.mock("@kawaii/core/subscriptions/plans", () => ({
  getAccessibleTierSlugs: mockGetAccessibleTierSlugs,
}));

import {
  listImageModelsForTier,
  listModelsForTier,
  resolveImageModelForUser,
  resolveModelForUser,
} from "@kawaii/core/admin/models/repository";

describe("ai model kind filtering", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAccessibleTierSlugs.mockResolvedValue(["free", "pro"]);
  });

  test("listModelsForTier only returns chat models", async () => {
    prismaMock.aiModel.findMany.mockResolvedValue([
      { openRouterId: "openai/gpt-4o-mini", modelKind: "chat" },
    ]);

    await listModelsForTier("free");

    expect(prismaMock.aiModel.findMany).toHaveBeenCalledWith({
      where: { isActive: true, modelKind: "chat", requiredTier: { in: ["free", "pro"] } },
      orderBy: [{ sortOrder: "desc" }, { name: "asc" }],
    });
  });

  test("listImageModelsForTier only returns image models", async () => {
    prismaMock.aiModel.findMany.mockResolvedValue([
      { openRouterId: "black-forest-labs/flux.2-pro", modelKind: "image" },
    ]);

    await listImageModelsForTier("free");

    expect(prismaMock.aiModel.findMany).toHaveBeenCalledWith({
      where: { isActive: true, modelKind: "image", requiredTier: { in: ["free", "pro"] } },
      orderBy: [{ sortOrder: "desc" }, { name: "asc" }],
    });
  });

  test("resolveModelForUser falls back when preferred model is image kind", async () => {
    prismaMock.aiModel.findUnique.mockResolvedValue({
      openRouterId: "black-forest-labs/flux.2-pro",
      modelKind: "image",
      isActive: true,
      requiredTier: "free",
    });
    prismaMock.aiModel.findMany.mockResolvedValue([
      { openRouterId: "openai/gpt-4o-mini", modelKind: "chat", isActive: true, requiredTier: "free" },
    ]);

    const model = await resolveModelForUser("free", "black-forest-labs/flux.2-pro");

    expect(model.openRouterId).toBe("openai/gpt-4o-mini");
    expect(mockGetAccessibleTierSlugs).toHaveBeenCalled();
  });

  test("resolveImageModelForUser rejects chat model ids", async () => {
    prismaMock.aiModel.findUnique.mockResolvedValue({
      openRouterId: "openai/gpt-4o-mini",
      modelKind: "chat",
      isActive: true,
      requiredTier: "free",
    });
    prismaMock.aiModel.findMany.mockResolvedValue([
      { openRouterId: "black-forest-labs/flux.2-pro", modelKind: "image", isActive: true, requiredTier: "free" },
    ]);

    const model = await resolveImageModelForUser("free", "openai/gpt-4o-mini");

    expect(model.openRouterId).toBe("black-forest-labs/flux.2-pro");
  });
});
