import { z } from "zod";

const contactEmail = z
  .string()
  .trim()
  .max(120, "Email tối đa 120 ký tự.")
  .refine((value) => value === "" || z.email().safeParse(value).success, "Email không hợp lệ.")
  .optional();

const facebookUrl = z
  .string()
  .trim()
  .max(200, "Link Facebook tối đa 200 ký tự.")
  .refine(
    (value) => value === "" || /^https?:\/\/(www\.|web\.|m\.)?(facebook\.com|fb\.com)\//i.test(value),
    "Link Facebook phải bắt đầu bằng https://facebook.com/.",
  )
  .optional();

export const updateOwnProfileSchema = z.object({
  name: z.string().trim().min(1, "Hãy nhập họ tên.").max(80, "Họ tên tối đa 80 ký tự."),
  phone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[0-9+\s.-]*$/, "Số điện thoại chỉ gồm số.")
    .optional(),
  contactEmail,
  facebookUrl,
  capcutId: z
    .string()
    .trim()
    .max(50, "ID CapCut tối đa 50 ký tự.")
    .regex(/^[A-Za-z0-9@._-]*$/, "ID CapCut chỉ gồm chữ, số, @, dấu chấm, gạch dưới hoặc gạch ngang.")
    .optional(),
});

export type UpdateOwnProfileInput = z.input<typeof updateOwnProfileSchema>;

export const addChannelSchema = z.object({
  username: z
    .string()
    .trim()
    .regex(/^@?[A-Za-z0-9._]{2,24}$/, "Tên kênh chỉ gồm chữ, số, dấu chấm hoặc gạch dưới (2–24 ký tự)."),
});

export const removeChannelSchema = z.object({ id: z.uuid() });

export const syncChannelSchema = z.object({ id: z.uuid() });

export const setAvatarSchema = z.object({ fileId: z.uuid() });
