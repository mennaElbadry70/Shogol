"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import AuthCard from "@/components/auth/auth-card";
import { Field, FormError, PasswordInput, inputClass } from "@/components/auth/field";
import ButtonSmall from "@/components/button-small";
import { createClient } from "@/lib/supabase/client";
import { makeCredentialsSchema, type CredentialsValues } from "@/lib/validation/auth";
import { useRegister, useStepGuard } from "../register-context";

// step 3: username, (full name for freelancers), email, password
export default function RegisterCredentials() {
  const router = useRouter();
  const { data, update } = useRegister();
  const isFreelancer = data.role === "freelancer";
  useStepGuard(data.role !== null && (!isFreelancer || data.accountKind !== null));

  const schema = useMemo(() => makeCredentialsSchema(isFreelancer), [isFreelancer]);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CredentialsValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      username: data.username,
      fullName: data.fullName,
      email: data.email,
      password: data.password,
    },
  });

  async function onSubmit(values: CredentialsValues) {
    // the username must be unique: check it now so the user finds out early
    const supabase = createClient();
    const { data: available, error } = await supabase.rpc("is_username_available", {
      p_username: values.username,
    });

    if (error) {
      setError("root", { message: "تعذر الاتصال بالخادم، حاول مرة أخرى" });
      return;
    }
    if (!available) {
      setError("username", { message: "اسم المستخدم مستخدم بالفعل" });
      return;
    }

    update(values);
    router.push(isFreelancer ? "/register/skills" : "/register/location");
  }

  function goBack() {
    router.push(isFreelancer ? "/register/account-kind" : "/register");
  }

  return (
    <AuthCard showLogo>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Field label="اسم المستخدم" required error={errors.username?.message}>
          <input
            autoComplete="username"
            placeholder="اسم المستخدم"
            className={inputClass}
            {...register("username")}
          />
        </Field>

        {isFreelancer && (
          <Field label="الاسم بالكامل" required error={errors.fullName?.message}>
            <input
              autoComplete="name"
              placeholder="الاسم الأول والاخير"
              className={inputClass}
              {...register("fullName")}
            />
          </Field>
        )}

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
            autoComplete="new-password"
            placeholder="8 أحرف على الأقل"
            {...register("password")}
          />
        </Field>

        <FormError message={errors.root?.message} />

        <div className="mt-2 flex items-center justify-between">
          <ButtonSmall type="button" onClick={goBack}>
            رجوع
          </ButtonSmall>
          <ButtonSmall type="submit" disabled={isSubmitting}>
            {isSubmitting ? "..." : "التالي"}
          </ButtonSmall>
        </div>
      </form>
    </AuthCard>
  );
}
