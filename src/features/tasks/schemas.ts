import { z } from "zod";

export const TASK_STATUSES = ["assigned", "in_progress", "submitted", "approved", "rejected", "cancelled"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  assigned: "Mới giao",
  in_progress: "Đang làm",
  submitted: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Cần sửa",
  cancelled: "Đã hủy",
};

export const TASK_FILTERS = ["todo", "submitted", "rejected", "approved", "cancelled", "all"] as const;
export type TaskFilter = (typeof TASK_FILTERS)[number];

export const TASK_FILTER_LABEL: Record<TaskFilter, string> = {
  todo: "Cần làm",
  submitted: "Chờ duyệt",
  rejected: "Cần sửa",
  approved: "Đã duyệt",
  cancelled: "Đã hủy",
  all: "Tất cả",
};

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .or(z.literal(""))
  .transform((value) => (value ? value : undefined))
  .refine((value) => value === undefined || /^https:\/\//.test(value), "Link phải bắt đầu bằng https://");

const submissionUrl = z
  .string()
  .trim()
  .min(1, "Hãy dán link video.")
  .max(500, "Link tối đa 500 ký tự.")
  .refine((value) => /^https:\/\//.test(value), "Link video phải bắt đầu bằng https://");

const dueDate = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .transform((value) => (value ? value : undefined))
  .refine((value) => value === undefined || /^\d{4}-\d{2}-\d{2}$/.test(value), "Hạn hoàn thành không hợp lệ.");

const trendId = z
  .union([z.literal(""), z.uuid()])
  .optional()
  .transform((value) => (value ? value : undefined));

export const taskInputSchema = z.object({
  title: z.string().trim().min(3, "Tiêu đề có ít nhất 3 ký tự.").max(120, "Tiêu đề tối đa 120 ký tự."),
  brief: z.string().trim().max(2000, "Mô tả tối đa 2000 ký tự.").default(""),
  assigneeId: z
    .string()
    .trim()
    .min(1, "Hãy chọn người nhận việc.")
    .refine((value) => z.uuid().safeParse(value).success, "Hãy chọn người nhận việc."),
  dueAt: dueDate,
  referenceUrl: optionalUrl,
  trendId,
});
export type TaskInput = z.input<typeof taskInputSchema>;
export type TaskOutput = z.output<typeof taskInputSchema>;

export const createTaskSchema = taskInputSchema;
export const updateTaskSchema = taskInputSchema.extend({ id: z.uuid() });

export const taskIdSchema = z.object({ id: z.uuid() });

export const submitTaskSchema = z.object({
  id: z.uuid(),
  submissionUrl,
  submissionNote: z.string().trim().max(500, "Ghi chú tối đa 500 ký tự.").default(""),
});
export type SubmitTaskInput = z.input<typeof submitTaskSchema>;

export const reviewTaskSchema = z
  .object({
    id: z.uuid(),
    decision: z.enum(["approved", "rejected"]),
    note: z.string().trim().max(500, "Ghi chú tối đa 500 ký tự.").default(""),
  })
  .superRefine((value, ctx) => {
    if (value.decision === "rejected" && value.note.length === 0) {
      ctx.addIssue({ code: "custom", path: ["note"], message: "Hãy ghi lý do cần sửa." });
    }
  });
export type ReviewTaskInput = z.input<typeof reviewTaskSchema>;

export const cancelTaskSchema = z.object({
  id: z.uuid(),
  note: z.string().trim().max(500, "Ghi chú tối đa 500 ký tự.").default(""),
});

export const listMyTasksSchema = z.object({ filter: z.enum(TASK_FILTERS).default("todo") });

export const listAdminTasksSchema = z.object({
  filter: z.enum(TASK_FILTERS).default("submitted"),
  q: z.string().trim().max(60).optional(),
});
