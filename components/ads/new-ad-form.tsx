"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { createAd, type NewAdState } from "@/app/(main)/services/new/actions";
import { inputClass } from "@/components/auth/field";
import RequestFilesInput from "@/components/requests/request-files-input";
import type { SkillGroup } from "@/components/requests/skills-picker";
import { createClient } from "@/lib/supabase/client";

const labelClass = "text-sm font-bold text-supporting-blue";
const star = <span className="text-red-500"> *</span>;

export default function NewAdForm({ userId, groups }: { userId: string; groups: SkillGroup[] }) {
  const [state, action, pending] = useActionState<NewAdState, FormData>(createAd, {});
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const error = uploadError || state.error;

  // files go from the browser straight to Storage, the action receives their paths.
  // onSubmit (not action=) keeps the typed text when there is an error
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setUploadError("");
    setUploading(true);

    const storage = createClient().storage.from("ad-files");
    const paths: string[] = [];
    for (const file of files) {
      const path = `${userId}/${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase()}`;
      const { error } = await storage.upload(path, file);
      if (error) {
        if (paths.length > 0) await storage.remove(paths);
        setUploadError(`تعذر رفع الملف ${file.name}، حاول مرة اخرى`);
        setUploading(false);
        return;
      }
      paths.push(path);
      formData.append("paths", path);
    }

    setUploading(false);
    startTransition(() => action(formData));
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 rounded-sm bg-background-white p-5 shadow-sm sm:p-8">
      <label className="flex flex-col gap-2">
        <span className={labelClass}>عنوان الاعلان{star}</span>
        <input name="title" required minLength={5} maxLength={150} placeholder="على سبيل المثال , بناء موقع على شبكة الانترنت" className={inputClass} />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>اكتب تفاصيل الاعلان{star}</span>
        <textarea name="details" required minLength={20} maxLength={5000} rows={6} placeholder="صف مشروعك هنا" className={`${inputClass} resize-y text-sm`} />
      </label>

      <label className="flex flex-col gap-2 sm:w-1/2">
        <span className={labelClass}>السعر (ريال){star}</span>
        <input name="price" type="number" required min={1} step="any" placeholder="000" className={inputClass} />
      </label>

      <div className="flex flex-col gap-2">
        <span className={labelClass}>الصور</span>
        <RequestFilesInput files={files} onChange={setFiles} />
      </div>

      <label className="flex flex-col gap-2 sm:w-1/2">
        <span className={labelClass}>اختر التصنيف{star}</span>
        <select name="skillId" required defaultValue="" className={inputClass}>
          <option value="" disabled>التصنيف</option>
          {groups.map((g) => (
            <optgroup key={g.name} label={g.name}>
              {g.skills.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      {error && <p role="alert" className="text-sm text-red-500">{error}</p>}

      {/* RTL: justify-end puts the button on the left, like the XD frame */}
      <button disabled={uploading || pending} className="min-w-32 cursor-pointer self-end rounded-md bg-supporting-blue px-7 py-3 text-white disabled:opacity-60">
        {uploading ? "جارٍ رفع الملفات..." : pending ? "جارٍ النشر..." : "نشر"}
      </button>
    </form>
  );
}
