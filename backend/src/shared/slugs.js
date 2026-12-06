import { transliterate } from "transliteration";
import { ConflictError } from "./errors/index.js";
import { isUuid } from "./validate.js";

export function slugify(value) {
  return transliterate(String(value ?? ""), { unknown: "" })
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isSlug(value) {
  return typeof value === "string"
    && value.length <= 120
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
    && !isUuid(value);
}

export async function getUniqueSlug(model, name, fallback, currentId) {
  const base = slugify(name).slice(0, 100).replace(/-$/, "") || fallback;
  const prefix = isUuid(base) ? `${fallback}-${base}` : base;
  let candidate = prefix;
  let suffix = 1;

  while (true) {
    const existing = await model.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === currentId) return candidate;
    candidate = `${prefix}-${suffix}`;
    suffix += 1;
  }
}

export async function writeWithUniqueSlug(write, { manual = false } = {}) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await write();
    } catch (error) {
      if (error.code !== "P2002") throw error;
      const constraint = error.meta?.driverAdapterError?.cause?.constraint;
      const fields = error.meta?.target ?? constraint?.fields;
      const isSlugConflict = (fields?.length === 1 && fields[0] === "slug")
        || ["core_users_slug_key", "core_spaces_slug_key"].includes(constraint?.index);
      if (!isSlugConflict) throw error;
      if (manual || attempt === 7) {
        throw new ConflictError("Slug already in use", { slug: ["Slug already in use"] });
      }
    }
  }
}
