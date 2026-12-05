import { and, eq, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { files, galleryItems, skillAttachments, skills, skillSteps, users } from "@/db/schema";
import { AppError, ERROR_CODES } from "@/lib/errors";
import { can } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import { openStored } from "@/lib/storage";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f-]{36}$/i;

/**
 * Anyone (guests included) may read a file used by a published skill.
 * Avatars are member data, so only signed-in users may read them. Editors may read anything.
 */
async function memberCanRead(fileId: string, signedIn: boolean): Promise<boolean> {
  if (signedIn) {
    const [avatar] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.image, `/api/files/${fileId}`))
      .limit(1);
    if (avatar) return true;
  }
  const [inAlbum] = await db
    .select({ id: galleryItems.id })
    .from(galleryItems)
    .where(eq(galleryItems.fileId, fileId))
    .limit(1);
  if (inAlbum) return true;
  const [row] = await db
    .select({ id: skills.id })
    .from(skills)
    .where(
      and(
        eq(skills.status, "published"),
        or(
          eq(skills.coverFileId, fileId),
          eq(skills.videoFileId, fileId),
          sql`exists (select 1 from ${skillSteps} where ${skillSteps.skillId} = ${skills.id} and ${skillSteps.mediaFileId} = ${fileId})`,
          sql`exists (select 1 from ${skillAttachments} where ${skillAttachments.skillId} = ${skills.id} and ${skillAttachments.fileId} = ${fileId})`,
        ),
      ),
    )
    .limit(1);
  return Boolean(row);
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const asDownload = new URL(request.url).searchParams.get("download") === "1";
  const session = await getSession();
  if (!UUID.test(id)) return Response.json({ ok: false, error: { code: "NOT_FOUND" } }, { status: 404 });

  const [file] = await db.select().from(files).where(eq(files.id, id)).limit(1);
  if (!file) return Response.json({ ok: false, error: { code: "NOT_FOUND" } }, { status: 404 });

  const allowed = (session && can(session.user, "skill:write")) || (await memberCanRead(id, Boolean(session)));
  if (!allowed) return Response.json({ ok: false, error: { code: "NOT_FOUND" } }, { status: 404 });

  const etag = `"${file.id}"`;
  const cacheControl = "private, max-age=3600";
  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers: { ETag: etag, "Cache-Control": cacheControl } });
  }

  try {
    const range = request.headers.get("range");
    const result = await openStored(file.storageKey, range);
    const headers: Record<string, string> = {
      "Content-Type": file.mime,
      "Accept-Ranges": "bytes",
      "Cache-Control": cacheControl,
      ETag: etag,
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition":
        file.kind === "document" || asDownload
          ? `attachment; filename*=UTF-8''${encodeURIComponent(file.originalName)}`
          : "inline",
    };
    if (result.status === 416) {
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${result.size}`, ETag: etag, "Cache-Control": cacheControl },
      });
    }
    if (result.status === 206) {
      headers["Content-Range"] = `bytes ${result.start}-${result.end}/${result.size}`;
      headers["Content-Length"] = String(result.end - result.start + 1);
      return new Response(result.stream, { status: 206, headers });
    }
    headers["Content-Length"] = String(result.size);
    return new Response(result.stream, { status: 200, headers });
  } catch (error) {
    const code = error instanceof AppError ? error.code : "INTERNAL_ERROR";
    return Response.json({ ok: false, error: { code } }, { status: ERROR_CODES[code].status });
  }
}
