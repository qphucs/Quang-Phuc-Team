"use server";
import { z } from "zod";
import { action } from "@/lib/action";
import {
  cancelTaskRecord,
  createTaskRecord,
  getMyTaskCounts,
  listAdminTasks,
  listMyTasks,
  listTaskAssignees,
  listTaskTrends,
  reviewTaskRecord,
  startTaskRecord,
  submitTaskRecord,
  updateTaskRecord,
} from "./service";
import {
  cancelTaskSchema,
  createTaskSchema,
  listAdminTasksSchema,
  listMyTasksSchema,
  reviewTaskSchema,
  submitTaskSchema,
  taskIdSchema,
  updateTaskSchema,
} from "./schemas";

/* ----- Admin (task:manage / task:review) ----- */

export const createTaskAction = action({
  schema: createTaskSchema,
  permission: "task:manage",
  handler: (input, { user }) => createTaskRecord(user, input),
});

export const updateTaskAction = action({
  schema: updateTaskSchema,
  permission: "task:manage",
  handler: (input, { user }) => updateTaskRecord(user, input),
});

export const cancelTaskAction = action({
  schema: cancelTaskSchema,
  permission: "task:manage",
  handler: (input, { user }) => cancelTaskRecord(user, input),
});

export const reviewTaskAction = action({
  schema: reviewTaskSchema,
  permission: "task:review",
  handler: (input, { user }) => reviewTaskRecord(user, input),
});

export const listAdminTasksAction = action({
  schema: listAdminTasksSchema,
  permission: "task:review",
  handler: (input) => listAdminTasks(input),
});

export const listTaskAssigneesAction = action({
  schema: z.object({}),
  permission: "task:manage",
  handler: () => listTaskAssignees(),
});

export const listTaskTrendsAction = action({
  schema: z.object({}),
  permission: "task:manage",
  handler: () => listTaskTrends(),
});

/* ----- Member (task:use) ----- */

export const listMyTasksAction = action({
  schema: listMyTasksSchema,
  permission: "task:use",
  handler: (input, { user }) => listMyTasks(user.id, input.filter),
});

export const getMyTaskCountsAction = action({
  schema: z.object({}),
  permission: "task:use",
  handler: (_input, { user }) => getMyTaskCounts(user.id),
});

export const startTaskAction = action({
  schema: taskIdSchema,
  permission: "task:use",
  handler: (input, { user }) => startTaskRecord(user, input.id),
});

export const submitTaskAction = action({
  schema: submitTaskSchema,
  permission: "task:use",
  handler: (input, { user }) => submitTaskRecord(user, input),
});
