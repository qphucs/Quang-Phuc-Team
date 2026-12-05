import "server-only";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { files, galleryItems } from "@/db/schema";
import { AppError } from "@/lib/errors";

export type GalleryItem = { id: string; fileId: string; takenAt: Date };

/** Whole album, newest first. Only images are shown. */
export async function listGallery(): Promise<GalleryItem[]> {
  return db
    .select({ id: galleryItems.id, fileId: galleryItems.fileId, takenAt: galleryItems.takenAt })
    .from(galleryItems)
    .innerJoin(files, eq(files.id, galleryItems.fileId))
    .where(eq(files.kind, "image"))
    .orderBy(desc(galleryItems.takenAt), asc(galleryItems.id));
}

/** Adds already-uploaded images to the album. Each image is added once; it is dated "now" until edited. */
export async function addGalleryItems(fileIds: string[], userId: string): Promise<number> {
  const unique = [...new Set(fileIds)];
  const rows = await db
    .select({ id: files.id })
    .from(files)
    .where(and(inArray(files.id, unique), eq(files.kind, "image")));
  if (rows.length !== unique.length) throw new AppError("VALIDATION_ERROR", "Có tệp không phải ảnh.");
  const valid = unique;

  const now = new Date();
  const inserted = await db
    .insert(galleryItems)
    .values(valid.map((fileId) => ({ fileId, takenAt: now, addedBy: userId })))
    .onConflictDoNothing({ target: galleryItems.fileId })
    .returning({ id: galleryItems.id });
  return inserted.length;
}

export async function updateGalleryDate(id: string, takenAt: Date): Promise<void> {
  const [row] = await db
    .update(galleryItems)
    .set({ takenAt })
    .where(eq(galleryItems.id, id))
    .returning({ id: galleryItems.id });
  if (!row) throw new AppError("NOT_FOUND", "Không tìm thấy ảnh này.");
}

/** Removes the photo from the album. The stored file stays, since a skill may still use it. */
export async function removeGalleryItem(id: string): Promise<void> {
  const [row] = await db.delete(galleryItems).where(eq(galleryItems.id, id)).returning({ id: galleryItems.id });
  if (!row) throw new AppError("NOT_FOUND", "Không tìm thấy ảnh này.");
}
