import { describe, expect, it } from "vitest";
import {
  createTaskSchema,
  listAdminTasksSchema,
  listMyTasksSchema,
  reviewTaskSchema,
  submitTaskSchema,
} from "./schemas";

const userId = "0f0b7c8e-6a57-4f0e-9f7e-3a0f4f1a2b3c";
const taskId = "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d";

describe("createTaskSchema", () => {
  it("accepts a valid task and normalizes empty optionals", () => {
    const parsed = createTaskSchema.parse({
      title: "  Edit video 30s  ",
      assigneeId: userId,
      brief: "",
      dueAt: "",
      referenceUrl: "",
      trendId: "",
    });
    expect(parsed.title).toBe("Edit video 30s");
    expect(parsed.brief).toBe("");
    expect(parsed.dueAt).toBeUndefined();
    expect(parsed.referenceUrl).toBeUndefined();
    expect(parsed.trendId).toBeUndefined();
  });

  it("requires a title and an assignee", () => {
    expect(createTaskSchema.safeParse({ title: "ab", assigneeId: userId }).success).toBe(false);
    expect(createTaskSchema.safeParse({ title: "Edit video", assigneeId: "" }).success).toBe(false);
    expect(createTaskSchema.safeParse({ title: "Edit video", assigneeId: "not-a-uuid" }).success).toBe(false);
  });

  it("accepts only https reference links", () => {
    expect(
      createTaskSchema.safeParse({ title: "Edit video", assigneeId: userId, referenceUrl: "https://example.com/a" })
        .success,
    ).toBe(true);
    expect(
      createTaskSchema.safeParse({ title: "Edit video", assigneeId: userId, referenceUrl: "http://example.com/a" })
        .success,
    ).toBe(false);
  });

  it("accepts a valid due date and rejects other formats", () => {
    expect(createTaskSchema.safeParse({ title: "Edit video", assigneeId: userId, dueAt: "2026-12-10" }).success).toBe(
      true,
    );
    expect(createTaskSchema.safeParse({ title: "Edit video", assigneeId: userId, dueAt: "10/12/2026" }).success).toBe(
      false,
    );
  });
});

describe("submitTaskSchema", () => {
  it("accepts only https video links", () => {
    expect(submitTaskSchema.safeParse({ id: taskId, submissionUrl: "https://drive.google.com/a" }).success).toBe(true);
    expect(submitTaskSchema.safeParse({ id: taskId, submissionUrl: "http://drive.google.com/a" }).success).toBe(false);
    expect(submitTaskSchema.safeParse({ id: taskId, submissionUrl: "" }).success).toBe(false);
  });
});

describe("reviewTaskSchema", () => {
  it("requires a note when rejecting", () => {
    expect(reviewTaskSchema.safeParse({ id: taskId, decision: "rejected", note: "   " }).success).toBe(false);
    expect(reviewTaskSchema.safeParse({ id: taskId, decision: "rejected", note: "Đổi nhạc" }).success).toBe(true);
  });

  it("allows approving without a note", () => {
    expect(reviewTaskSchema.safeParse({ id: taskId, decision: "approved" }).success).toBe(true);
  });
});

describe("list schemas", () => {
  it("defaults to the member todo view and the admin submitted view", () => {
    expect(listMyTasksSchema.parse({})).toEqual({ filter: "todo" });
    expect(listAdminTasksSchema.parse({})).toEqual({ filter: "submitted" });
  });

  it("rejects unknown filters", () => {
    expect(listMyTasksSchema.safeParse({ filter: "done" }).success).toBe(false);
    expect(listAdminTasksSchema.safeParse({ filter: "all", q: "x".repeat(61) }).success).toBe(false);
  });
});
