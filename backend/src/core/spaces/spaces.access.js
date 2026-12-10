import { prisma } from "../../shared/db/index.js";
import { ForbiddenError } from "../../shared/errors/index.js";

export function spaceAccessWhere(spaceId, userId, { write = false } = {}) {
  return {
    id: spaceId,
    OR: [
      { ownerId: userId },
      {
        isActive: true,
        members: { some: { userId, ...(write ? { role: { not: "GUEST" } } : {}) } },
      },
    ],
  };
}

export async function assertSpaceAccess(spaceId, userId, db = prisma, options) {
  const space = await db.space.findFirst({
    where: spaceAccessWhere(spaceId, userId, options),
    select: { limitLogs: true },
  });

  if (!space) {
    throw new ForbiddenError("No access to this space");
  }

  return space;
}

export function assertSpaceWriteAccess(spaceId, userId, db = prisma) {
  return assertSpaceAccess(spaceId, userId, db, { write: true });
}
