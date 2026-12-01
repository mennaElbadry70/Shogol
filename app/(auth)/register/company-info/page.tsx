"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import AuthCard from "@/components/auth/auth-card";
import { Field, inputClass } from "@/components/auth/field";
import FileUploader from "@/components/auth/file-uploader";
import ButtonSmall from "@/components/button-small";
import { nationalities } from "@/lib/locations";
import { companyInfoSchema, type CompanyInfoValues } from "@/lib/validation/auth";
import { useRegister, useStepGuard } from "../register-context";

// freelancer + company: everything here is optional, so the button can say "skip"
export default function RegisterCompanyInfo() {
  const router = useRouter();
  const { data, update } = useRegister();
  useStepGuard(data.role === "freelancer" && data.accountKind === "company" && data.email !== "");
  const [files, setFiles] = useState<File[]>(data.files);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CompanyInfoValues>({
    resolver: zodResolver(companyInfoSchema),
    defaultValues: {
      commercialRegister: data.commercialRegister,
      nationality: data.nationality,
    },
  });

  const hasData = Boolean(watch("commercialRegister") || watch("nationality") || files.length);

  function onSubmit(values: CompanyInfoValues) {
    update({ ...values, files });
    router.push("/register/location");
  }

  return (
    <AuthCard title="معلومات الشركة (اختياري)" showLogo={false}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Field label="رقم السجل التجاري" error={errors.commercialRegister?.message}>
          <input
            inputMode="numeric"
            placeholder="ادخل رقم السجل التجاري"
            className={inputClass}
            {...register("commercialRegister")}
          />
        </Field>

        <Field label="الجنسية">
          <select className={inputClass} {...register("nationality")}>
            <option value="">اختر الجنسية</option>
            {nationalities.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </Field>

        <Field label="صور الاعمال والشهادات">
          <FileUploader files={files} onChange={setFiles} />
        </Field>

        <div className="mt-2 flex items-center justify-between">
          <ButtonSmall type="button" onClick={() => router.push("/register/skills")}>
            رجوع
          </ButtonSmall>
          <ButtonSmall type="submit">{hasData ? "التالي" : "تخطي"}</ButtonSmall>
        </div>
      </form>
    </AuthCard>
  );
}
