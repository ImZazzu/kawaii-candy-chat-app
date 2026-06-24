import { prisma } from "@/lib/db";

export interface ListAdminCommentsParams {
  q?: string;
  page?: number;
  limit?: number;
}

export async function listAdminComments(params: ListAdminCommentsParams = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(100, Math.max(1, params.limit ?? 25));
  const skip = (page - 1) * limit;

  const where: {
    OR?: Array<{ content?: { contains: string; mode: "insensitive" }; user?: { email: { contains: string; mode: "insensitive" } } }>;
  } = {};

  if (params.q?.trim()) {
    const q = params.q.trim();
    where.OR = [
      { content: { contains: q, mode: "insensitive" } },
      { user: { email: { contains: q, mode: "insensitive" } } },
    ];
  }

  const [comments, total] = await Promise.all([
    prisma.botComment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        user: { select: { id: true, email: true, name: true } },
        bot: { select: { id: true, name: true } },
      },
    }),
    prisma.botComment.count({ where }),
  ]);

  return { comments, total, page, limit };
}

export function deleteAdminComment(id: string) {
  return prisma.botComment.delete({ where: { id } });
}
