"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import ProfileSection from "@/components/profile/profile-section";
import { Field, LevelListField, inputClass } from "@/components/profile/edit-fields";
import { saveClientProfile } from "@/app/(main)/(client)/profile/edit/actions";
import { countries, locations, nationalities } from "@/lib/locations";
import { withCurrent } from "@/lib/profile-constants";
import type { Freelancer } from "@/types/freelancer";

export default function EditClientForm({
  freelancer: f,
}: {
  freelancer: Freelancer;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // country -> region -> city -> district, same data as the register page
  const [country, setCountry] = useState(f.country);
  const [region, setRegion] = useState(f.region);
  const [city, setCity] = useState(f.city);
  const [district, setDistrict] = useState(f.district);
  const regions = withCurrent(Object.keys(locations[country] ?? {}), region);
  const citiesList = withCurrent(Object.keys(locations[country]?.[region] ?? {}), city);
  const districts = withCurrent(locations[country]?.[region]?.[city] ?? [], district);
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        const result = await saveClientProfile(data);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push("/profile");
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <ProfileSection title="معلوماتك الشخصية">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="fullNameAr" label="الاسم باللغة العربية" required>
            <input id="fullNameAr" name="fullNameAr" defaultValue={f.fullNameAr} placeholder="الاسم" required className={inputClass} />
          </Field>
          <Field id="fullNameEn" label="الاسم باللغة الانجليزية">
            <input id="fullNameEn" name="fullNameEn" defaultValue={f.fullNameEn} placeholder="Name" dir="ltr" className={inputClass} />
          </Field>
          <Field id="phone" label="رقم الجوال">
            <input id="phone" name="phone" type="tel" defaultValue={f.phone} dir="ltr" className={inputClass} />
          </Field>
          <Field id="email" label="البريد الإلكتروني">
            {/* the email belongs to the login account, so it is read-only here */}
            <input id="email" value={f.email} readOnly dir="ltr" className={`${inputClass} opacity-70`} />
          </Field>
          <Field id="nationality" label="الجنسية">
            <select id="nationality" name="nationality" defaultValue={f.nationality} className={inputClass}>
              <option value="">الجنسية</option>
              {withCurrent(nationalities, f.nationality).map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </Field>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm text-text-black">النوع</legend>
            <div className="flex gap-6 text-sm text-text-black">
              <label className="flex items-center gap-2">
                <input type="radio" name="gender" value="male" defaultChecked={f.gender === "male"} className="accent-secondary-teal" />
                ذكر
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="gender" value="female" defaultChecked={f.gender === "female"} className="accent-secondary-teal" />
                انثى
              </label>
            </div>
          </fieldset>
        </div>
      </ProfileSection>

      <ProfileSection title="نبذة عني">
        <textarea
          name="bio"
          defaultValue={f.bio}
          placeholder="اكتب هنا"
          aria-label="نبذة عني"
          maxLength={2000}
          className={`${inputClass} h-32 resize-none`}
        />
      </ProfileSection>

      <ProfileSection title="موقعك">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="country" label="البلد">
            <select
              id="country"
              name="country"
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                setRegion("");
                setCity("");
                setDistrict("");
              }}
              className={inputClass}
            >
              <option value="">البلد</option>
              {withCurrent(countries, f.country).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field id="region" label="المنطقة">
            <select
              id="region"
              name="region"
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                setCity("");
                setDistrict("");
              }}
              className={inputClass}
            >
              <option value="">المنطقة</option>
              {regions.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </Field>
          <Field id="city" label="المدينة">
            <select
              id="city"
              name="city"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setDistrict("");
              }}
              className={inputClass}
            >
              <option value="">المدينة</option>
              {citiesList.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field id="district" label="الحي">
            <select
              id="district"
              name="district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className={inputClass}
            >
              <option value="">الحي</option>
              {districts.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </Field>
        </div>
      </ProfileSection>

      <ProfileSection title="اللغات">
        <LevelListField fieldName="languages" idPrefix="lang" nameLabel="اللغة" addLabel="اضف لغة" initial={f.languages} />
      </ProfileSection>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full cursor-pointer rounded-xl bg-secondary-teal py-3.5 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal disabled:opacity-60 sm:w-48 sm:self-end"
      >
        {pending ? "جاري الحفظ..." : "حفظ التعديلات"}
      </button>
    </form>
  );
}
