import { z } from "zod";

/* ---------- login ---------- */
export const loginSchema = z.object({
  email: z.email("البريد الإلكتروني غير صحيح"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});
export type LoginValues = z.infer<typeof loginSchema>;

/* ---------- register: step "credentials" ---------- */
// freelancers also give their full name, clients do not
export function makeCredentialsSchema(isFreelancer: boolean) {
  return z.object({
    username: z
      .string()
      .trim()
      .min(3, "اسم المستخدم يجب ألا يقل عن 3 أحرف")
      .max(30, "اسم المستخدم طويل جدا")
      .regex(/^[\p{L}\p{N}_]+$/u, "استخدم حروفا وأرقاما وشرطة سفلية فقط"),
    fullName: isFreelancer
      ? z.string().trim().min(3, "الاسم بالكامل مطلوب")
      : z.string().trim(),
    email: z.email("البريد الإلكتروني غير صحيح"),
    password: z.string().min(8, "كلمة المرور يجب ألا تقل عن 8 أحرف"),
  });
}
export type CredentialsValues = {
  username: string;
  fullName: string;
  email: string;
  password: string;
};

/* ---------- register: freelancer, individual ---------- */
export const individualInfoSchema = z.object({
  gender: z.enum(["male", "female"], { error: "اختر النوع" }),
  nationalId: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{10,14}$/.test(v), "رقم الهوية غير صحيح"),
  nationality: z.string().min(1, "الجنسية مطلوبة"),
});
export type IndividualInfoValues = z.infer<typeof individualInfoSchema>;

/* ---------- register: freelancer, company (optional) ---------- */
export const companyInfoSchema = z.object({
  commercialRegister: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{10}$/.test(v), "السجل التجاري من 10 أرقام"),
  nationality: z.string(),
});
export type CompanyInfoValues = z.infer<typeof companyInfoSchema>;

/* ---------- register: location (last step) ---------- */
export const locationSchema = z.object({
  country: z.string().min(1, "اختر الدولة"),
  region: z.string().min(1, "اختر المنطقة"),
  city: z.string().min(1, "اختر المدينة"),
  district: z.string().min(1, "اختر الحي"),
});
export type LocationValues = z.infer<typeof locationSchema>;

/* ---------- forgot password: step 1, the email ---------- */
export const forgotPasswordEmailSchema = z.object({
  email: z.email("البريد الإلكتروني غير صحيح"),
});
export type ForgotPasswordEmailValues = z.infer<typeof forgotPasswordEmailSchema>;

/* ---------- forgot password: step 3, the new password ---------- */
export const newPasswordSchema = z
  .object({
    password: z.string().min(8, "كلمة المرور يجب ألا تقل عن 8 أحرف"),
    confirmPassword: z.string().min(1, "أعد كتابة كلمة المرور"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    error: "كلمتا المرور غير متطابقتين",
  });
export type NewPasswordValues = z.infer<typeof newPasswordSchema>;
