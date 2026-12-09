"use client";

import { useEffect, useState, type ReactNode } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import OtpInput from "react-otp-input";
import { Field, FormError, PasswordInput } from "@/components/auth/field";
import ButtonBig from "@/components/button-big";
import { createClient } from "@/lib/supabase/client";
import { authErrorMessage } from "@/lib/auth-errors";
import { OTP_LENGTH } from "@/lib/auth-config";
import { newPasswordSchema, type NewPasswordValues } from "@/lib/validation/auth";
import { changePasswordSchema, type ChangePasswordValues } from "@/lib/validation/settings";

const RESEND_SECONDS = 60;

// two modes in the same card:
//   "change" = I know my current password
//   "reset"  = I forgot it: a code is emailed to my own address (same flow as /forgot-password)
export default function PasswordSettings({ email }: { email: string }) {
  const [mode, setMode] = useState<"change" | "reset">("change");

  return mode === "change" ? (
    <ChangePassword onForgot={() => setMode("reset")} />
  ) : (
    <ResetPassword email={email} onBack={() => setMode("change")} />
  );
}

/* ---------- shared card shell (icon + title + divider) ---------- */
function SettingsCard({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-md bg-background-white p-6 shadow-sm">
      <div className="flex items-center gap-4 border-b border-gray-100 pb-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary-teal/10 text-secondary-teal">
          {icon}
        </span>
        <div>
          <h1 className="font-bold text-supporting-blue">{title}</h1>
          <p className="text-sm text-text-gray">{subtitle}</p>
        </div>
      </div>
      <div className="mx-auto mt-6 max-w-xl">{children}</div>
    </section>
  );
}

/* ---------- change password ---------- */
function ChangePassword({ onForgot }: { onForgot: () => void }) {
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({ resolver: zodResolver(changePasswordSchema) });

  async function onSubmit(values: ChangePasswordValues) {
    setServerError("");
    setDone(false);
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) {
      setServerError("يجب تسجيل الدخول اولا");
      return;
    }

    // Supabase does not check the old password on updateUser, so we check it ourselves
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: values.currentPassword,
    });
    if (signInError) {
      setServerError(
        signInError.message.toLowerCase().includes("invalid login credentials")
          ? "كلمة المرور الحالية غير صحيحة"
          : authErrorMessage(signInError.message),
      );
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      setServerError(authErrorMessage(error.message));
      return;
    }

    // log out the other devices, this one stays logged in
    await supabase.auth.signOut({ scope: "others" });
    reset();
    setDone(true);
  }

  return (
    <SettingsCard
      icon={<KeyRound className="size-6" aria-hidden="true" />}
      title="تغيير كلمة المرور"
      subtitle="تأكد من اختيار كلمة مرور قوية لتجنب الوصول غير المصرح به"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Field label="كلمة المرور الحالية" required error={errors.currentPassword?.message}>
          <PasswordInput
            autoComplete="current-password"
            placeholder="أدخل كلمة المرور الحالية"
            {...register("currentPassword")}
          />
        </Field>

        <Field label="كلمة المرور الجديدة" required error={errors.password?.message}>
          <PasswordInput
            autoComplete="new-password"
            placeholder="8 أحرف على الأقل"
            {...register("password")}
          />
        </Field>

        <Field label="تأكيد كلمة المرور الجديدة" required error={errors.confirmPassword?.message}>
          <PasswordInput
            autoComplete="new-password"
            placeholder="أعد كتابة كلمة المرور الجديدة"
            {...register("confirmPassword")}
          />
        </Field>

        <FormError message={serverError} />
        {done && (
          <p role="status" className="rounded-lg bg-notify-green/15 px-4 py-3 text-sm text-notify-green">
            تم تغيير كلمة المرور بنجاح
          </p>
        )}

        <ButtonBig type="submit" disabled={isSubmitting} className="mt-2">
          {isSubmitting ? "جاري الحفظ..." : "تأكيد التغيير الآن"}
        </ButtonBig>

        <button type="button" onClick={onForgot} className="cursor-pointer text-sm text-secondary-teal">
          نسيت كلمة المرور الحالية؟
        </button>
      </form>
    </SettingsCard>
  );
}

/* ---------- reset password (forgot the current one) ---------- */
type Step = "send" | "code" | "password" | "done";

function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 2)}***@${domain}`;
}

function ResetPassword({ email, onBack }: { email: string; onBack: () => void }) {
  const [step, setStep] = useState<Step>("send");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // countdown for the "resend" link
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function sendCode() {
    setError("");
    setInfo("");
    setLoading(true);
    const { error: sendError } = await createClient().auth.resetPasswordForEmail(email);
    setLoading(false);

    if (sendError) {
      setError(authErrorMessage(sendError.message));
      return;
    }
    setCooldown(RESEND_SECONDS);
    setInfo(step === "code" ? "أرسلنا رمزا جديدا الى بريدك" : "");
    setStep("code");
  }

  async function verify() {
    if (otp.length < OTP_LENGTH) {
      setError("أدخل الرمز كاملا");
      return;
    }
    setError("");
    setLoading(true);
    // "recovery" = the code came from a password reset email
    const { error: verifyError } = await createClient().auth.verifyOtp({
      email,
      token: otp,
      type: "recovery",
    });
    setLoading(false);

    if (verifyError) {
      setError(authErrorMessage(verifyError.message));
      return;
    }
    setStep("password");
  }

  const title = "إعادة تعيين كلمة المرور";

  if (step === "send") {
    return (
      <SettingsCard
        icon={<ShieldCheck className="size-6" aria-hidden="true" />}
        title={title}
        subtitle="سنرسل رمز تحقق الى بريدك الإلكتروني المسجل"
      >
        <div className="flex flex-col gap-4">
          <p className="text-center text-sm text-text-black">
            سيصلك رمز من {OTP_LENGTH} أرقام على{" "}
            <span dir="ltr" className="font-bold">
              {maskEmail(email)}
            </span>
          </p>
          <FormError message={error} />
          <ButtonBig type="button" onClick={sendCode} disabled={loading}>
            {loading ? "جاري الإرسال..." : "إرسال الرمز"}
          </ButtonBig>
          <button type="button" onClick={onBack} className="cursor-pointer text-sm text-secondary-teal">
            رجوع
          </button>
        </div>
      </SettingsCard>
    );
  }

  if (step === "code") {
    return (
      <SettingsCard
        icon={<ShieldCheck className="size-6" aria-hidden="true" />}
        title={title}
        subtitle={`أدخل الرمز المكون من ${OTP_LENGTH} أرقام`}
      >
        <div className="flex flex-col items-center gap-6">
          <div dir="ltr">
            <OtpInput
              value={otp}
              onChange={setOtp}
              numInputs={OTP_LENGTH}
              inputType="tel"
              renderInput={(props) => <input {...props} />}
              containerStyle="flex justify-center gap-2"
              inputStyle="w-11! h-12 rounded-xl border border-[#D1DBE1] bg-background-light-gray text-xl text-text-black focus:border-secondary-teal focus:outline-none"
            />
          </div>

          <p className="text-text-black">
            لم يصلك الرمز{" "}
            {cooldown > 0 ? (
              <span className="text-text-gray">يمكنك الإعادة بعد {cooldown} ثانية</span>
            ) : (
              <button type="button" onClick={sendCode} className="cursor-pointer text-secondary-teal">
                إعادة إرسال الرمز
              </button>
            )}
          </p>

          <div className="w-full">
            <FormError message={error} />
            {info && <p className="text-center text-sm text-secondary-teal">{info}</p>}
          </div>

          <ButtonBig type="button" onClick={verify} disabled={loading}>
            {loading ? "جاري التحقق..." : "التالي"}
          </ButtonBig>
          <button type="button" onClick={onBack} className="cursor-pointer text-sm text-secondary-teal">
            رجوع
          </button>
        </div>
      </SettingsCard>
    );
  }

  if (step === "password") {
    return (
      <SettingsCard
        icon={<KeyRound className="size-6" aria-hidden="true" />}
        title="كلمة مرور جديدة"
        subtitle="اختر كلمة مرور جديدة لحسابك"
      >
        <NewPasswordForm onDone={() => setStep("done")} />
      </SettingsCard>
    );
  }

  return (
    <SettingsCard
      icon={<ShieldCheck className="size-6" aria-hidden="true" />}
      title="تم تغيير كلمة المرور"
      subtitle="يمكنك الآن استخدام كلمة المرور الجديدة"
    >
      <ButtonBig type="button" onClick={onBack}>
        رجوع الى الإعدادات
      </ButtonBig>
    </SettingsCard>
  );
}

function NewPasswordForm({ onDone }: { onDone: () => void }) {
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NewPasswordValues>({ resolver: zodResolver(newPasswordSchema) });

  async function onSubmit({ password }: NewPasswordValues) {
    setServerError("");
    const supabase = createClient();

    // works because the code step started a session
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setServerError(authErrorMessage(error.message));
      return;
    }
    await supabase.auth.signOut({ scope: "others" });
    onDone();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <Field label="كلمة المرور الجديدة" required error={errors.password?.message}>
        <PasswordInput
          autoComplete="new-password"
          placeholder="8 أحرف على الأقل"
          {...register("password")}
        />
      </Field>
      <Field label="تأكيد كلمة المرور" required error={errors.confirmPassword?.message}>
        <PasswordInput
          autoComplete="new-password"
          placeholder="أعد كتابة كلمة المرور"
          {...register("confirmPassword")}
        />
      </Field>
      <FormError message={serverError} />
      <ButtonBig type="submit" disabled={isSubmitting} className="mt-2">
        {isSubmitting ? "جاري الحفظ..." : "حفظ كلمة المرور"}
      </ButtonBig>
    </form>
  );
}
