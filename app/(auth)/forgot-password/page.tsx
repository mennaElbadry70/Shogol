"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import OtpInput from "react-otp-input";
import AuthCard from "@/components/auth/auth-card";
import {
  Field,
  FormError,
  PasswordInput,
  inputClass,
} from "@/components/auth/field";
import ButtonBig from "@/components/button-big";
import { createClient } from "@/lib/supabase/client";
import { authErrorMessage } from "@/lib/auth-errors";
import { OTP_LENGTH } from "@/lib/auth-config";
import {
  forgotPasswordEmailSchema,
  newPasswordSchema,
  type ForgotPasswordEmailValues,
  type NewPasswordValues,
} from "@/lib/validation/auth";

const RESEND_SECONDS = 60;

// the whole flow lives on one page, a small state machine:
// email -> code -> password -> done
type Step = "email" | "code" | "password" | "done";

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");

  if (step === "email") {
    return (
      <EmailStep
        onSent={(sentTo) => {
          setEmail(sentTo);
          setStep("code");
        }}
      />
    );
  }
  if (step === "code") {
    return (
      <CodeStep
        email={email}
        onVerified={() => setStep("password")}
        onBack={() => setStep("email")}
      />
    );
  }
  if (step === "password") {
    return <PasswordStep onDone={() => setStep("done")} />;
  }
  return <DoneStep />;
}

/* ---------- step 1: ask for the email, Supabase sends a code ---------- */
function EmailStep({ onSent }: { onSent: (email: string) => void }) {
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordEmailValues>({
    resolver: zodResolver(forgotPasswordEmailSchema),
  });

  async function onSubmit({ email }: ForgotPasswordEmailValues) {
    setServerError("");
    const { error } = await createClient().auth.resetPasswordForEmail(email);

    if (error) {
      setServerError(authErrorMessage(error.message));
      return;
    }
    // Supabase answers "ok" even when the email is not registered (so nobody can
    // find out which emails have accounts), so we always move on to the code step
    onSent(email);
  }

  return (
    <AuthCard
      title="نسيت كلمة المرور"
      subtitle="أدخل بريدك الإلكتروني وسنرسل لك رمز التحقق"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-4"
      >
        <Field label="البريد الإلكتروني" required error={errors.email?.message}>
          <input
            type="email"
            autoComplete="email"
            placeholder="البريد الإلكتروني"
            className={inputClass}
            {...register("email")}
          />
        </Field>

        <FormError message={serverError} />

        <ButtonBig type="submit" disabled={isSubmitting} className="mt-2">
          {isSubmitting ? "جاري الإرسال..." : "إرسال الرمز"}
        </ButtonBig>

        <hr className="my-1 border-[#c4ccd1]" />
        <p className="text-center text-text-black">
          <Link href="/login" className="text-secondary-teal">
            العودة إلى تسجيل الدخول
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}

/* ---------- step 2: the user types the code from the email ---------- */
type CodeStepProps = {
  email: string;
  onVerified: () => void;
  onBack: () => void;
};

function CodeStep({ email, onVerified, onBack }: CodeStepProps) {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  // countdown for the "resend" link
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function verify() {
    if (otp.length < OTP_LENGTH) {
      setError("أدخل الرمز كاملا");
      return;
    }
    setError("");
    setInfo("");
    setLoading(true);

    // type "recovery" tells Supabase this code came from a password reset email.
    // When it is correct, Supabase logs the user in (a session starts),
    // and that session is what allows us to change the password next.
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
    onVerified();
  }

  async function resend() {
    setError("");
    const { error: resendError } =
      await createClient().auth.resetPasswordForEmail(email);
    if (resendError) {
      setError(authErrorMessage(resendError.message));
      return;
    }
    setInfo("إذا كان البريد مسجلا فقد أرسلنا رمزا جديدا إليه");
    setCooldown(RESEND_SECONDS);
  }

  return (
    <AuthCard
      title="رمز التحقق"
      subtitle={`إذا كان ${email} مسجلا لدينا فقد أرسلنا إليه رمزا من ${OTP_LENGTH} أرقام`}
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
            <span className="text-text-gray">
              يمكنك الإعادة بعد {cooldown} ثانية
            </span>
          ) : (
            <button
              type="button"
              onClick={resend}
              className="cursor-pointer text-secondary-teal"
            >
              إعادة إرسال الرمز
            </button>
          )}
        </p>

        <div className="w-full">
          <FormError message={error} />
          {info && (
            <p className="text-center text-sm text-secondary-teal">{info}</p>
          )}
        </div>

        <ButtonBig type="button" onClick={verify} disabled={loading}>
          {loading ? "جاري التحقق..." : "التالي"}
        </ButtonBig>

        <button
          type="button"
          onClick={onBack}
          className="cursor-pointer text-sm text-secondary-teal"
        >
          تغيير البريد الإلكتروني
        </button>
      </div>
    </AuthCard>
  );
}

/* ---------- step 3: choose the new password ---------- */
function PasswordStep({ onDone }: { onDone: () => void }) {
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NewPasswordValues>({ resolver: zodResolver(newPasswordSchema) });

  async function onSubmit({ password }: NewPasswordValues) {
    setServerError("");
    const supabase = createClient();

    // works because step 2 started a session
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setServerError(authErrorMessage(error.message));
      return;
    }

    // the old password may have been stolen, so log out the other devices
    await supabase.auth.signOut({ scope: "others" });
    onDone();
  }

  return (
    <AuthCard title="كلمة مرور جديدة" subtitle="اختر كلمة مرور جديدة لحسابك">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-4"
      >
        <Field
          label="كلمة المرور الجديدة"
          required
          error={errors.password?.message}
        >
          <PasswordInput
            autoComplete="new-password"
            placeholder="8 أحرف على الأقل"
            {...register("password")}
          />
        </Field>

        <Field
          label="تأكيد كلمة المرور"
          required
          error={errors.confirmPassword?.message}
        >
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
    </AuthCard>
  );
}

/* ---------- done ---------- */
function DoneStep() {
  const router = useRouter();

  return (
    <AuthCard title="تم تغيير كلمة المرور">
      <p className="mb-6 text-center text-text-black">
        تم تغيير كلمة المرور بنجاح، وتم تسجيل دخولك.
      </p>
      <ButtonBig
        type="button"
        onClick={() => {
          router.replace("/");
          router.refresh();
        }}
      >
        الذهاب إلى الصفحة الرئيسية
      </ButtonBig>
    </AuthCard>
  );
}

// menna45_khaled60;
