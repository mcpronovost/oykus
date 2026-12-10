import { SPACE_OUTPUT_SELECT, toSpaceOutput } from "../spaces/spaces.outputs.js";

export const USER_PROFILE_SELECT = {
  id: true,
  name: true,
  slug: true,
  avatar: true,
  cover: true,
  createdAt: true,
};

export const USER_OUTPUT_SELECT = {
  ...USER_PROFILE_SELECT,
  isSlugAuto: true,
  language: true,
  timezone: true,
  currentSpace: {
    select: SPACE_OUTPUT_SELECT,
  },
  memberships: {
    select: { spaceId: true, role: true },
  },
  updatedAt: true,
};

export function toUserOutput(user) {
  const space = user.currentSpace;
  const currentSpaceRole = space?.ownerId === user.id
    ? "OWNER"
    : user.memberships.find(({ spaceId }) => spaceId === space?.id)?.role ?? null;

  return {
    id: user.id,
    name: user.name,
    slug: user.slug,
    isSlugAuto: user.isSlugAuto,
    avatar: user.avatar,
    cover: user.cover,
    language: user.language,
    timezone: user.timezone,
    currentSpace: space ? toSpaceOutput(space) : null,
    currentSpaceRole,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
