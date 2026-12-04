import { BadRequestError } from "../../shared/errors/index.js";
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
