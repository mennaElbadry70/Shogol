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
import { individualInfoSchema, type IndividualInfoValues } from "@/lib/validation/auth";
import { useRegister, useStepGuard } from "../register-context";

// freelancer + individual: gender, id number, nationality, work photos / certificates
export default function RegisterIndividualInfo() {
  const router = useRouter();
  const { data, update } = useRegister();
  useStepGuard(data.role === "freelancer" && data.accountKind === "individual" && data.email !== "");
  const [files, setFiles] = useState<File[]>(data.files);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<IndividualInfoValues>({
    resolver: zodResolver(individualInfoSchema),
    defaultValues: {
      gender: data.gender,
      nationalId: data.nationalId,
      nationality: data.nationality,
    },
  });

  function onSubmit(values: IndividualInfoValues) {
    update({ ...values, files });
    router.push("/register/location");
  }

  return (
    <AuthCard title="معلومات الفرد" showLogo={false}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Field label="النوع" error={errors.gender?.message}>
          <div className="flex gap-10 pt-1">
            <label className="flex items-center gap-2 text-text-black">
              <input type="radio" value="male" className="size-4 accent-secondary-teal" {...register("gender")} />
              ذكر
            </label>
            <label className="flex items-center gap-2 text-text-black">
              <input type="radio" value="female" className="size-4 accent-secondary-teal" {...register("gender")} />
              أنثى
            </label>
          </div>
        </Field>

        <Field label="رقم الهوية" error={errors.nationalId?.message}>
          <input
            inputMode="numeric"
            placeholder="ادخل رقم الهوية"
            className={inputClass}
            {...register("nationalId")}
          />
        </Field>

        <Field label="الجنسية" required error={errors.nationality?.message}>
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
          <ButtonSmall type="submit">التالي</ButtonSmall>
        </div>
      </form>
    </AuthCard>
  );
}
