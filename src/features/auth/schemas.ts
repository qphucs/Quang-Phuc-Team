import { z } from "zod";

export const signInSchema = z.object({
  username: z.string().trim().min(3, "Enter at least 3 characters.").max(254, "Email or username is too long."),
  password: z.string().min(1, "Enter your password."),
});
export type SignInInput = z.infer<typeof signInSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Hãy nhập mật khẩu hiện tại."),
    newPassword: z.string().min(8, "Mật khẩu mới có ít nhất 8 ký tự.").max(128),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Mật khẩu nhập lại không khớp.",
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    path: ["newPassword"],
    message: "Mật khẩu mới phải khác mật khẩu hiện tại.",
  });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
