"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import AuthCard from "@/components/auth/auth-card";
import { Field, FormError, inputClass } from "@/components/auth/field";
import ButtonSmall from "@/components/button-small";
import { createClient } from "@/lib/supabase/client";
import { authErrorMessage } from "@/lib/auth-errors";
import { countries, locations } from "@/lib/locations";
import { uploadPortfolio } from "@/lib/upload-portfolio";
import { locationSchema, type LocationValues } from "@/lib/validation/auth";
import { useRegister, useStepGuard } from "../register-context";

// last step: location, then the account is created in Supabase
export default function RegisterLocation() {
  const router = useRouter();
  const { data, update, reset } = useRegister();
  useStepGuard(data.role !== null && data.email !== "");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LocationValues>({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      country: data.country,
      region: data.region,
      city: data.city,
      district: data.district,
    },
  });

  const country = watch("country");
  const region = watch("region");
  const city = watch("city");
  const regions = Object.keys(locations[country] ?? {});
  const cities = Object.keys(locations[country]?.[region] ?? {});
  const districts = locations[country]?.[region]?.[city] ?? [];

  async function onSubmit(values: LocationValues) {
    setServerError("");
    const all = { ...data, ...values };
    update(values);

    const isFreelancer = all.role === "freelancer";
    const supabase = createClient();

    // everything in "data" is copied into the profiles table by a database trigger
    const { data: result, error } = await supabase.auth.signUp({
      email: all.email,
      password: all.password,
      options: {
        data: {
          username: all.username,
          full_name: all.fullName,
          role: all.role,
          account_kind: isFreelancer ? all.accountKind : "",
          gender: isFreelancer && all.accountKind === "individual" ? all.gender : "",
          national_id: isFreelancer && all.accountKind === "individual" ? all.nationalId : "",
          nationality: isFreelancer ? all.nationality : "",
          commercial_register: isFreelancer && all.accountKind === "company" ? all.commercialRegister : "",
          country: all.country,
          region: all.region,
          city: all.city,
          district: all.district,
          skill_ids: isFreelancer ? all.skillIds : [],
        },
      },
    });

    if (error) {
      setServerError(authErrorMessage(error.message));
      return;
    }
    // Supabase hides "email already exists" by returning a user with no identities
    if (result.user && result.user.identities?.length === 0) {
      setServerError(authErrorMessage("already registered"));
      return;
    }

    if (result.session && result.user) {
      // email confirmation is off: the user is already logged in
      if (isFreelancer) await uploadPortfolio(supabase, result.user.id, all.files);
      reset();
      router.replace("/profile");
      router.refresh();
    } else {
      // email confirmation is on: Supabase emailed a code, the user types it on the next page
      router.push("/register/verify");
    }
  }

  function goBack() {
    if (data.role === "client") router.push("/register/credentials");
    else if (data.accountKind === "company") router.push("/register/company-info");
    else router.push("/register/individual-info");
  }

  return (
    <AuthCard title="معلومات الموقع" showLogo={false}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Field label="الدولة" required error={errors.country?.message}>
          <select
            className={inputClass}
            {...register("country", {
              onChange: () => {
                setValue("region", "");
                setValue("city", "");
                setValue("district", "");
              },
            })}
          >
            <option value="">اختيار الدولة</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>

        <Field label="المنطقة" required error={errors.region?.message}>
          <select
            className={inputClass}
            disabled={!country}
            {...register("region", {
              onChange: () => {
                setValue("city", "");
                setValue("district", "");
              },
            })}
          >
            <option value="">اختيار المنطقة</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </Field>

        <Field label="المدينة/المحافظة" required error={errors.city?.message}>
          <select
            className={inputClass}
            disabled={!region}
            {...register("city", { onChange: () => setValue("district", "") })}
          >
            <option value="">اختيار المدينة</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>

        <Field label="الحي" required error={errors.district?.message}>
          <select className={inputClass} disabled={!city} {...register("district")}>
            <option value="">اختيار الحي</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </Field>

        <FormError message={serverError} />

        <div className="mt-2 flex items-center justify-between">
          <ButtonSmall type="button" onClick={goBack}>
            رجوع
          </ButtonSmall>
          <ButtonSmall type="submit" disabled={isSubmitting}>
            {isSubmitting ? "جاري التسجيل..." : "تسجيل"}
          </ButtonSmall>
        </div>
      </form>
    </AuthCard>
  );
}
