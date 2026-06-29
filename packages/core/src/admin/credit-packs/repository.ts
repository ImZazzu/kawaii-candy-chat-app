import { prisma } from "@kawaii/db";

export function listCreditPacks() {
  return prisma.creditTopUpPack.findMany({
    orderBy: [{ sortOrder: "asc" }, { credits: "asc" }],
  });
}

export function createCreditPack(data: {
  slug: string;
  name: string;
  description?: string;
  credits: number;
  priceCents: number;
  isActive?: boolean;
  sortOrder?: number;
}) {
  return prisma.creditTopUpPack.create({ data });
}

export function updateCreditPack(
  id: string,
  data: Partial<{
    name: string;
    description: string | null;
    credits: number;
    priceCents: number;
    isActive: boolean;
    sortOrder: number;
  }>
) {
  return prisma.creditTopUpPack.update({ where: { id }, data });
}

export function deleteCreditPack(id: string) {
  return prisma.creditTopUpPack.delete({ where: { id } });
}

export function getCreditPackBySlug(slug: string) {
  return prisma.creditTopUpPack.findUnique({ where: { slug } });
}
