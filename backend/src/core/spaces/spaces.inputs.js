import { BadRequestError } from "../../shared/errors/index.js";
import { isSlug } from "../../shared/slugs.js";
import { boolean, object, string, uuid } from "../../shared/validate.js";

const validateSpaceId = uuid();

export function parseSpaceId(input, field = "id") {
  const { value, errors } = validateSpaceId(input);
  if (errors.length > 0) {
    throw new BadRequestError("Validation failed", { [field]: errors });
  }
  return value;
}

export const createSpaceInput = object({
  name: string({ required: true, min: 1, max: 100 }),
  description: string({ required: false, max: 500 }),
});

export const updateSpaceInput = object({
  name: string({ required: false, min: 1, max: 100 }),
  description: string({ required: false, max: 500 }),
});

export const setSpaceActiveInput = object({
  isActive: boolean({ required: true }),
});

export const updateSpaceCoverInput = object({
  data: string({ required: true, trim: false, min: 1, max: 2_000_000 }),
});

export const MANAGER_ASSIGNABLE_ROLES = ["EDITOR", "COLLABORATOR", "GUEST"];
export const OWNER_ASSIGNABLE_ROLES = ["MANAGER", ...MANAGER_ASSIGNABLE_ROLES];

function memberRole(input) {
  const result = string()(input);
  if (!result.errors.length && !OWNER_ASSIGNABLE_ROLES.includes(result.value)) {
    result.errors.push("Invalid member role");
  }
  return result;
}

export const addSpaceMemberInput = object({
  slug: (input) => {
    const result = string()(input);
    if (!result.errors.length) {
      result.value = result.value.replace(/^@/, "");
      if (!isSlug(result.value)) result.errors.push("Invalid slug");
    }
    return result;
  },
  role: memberRole,
});

export const updateSpaceMemberInput = object({ role: memberRole });
