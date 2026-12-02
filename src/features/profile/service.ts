import "server-only";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { learningProgress, skills, users } from "@/db/schema";
import { computeLevelStatus } from "@/lib/levels";

export type SavedLesson = {
  skillId: string;
  slug: string;
  title: string;
  difficulty: "basic" | "intermediate" | "advanced";
  updatedAt: Date;
};

export type CompletedLesson = {
  skillId: string;
  slug: string;
  title: string;
  difficulty: "basic" | "intermediate" | "advanced";
  completedAt: Date | null;
};

export async function getMyProfileOverview(userId: string) {
  const [[profile], levelStatus, lessons] = await Promise.all([
    db.select({ joinedAt: users.joinedAt }).from(users).where(eq(users.id, userId)).limit(1),
    computeLevelStatus(userId),
    db
      .select({
        skillId: learningProgress.skillId,
        status: learningProgress.status,
        slug: skills.slug,
        title: skills.title,
        difficulty: skills.difficulty,
        completedAt: learningProgress.completedAt,
        updatedAt: learningProgress.updatedAt,
      })
      .from(learningProgress)
      .innerJoin(skills, eq(skills.id, learningProgress.skillId))
      .where(and(eq(learningProgress.userId, userId), eq(skills.status, "published"), isNull(skills.deletedAt)))
      .orderBy(desc(learningProgress.updatedAt)),
  ]);

  const saved: SavedLesson[] = lessons
    .filter((row) => row.status === "saved")
    .map(({ skillId, slug, title, difficulty, updatedAt }) => ({ skillId, slug, title, difficulty, updatedAt }));
  const completed: CompletedLesson[] = lessons
    .filter((row) => row.status === "completed")
    .slice(0, 5)
    .map(({ skillId, slug, title, difficulty, completedAt }) => ({ skillId, slug, title, difficulty, completedAt }));
  const completedCount = lessons.filter((row) => row.status === "completed").length;

  return {
    joinedAt: profile?.joinedAt ?? null,
    levels: levelStatus.levels,
    currentLevelId: levelStatus.currentLevelId,
    saved,
    completed,
    completedCount,
  };
}
