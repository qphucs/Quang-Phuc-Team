/**
 * Imports a lesson built by tools/lesson-builder into the web app as a DRAFT skill.
 *
 *   pnpm lesson:import lia-cam
 *
 * Reads content/lessons/<folder>/lesson.json and its assets/ folder, uploads the media through the same
 * storage layer as the admin upload route, then creates (or, when a skill with the same title exists,
 * updates) the skill with saveSkill. The skill stays a draft until an admin presses "Đăng bài".
 */
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { and, asc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { files, levels, skills, users } from "@/db/schema";
import type { SessionUser } from "@/lib/auth";
import { saveUpload, type UploadKind } from "@/lib/storage";
import { skillInputSchema } from "@/features/skills/schemas";
import { saveSkill } from "@/features/skills/service";

type LessonSpec = {
  title: string;
  summary: string;
  credit?: string;
  difficulty: "basic" | "intermediate" | "advanced";
  durationMin: number;
  tags: string[];
  levelNumber?: number;
  steps: { title: string; body: string; params?: string[] }[];
};

async function upload(filePath: string, kind: UploadKind, ownerId: string, label: string): Promise<string> {
  const saved = await saveUpload(new Uint8Array(await readFile(filePath)), kind);
  const [row] = await db
    .insert(files)
    .values({
      kind: saved.kind,
      mime: saved.mime,
      sizeBytes: saved.sizeBytes,
      storageKey: saved.storageKey,
      originalName: label.slice(0, 200),
      uploadedBy: ownerId,
    })
    .returning({ id: files.id });
  return row.id;
}

async function main() {
  const folder = process.argv[2];
  if (!folder) throw new Error("Usage: pnpm lesson:import <folder under content/lessons>");
  const lessonDir = path.resolve("content", "lessons", folder);
  const assets = path.join(lessonDir, "assets");
  const spec = JSON.parse(await readFile(path.join(lessonDir, "lesson.json"), "utf8")) as LessonSpec;

  const [owner] = await db
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(and(eq(users.role, "owner"), isNull(users.deletedAt)))
    .orderBy(asc(users.createdAt))
    .limit(1);
  if (!owner) throw new Error("No owner account found. Run pnpm seed first.");
  const actor = { id: owner.id, role: owner.role } as SessionUser;

  const [level] = spec.levelNumber
    ? await db.select({ id: levels.id }).from(levels).where(eq(levels.number, spec.levelNumber)).limit(1)
    : [];

  console.log("Uploading media…");
  const coverFileId = await upload(path.join(assets, "cover.jpg"), "image", owner.id, `${folder}-cover.jpg`);
  const videoFileId = await upload(path.join(assets, "result.mp4"), "video", owner.id, `${folder}-ket-qua.mp4`);

  const steps = [];
  for (const [index, step] of spec.steps.entries()) {
    const n = String(index + 1).padStart(2, "0");
    const clip = path.join(assets, `step-${n}.mp4`);
    const still = path.join(assets, `step-${n}.jpg`);
    let mediaFileId: string | null = null;
    if (existsSync(clip)) mediaFileId = await upload(clip, "video", owner.id, `${folder}-buoc-${n}.mp4`);
    else if (existsSync(still)) mediaFileId = await upload(still, "image", owner.id, `${folder}-buoc-${n}.jpg`);

    // Parameters are shown in the media too; repeating them in text keeps them searchable and copyable.
    const params = step.params?.length ? `\n\nThông số:\n${step.params.map((p) => `• ${p}`).join("\n")}` : "";
    steps.push({ title: step.title, body: `${step.body}${params}`.slice(0, 2000), mediaFileId });
  }

  const summary = spec.credit ? `${spec.summary} ${spec.credit}` : spec.summary;
  // Same schema as the editor, so the admin can open and save this draft without validation errors.
  const input = skillInputSchema.parse({
    title: spec.title,
    summary,
    difficulty: spec.difficulty,
    durationMin: spec.durationMin,
    tags: spec.tags,
    coverFileId,
    videoKind: "upload",
    videoFileId,
    levelId: level?.id ?? null,
    isRequired: false,
    steps,
    attachments: [],
  });

  const [existing] = await db
    .select({ id: skills.id })
    .from(skills)
    .where(and(eq(skills.title, spec.title), isNull(skills.deletedAt)))
    .limit(1);
  const { id } = await saveSkill(actor, { ...input, id: existing?.id });
  const [saved] = await db.select({ slug: skills.slug, status: skills.status }).from(skills).where(eq(skills.id, id));

  console.log(`\n${existing ? "Cập nhật" : "Tạo"} bài nháp: ${spec.title}`);
  console.log(`  Trạng thái : ${saved.status}`);
  console.log(`  Level      : ${level ? `Level ${spec.levelNumber}` : "chưa xếp (chưa có level số này)"}`);
  console.log(`  Xem        : http://localhost:3000/hoc/${saved.slug}`);
  console.log(`  Sửa / Đăng : http://localhost:3000/quan-tri/bai-hoc/${id}\n`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
