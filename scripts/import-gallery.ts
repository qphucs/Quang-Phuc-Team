/**
 * One-time import of a photo folder into "Tư liệu quý".
 * Run: pnpm exec tsx --conditions=react-server --env-file=.env scripts/import-gallery.ts "D:\path\to\folder"
 * Only .jpg/.jpeg files are imported. Re-running skips files already imported (matched by original name).
 */
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { files, galleryItems } from "@/db/schema";
import { takenAtFromFileName } from "@/features/gallery/filename";
import { saveUpload } from "@/lib/storage";

const IMAGE_EXT = new Set([".jpg", ".jpeg"]);

async function main() {
  const folder = process.argv[2];
  if (!folder) throw new Error('Thiếu đường dẫn thư mục. Ví dụ: "D:\Anh\Ảnh Edit"');

  const names = (await readdir(folder)).filter((name) => IMAGE_EXT.has(path.extname(name).toLowerCase()));
  console.log(`Tìm thấy ${names.length} ảnh trong thư mục.`);

  let imported = 0;
  let skipped = 0;
  for (const name of names) {
    const [existing] = await db
      .select({ id: galleryItems.id })
      .from(galleryItems)
      .innerJoin(files, eq(files.id, galleryItems.fileId))
      .where(and(eq(files.originalName, name)))
      .limit(1);
    if (existing) {
      skipped += 1;
      continue;
    }

    const full = path.join(folder, name);
    const info = await stat(full);
    const saved = await saveUpload(new Uint8Array(await readFile(full)), "image");
    const [file] = await db
      .insert(files)
      .values({
        kind: saved.kind,
        mime: saved.mime,
        sizeBytes: saved.sizeBytes,
        storageKey: saved.storageKey,
        originalName: name.slice(0, 200),
      })
      .returning({ id: files.id });
    await db.insert(galleryItems).values({
      fileId: file.id,
      takenAt: takenAtFromFileName(name) ?? info.mtime,
    });
    imported += 1;
    if (imported % 50 === 0) console.log(`  ...đã nhập ${imported}`);
  }
  console.log(`Xong: nhập ${imported}, bỏ qua (đã có) ${skipped}.`);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
