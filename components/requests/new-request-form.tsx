"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createRequest, type NewRequestState } from "@/app/(main)/requests/new/actions";
import { inputClass } from "@/components/auth/field";
import RequestFilesInput from "@/components/requests/request-files-input";
import SkillsPicker, { type SkillGroup } from "@/components/requests/skills-picker";
import { createClient } from "@/lib/supabase/client";

type Props = {
  userId: string;
  groups: SkillGroup[];
  defaultCountry: string;
  defaultCity: string;
  // coming from the small form on the home page
  defaultTitle?: string;
  defaultDetails?: string;
};

const labelClass = "text-sm font-bold text-supporting-blue";

export default function NewRequestForm({ userId, groups, defaultCountry, defaultCity, defaultTitle = "", defaultDetails = "" }: Props) {
  const router = useRouter();
  const [state, action, pending] = useActionState<NewRequestState, FormData>(createRequest, {});
  const [files, setFiles] = useState<File[]>([]);
  const [skillIds, setSkillIds] = useState<number[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const busy = uploading || pending;

  // the files go from the browser straight to Storage (a server action only accepts 1 MB),
  // then the action receives their paths and saves everything.
  // Using onSubmit also keeps the typed text in the fields when there is an error
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    skillIds.forEach((id) => formData.append("skillIds", String(id)));
    setUploadError("");
    setUploading(true);

    const storage = createClient().storage.from("request-files");
    const uploaded: { name: string; path: string }[] = [];
    for (const file of files) {
      const path = `${userId}/${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase()}`;
      const { error } = await storage.upload(path, file);
      if (error) {
        if (uploaded.length > 0) await storage.remove(uploaded.map((f) => f.path));
        setUploadError(`تعذر رفع الملف ${file.name}، حاول مرة اخرى`);
        setUploading(false);
        return;
      }
      uploaded.push({ name: file.name.slice(-255), path });
    }

    formData.set("attachments", JSON.stringify(uploaded));
    setUploading(false);
    startTransition(() => action(formData));
  }

  const error = uploadError || state.error;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 rounded-sm bg-background-white p-5 shadow-sm sm:p-8">
      <div className="flex flex-col gap-2">
        <label htmlFor="title" className={labelClass}>عنوان الطلب</label>
        <input id="title" name="title" required minLength={5} maxLength={150} placeholder="على سبيل المثال , بناء موقع على شبكة الانترنت" defaultValue={defaultTitle} className={inputClass} />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="details" className={labelClass}>اكتب تفاصيل الطلب</label>
        <textarea id="details" name="details" required minLength={20} maxLength={5000} rows={6} placeholder={"التفاصيل:\n\nالميزانية:\nحضور او عن بعد:\nالوقت او المدة للتنفيذ:"} defaultValue={defaultDetails} className={`${inputClass} resize-y text-sm`} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-2">
          <span className={labelClass}>الميزانية (ريال) - اختياري</span>
          <input name="budget" type="number" min={1} step="any" className={inputClass} />
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>الدولة</span>
          <input name="country" maxLength={80} defaultValue={defaultCountry} className={inputClass} />
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>المدينة</span>
          <input name="city" maxLength={80} defaultValue={defaultCity} className={inputClass} />
        </label>
      </div>

      <RequestFilesInput files={files} onChange={setFiles} />

      <div className="flex flex-col gap-2">
        <label htmlFor="skills" className={labelClass}>ما هي المهارات المطلوبة؟</label>
        <SkillsPicker id="skills" groups={groups} selected={skillIds} onChange={setSkillIds} />
        <p className="text-xs text-text-gray">
          اذا كان طلبك لا يحتاج لمختصين في مجال معين اترك المهارات فارغة، لدينا نخبة من المشتغلين الجاهزين لمساعدتك في اي اختصاص
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-500">{error}</p>
      )}

      {/* RTL + row-reverse: the buttons sit on the left, "ارسال" first, like the XD frame */}
      <div className="mt-4 flex flex-row-reverse justify-start gap-4">
        <button disabled={busy} className="min-w-32 cursor-pointer rounded-md bg-secondary-teal px-7 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60">
          {uploading ? "جارٍ رفع الملفات..." : pending ? "جارٍ الارسال..." : "ارسال"}
        </button>
        <button type="button" onClick={() => router.back()} disabled={busy} className="cursor-pointer px-4 text-secondary-teal">
          رجوع
        </button>
      </div>
    </form>
  );
}
