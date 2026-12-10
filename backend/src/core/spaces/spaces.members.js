import { prisma, withSerializableTransaction } from "../../shared/db/index.js";
import { ConflictError, ForbiddenError, NotFoundError } from "../../shared/errors/index.js";
import { spaceAccessWhere } from "./spaces.access.js";
import { MANAGER_ASSIGNABLE_ROLES, OWNER_ASSIGNABLE_ROLES } from "./spaces.inputs.js";

const memberUserSelect = { id: true, name: true, slug: true, avatar: true };

function assignableRoles(isOwner, memberRole) {
  if (isOwner) return OWNER_ASSIGNABLE_ROLES;
  if (memberRole === "MANAGER") return MANAGER_ASSIGNABLE_ROLES;
  return [];
}

export async function listSpaceMembers(userId, spaceId) {
  const space = await prisma.space.findFirst({
    where: spaceAccessWhere(spaceId, userId),
    select: {
      owner: { select: memberUserSelect },
      members: {
        select: { role: true, user: { select: memberUserSelect } },
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      },
    },
  });
  if (!space) throw new ForbiddenError("No access to this space");

  const members = space.members
    .filter(({ user }) => user.id !== space.owner.id)
    .map(({ user, role }) => ({ ...user, role }));
  const isOwner = space.owner.id === userId;
  return {
    members: [{ ...space.owner, role: "OWNER" }, ...members],
    isOwner,
    assignableRoles: assignableRoles(isOwner, members.find(({ id }) => id === userId)?.role),
  };
}

async function getMemberAccess(tx, userId, spaceId) {
  const space = await tx.space.findFirst({
    where: spaceAccessWhere(spaceId, userId),
    select: {
      ownerId: true,
      members: { where: { userId }, select: { role: true } },
    },
  });
  if (!space) throw new ForbiddenError("No access to this space");

  const isOwner = space.ownerId === userId;
  return {
    ownerId: space.ownerId,
    isOwner,
    roles: assignableRoles(isOwner, space.members[0]?.role),
  };
}

export async function addSpaceMember(userId, spaceId, { slug, role }) {
  try {
    await withSerializableTransaction(async (tx) => {
      const access = await getMemberAccess(tx, userId, spaceId);
      if (!access.roles.includes(role)) throw new ForbiddenError("Cannot assign this role");

      const user = await tx.user.findUnique({ where: { slug }, select: { id: true } });
      if (!user) throw new NotFoundError("User not found");
      if (user.id === access.ownerId) {
        throw new ConflictError("User is already a space member", { slug: ["Already a member"] });
      }

      await tx.spaceMember.create({ data: { spaceId, userId: user.id, role } });
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw new ConflictError("User is already a space member", { slug: ["Already a member"] });
    }
    throw error;
  }
}

export async function updateSpaceMember(userId, spaceId, memberId, role) {
  await withSerializableTransaction(async (tx) => {
    const access = await getMemberAccess(tx, userId, spaceId);
    if (memberId === access.ownerId || !access.roles.includes(role)) {
      throw new ForbiddenError("Cannot assign this role");
    }

    const where = { spaceId_userId: { spaceId, userId: memberId } };
    const member = await tx.spaceMember.findUnique({ where, select: { role: true } });
    if (!member) throw new NotFoundError("Space member not found");
    if (!access.isOwner && !access.roles.includes(member.role)) {
      throw new ForbiddenError("Cannot edit this member");
    }

    await tx.spaceMember.update({ where, data: { role } });
  });
}

export async function removeSpaceMember(userId, spaceId, memberId) {
  await withSerializableTransaction(async (tx) => {
    const access = await getMemberAccess(tx, userId, spaceId);
    if (!access.isOwner || memberId === access.ownerId) {
      throw new ForbiddenError("Cannot remove this member");
    }

    const { count } = await tx.spaceMember.deleteMany({ where: { spaceId, userId: memberId } });
    if (!count) throw new NotFoundError("Space member not found");

    await tx.user.updateMany({
      where: { id: memberId, currentSpaceId: spaceId },
      data: { currentSpaceId: null },
    });
  });
}
