import { prisma } from "../../shared/db/index.js";
import { assertSpaceAccess, assertSpaceWriteAccess } from "../../core/spaces/spaces.access.js";
import { withSpaceActivity } from "../../core/spaces/spaces.activity.js";
import { afterCursor, toPage } from "../../shared/pagination.js";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "../../shared/errors/index.js";
import {
  NOTE_CATEGORY_OUTPUT_SELECT,
  NOTE_OUTPUT_SELECT,
  toNoteCategoryOutput,
  toNoteOutput,
} from "./notes.outputs.js";

async function getAccessibleNote(noteId, userId) {
  const note = await prisma.note.findUnique({
    where: { id: noteId },
    select: NOTE_OUTPUT_SELECT,
  });

  if (!note) {
    throw new NotFoundError("Note not found");
  }

  await assertSpaceAccess(note.spaceId, userId);
  return note;
}

async function assertCategoryExists(categoryId, db) {
  if (categoryId === undefined || categoryId === null) {
    return;
  }

  const category = await db.noteCategory.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });

  if (!category) {
    throw new NotFoundError("Note category not found");
  }
}

export async function listNotes(userId, { spaceId, page: { limit, cursor } }) {
  await assertSpaceAccess(spaceId, userId);

  const notes = await prisma.note.findMany({
    where: { spaceId, ...afterCursor(cursor, "updatedAt", "desc") },
    select: NOTE_OUTPUT_SELECT,
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    take: limit + 1,
  });

  return toPage(notes, limit, "updatedAt", toNoteOutput);
}

export async function getNote(userId, noteId) {
  const note = await getAccessibleNote(noteId, userId);
  return toNoteOutput(note);
}

export async function createNote(userId, { content, spaceId, categoryId }) {
  const note = await withSpaceActivity(spaceId, userId, "note.created", async (tx) => {
    await assertCategoryExists(categoryId, tx);
    return tx.note.create({
      data: {
        content,
        spaceId,
        userId,
        categoryId: categoryId ?? null,
      },
      select: NOTE_OUTPUT_SELECT,
    });
  });

  return toNoteOutput(note);
}

export async function updateNote(userId, noteId, { content, categoryId }) {
  const existing = await getAccessibleNote(noteId, userId);

  if (existing.userId !== userId) {
    throw new ForbiddenError("Only the author can update this note");
  }

  if (content === undefined && categoryId === undefined) {
    await assertSpaceWriteAccess(existing.spaceId, userId);
    return toNoteOutput(existing);
  }

  const note = await withSpaceActivity(existing.spaceId, userId, "note.updated", async (tx) => {
    await assertCategoryExists(categoryId, tx);
    return tx.note.update({
      where: { id: noteId },
      data: {
        ...(content !== undefined ? { content } : {}),
        ...(categoryId !== undefined ? { categoryId } : {}),
      },
      select: NOTE_OUTPUT_SELECT,
    });
  });

  return toNoteOutput(note);
}

export async function deleteNote(userId, noteId) {
  const existing = await getAccessibleNote(noteId, userId);

  if (existing.userId !== userId) {
    throw new ForbiddenError("Only the author can delete this note");
  }

  await withSpaceActivity(existing.spaceId, userId, "note.deleted", (tx) =>
    tx.note.delete({ where: { id: noteId }, select: { id: true } }),
  );
}

export async function listCategories() {
  const categories = await prisma.noteCategory.findMany({
    select: NOTE_CATEGORY_OUTPUT_SELECT,
    orderBy: { label: "asc" },
  });

  return categories.map(toNoteCategoryOutput);
}

async function assertCategoryWriteAccess(userId) {
  // Note categories are shared across spaces, including read-only spaces.
  const guestMembership = await prisma.spaceMember.findFirst({
    where: { userId, role: "GUEST", space: { ownerId: { not: userId } } },
    select: { id: true },
  });
  if (guestMembership) throw new ForbiddenError("Guests cannot manage shared note categories");
}

export async function createCategory(userId, { label }) {
  await assertCategoryWriteAccess(userId);
  try {
    const category = await prisma.noteCategory.create({
      data: { label },
      select: NOTE_CATEGORY_OUTPUT_SELECT,
    });
    return toNoteCategoryOutput(category);
  } catch (error) {
    if (error?.code === "P2002") {
      throw new ConflictError("Category label already in use");
    }
    throw error;
  }
}

export async function updateCategory(userId, categoryId, { label }) {
  await assertCategoryWriteAccess(userId);
  const existing = await prisma.noteCategory.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });

  if (!existing) {
    throw new NotFoundError("Note category not found");
  }

  try {
    const category = await prisma.noteCategory.update({
      where: { id: categoryId },
      data: { label },
      select: NOTE_CATEGORY_OUTPUT_SELECT,
    });
    return toNoteCategoryOutput(category);
  } catch (error) {
    if (error?.code === "P2002") {
      throw new ConflictError("Category label already in use");
    }
    throw error;
  }
}

export async function deleteCategory(userId, categoryId) {
  await assertCategoryWriteAccess(userId);
  const existing = await prisma.noteCategory.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });

  if (!existing) {
    throw new NotFoundError("Note category not found");
  }

  await prisma.noteCategory.delete({ where: { id: categoryId } });
}
