"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import ProfileSection from "@/components/profile/profile-section";
import { Field, LevelListField, SkillsPicker, inputClass } from "@/components/profile/edit-fields";
import { saveProfile } from "@/app/(main)/freelancer/profile/edit/actions";
import { createClient } from "@/lib/supabase/client";
import { countries, locations, nationalities } from "@/lib/locations";
import { platforms, withCurrent } from "@/lib/profile-constants";
import type { Freelancer, SkillOption } from "@/types/freelancer";

export default function EditProfileForm({
  freelancer: f,
  skillOptions,
}: {
  freelancer: Freelancer;
  skillOptions: SkillOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [accountType, setAccountType] = useState(f.accountType);
  const [files, setFiles] = useState<File[]>([]);

  // country -> region -> city -> district, same data as the register page
  const [country, setCountry] = useState(f.country);
  const [region, setRegion] = useState(f.region);
  const [city, setCity] = useState(f.city);
  const [district, setDistrict] = useState(f.district);
  const regions = withCurrent(Object.keys(locations[country] ?? {}), region);
  const citiesList = withCurrent(Object.keys(locations[country]?.[region] ?? {}), city);
  const districts = withCurrent(locations[country]?.[region]?.[city] ?? [], district);
  const [removedIds, setRemovedIds] = useState<number[]>([]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        // 1) upload new files straight from the browser to Storage (keeps the server action small)
        const supabase = createClient();
        const uploaded: { fileName: string; storagePath: string }[] = [];
        for (const file of files) {
          const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
          const path = `${f.id}/gallery/${crypto.randomUUID()}.${ext}`;
          const { error: upErr } = await supabase.storage
            .from("portfolio")
            .upload(path, file, { contentType: file.type });
          if (upErr) throw new Error(`تعذر رفع الملف ${file.name} (صور او PDF حتى 5MB)`);
          uploaded.push({ fileName: file.name, storagePath: path });
        }
        data.set("galleryAdd", JSON.stringify(uploaded));
        data.set("galleryRemove", JSON.stringify(removedIds));

        // 2) save everything else in one server action
        const result = await saveProfile(data);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push("/freelancer/profile");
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
          <Field id="phone" label="رقم الجوال" required>
            <input id="phone" name="phone" type="tel" defaultValue={f.phone} dir="ltr" required className={inputClass} />
          </Field>
          <Field id="email" label="البريد الإلكتروني">
            {/* the email belongs to the login account, so it is read-only here */}
            <input id="email" value={f.email} readOnly dir="ltr" className={`${inputClass} opacity-70`} />
          </Field>
          <Field id="jobTitle" label="المسمى الوظيفي" required>
            <input id="jobTitle" name="jobTitle" defaultValue={f.jobTitle} required className={inputClass} />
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

      <ProfileSection title="نوع الحساب">
        <div className="flex gap-6 text-sm text-text-black">
          {(["individual", "company"] as const).map((t) => (
            <label key={t} className="flex items-center gap-2">
              <input
                type="radio"
                name="accountType"
                value={t}
                checked={accountType === t}
                onChange={() => setAccountType(t)}
                className="accent-secondary-teal"
              />
              {t === "individual" ? "فرد" : "مؤسسة"}
            </label>
          ))}
        </div>
        <div className="mt-4 sm:w-1/2">
          <Field id="nationalId" label="رقم الهوية الوطنية أو جواز السفر">
            <input id="nationalId" name="nationalId" defaultValue={f.nationalId} dir="ltr" className={inputClass} />
          </Field>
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

      <ProfileSection title="مجالات الاختصاص">
        <SkillsPicker options={skillOptions} initial={f.specialties} />
      </ProfileSection>

      <ProfileSection title="الشهادات والدورات">
        <LevelListField fieldName="certificates" idPrefix="cert" nameLabel="اسم الشهادة" addLabel="اضف مهارة" initial={f.certificates} />
      </ProfileSection>

      <ProfileSection title="اللغات">
        <LevelListField fieldName="languages" idPrefix="lang" nameLabel="اللغة" addLabel="اضف لغة" initial={f.languages} />
      </ProfileSection>

      <ProfileSection title="صور الاعمال والشهادات">
        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E3E8EC] p-3 text-sm text-text-gray">
          صور الاعمال والشهادات
          <span className="flex items-center gap-2 rounded-lg border border-text-black px-3 py-1 text-xs text-text-black">
            تحميل الملفات <Plus className="size-4" aria-hidden="true" />
          </span>
          {/* no name on purpose: files are uploaded from the browser, not sent with the form */}
          <input
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp,image/avif,application/pdf"
            className="sr-only"
            onChange={(e) => {
              setFiles((p) => [...p, ...Array.from(e.target.files ?? [])]);
              e.target.value = "";
            }}
          />
        </label>
        <ul className="mt-3 flex flex-wrap gap-2">
          {f.gallery
            .filter((g) => !removedIds.includes(g.id))
            .map((g) => (
              <li key={g.id} className="flex items-center gap-2 rounded-md bg-secondary-teal px-3 py-1.5 text-xs text-white">
                {g.name}
                <button type="button" aria-label="حذف" onClick={() => setRemovedIds((p) => [...p, g.id])} className="cursor-pointer">
                  <X className="size-3" aria-hidden="true" />
                </button>
              </li>
            ))}
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`} className="flex items-center gap-2 rounded-md bg-secondary-teal px-3 py-1.5 text-xs text-white">
              {file.name}
              <button type="button" aria-label="حذف" onClick={() => setFiles((p) => p.filter((_, idx) => idx !== i))} className="cursor-pointer">
                <X className="size-3" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </ProfileSection>

      <ProfileSection title="مواقع شغلي الاخري">
        <div className="flex flex-col gap-3">
          {platforms.map((p) => (
            <div key={p.key} className="grid items-center gap-2 sm:grid-cols-[100px_1fr]">
              <label htmlFor={`link-${p.key}`} className="text-sm text-text-black">{p.label}</label>
              <input
                id={`link-${p.key}`}
                name={`link_${p.key}`}
                defaultValue={f.links[p.key] ?? ""}
                placeholder={p.placeholder}
                dir="ltr"
                className={inputClass}
              />
            </div>
          ))}
        </div>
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
