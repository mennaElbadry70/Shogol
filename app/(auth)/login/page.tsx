"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { safeNextPath } from "@/lib/safe-redirect";
import { loginSchema, type LoginValues } from "@/lib/validation/auth";

export default function Login() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  // true only after a login failed because the email or password was wrong
  const [showForgot, setShowForgot] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    setServerError("");
    setShowForgot(false);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword(values);

    if (error) {
      setServerError(authErrorMessage(error.message));
      setShowForgot(
        error.code === "invalid_credentials" ||
          error.message.toLowerCase().includes("invalid login credentials"),
      );
      return;
    }
    // back to the page that asked for the login (read here, so the page needs no <Suspense>)
    const next = safeNextPath(
      new URLSearchParams(window.location.search).get("next"),
    );
    router.replace(next ?? "/");
    router.refresh();
  }

  return (
    <AuthCard title="تسجيل الدخول">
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

        <Field label="كلمة المرور" required error={errors.password?.message}>
          <PasswordInput
            autoComplete="current-password"
            placeholder="كلمة المرور"
            {...register("password")}
          />
        </Field>

        <FormError message={serverError} />

        {showForgot && (
          <Link href="/forgot-password" className="text-sm text-secondary-teal">
            هل نسيت كلمة المرور؟
          </Link>
        )}

        <ButtonBig type="submit" disabled={isSubmitting} className="mt-2">
          {isSubmitting ? "جاري الدخول..." : "دخول"}
        </ButtonBig>

        <hr className="my-1 border-[#c4ccd1]" />
        <p className="text-center text-text-black">
          ليس لديك حساب؟{" "}
          <Link href="/register" className="text-secondary-teal">
            إنشاء حساب
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
