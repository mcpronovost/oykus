import { prisma } from "../../shared/db/index.js";
import { ForbiddenError } from "../../shared/errors/index.js";

export function spaceAccessWhere(spaceId, userId) {
  return {
    id: spaceId,
    OR: [
      { ownerId: userId },
      { isActive: true, members: { some: { userId } } },
    ],
  };
}

export async function assertSpaceAccess(spaceId, userId, db = prisma) {
  const space = await db.space.findFirst({
    where: spaceAccessWhere(spaceId, userId),
    select: { limitLogs: true },
  });

  if (!space) {
    throw new ForbiddenError("No access to this space");
  }

  return space;
}
