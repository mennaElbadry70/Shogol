"use client";

import { useActionState } from "react";
import { createRequest, type NewRequestState } from "@/app/(main)/requests/new/actions";
import { Field, inputClass } from "@/components/auth/field";
import ButtonBig from "@/components/button-big";

export type SkillGroup = { name: string; skills: { id: number; name: string }[] };

type Props = {
  groups: SkillGroup[];
  defaultCountry: string;
  defaultCity: string;
  // coming from the small form on the home page
  defaultTitle?: string;
  defaultDetails?: string;
};

export default function NewRequestForm({ groups, defaultCountry, defaultCity, defaultTitle = "", defaultDetails = "" }: Props) {
  const [state, action, pending] = useActionState<NewRequestState, FormData>(createRequest, {});
  const v = state.values;

  return (
    <form action={action} className="flex flex-col gap-5 rounded-lg bg-background-white p-5 sm:p-8">
      <Field label="عنوان الطلب" required>
        <input name="title" required minLength={5} maxLength={150} defaultValue={v?.title ?? defaultTitle} className={inputClass} />
      </Field>

      <Field label="المجال" required>
        <select name="skillId" required defaultValue={v?.skillId ?? ""} className={inputClass}>
          <option value="" disabled>
            اختر المجال
          </option>
          {groups.map((g) => (
            <optgroup key={g.name} label={g.name}>
              {g.skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </Field>

      <Field label="تفاصيل الطلب" required>
        <textarea name="details" required minLength={20} rows={6} placeholder="صف مشروعك هنا" defaultValue={v?.details ?? defaultDetails} className={`${inputClass} resize-none`} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="الميزانية (ريال)">
          <input name="budget" type="number" min={1} step="any" defaultValue={v?.budget ?? ""} className={inputClass} />
        </Field>
        <Field label="الدولة">
          <input name="country" defaultValue={v?.country ?? defaultCountry} className={inputClass} />
        </Field>
        <Field label="المدينة">
          <input name="city" defaultValue={v?.city ?? defaultCity} className={inputClass} />
        </Field>
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-red-500">
          {state.error}
        </p>
      )}

      <div className="sm:w-48 sm:self-end">
        <ButtonBig disabled={pending}>{pending ? "جارٍ النشر..." : "نشر الطلب"}</ButtonBig>
      </div>
    </form>
  );
}
