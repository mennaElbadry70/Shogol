import { z } from "zod";

/* ---------- account settings: change password (the user knows the current one) ---------- */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "كلمة المرور الحالية مطلوبة"),
    password: z.string().min(8, "كلمة المرور يجب ألا تقل عن 8 أحرف"),
    confirmPassword: z.string().min(1, "أعد كتابة كلمة المرور"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    error: "كلمتا المرور غير متطابقتين",
  })
  .refine((values) => values.password !== values.currentPassword, {
    path: ["password"],
    error: "كلمة المرور الجديدة يجب أن تختلف عن الحالية",
  });
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
