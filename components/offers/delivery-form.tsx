"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { deliverOffer } from "@/app/(main)/freelancer/offers/actions";
import { inputClass } from "@/components/auth/field";
import RequestFilesInput from "@/components/requests/request-files-input";
import { createClient } from "@/lib/supabase/client";

const labelClass = "text-sm font-bold text-supporting-blue";

export default function DeliveryForm({ offerId, userId }: { offerId: number; userId: string }) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // files go from the browser straight to Storage, then the action saves their paths
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const details = String(new FormData(e.currentTarget).get("details") ?? "");
    setError("");
    setBusy(true);

    const storage = createClient().storage.from("delivery-files");
    const uploaded: { name: string; path: string }[] = [];
    let message = "";
    for (const file of files) {
      const path = `${userId}/${offerId}/${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase()}`;
      const { error } = await storage.upload(path, file);
      if (error) {
        message = `تعذر رفع الملف ${file.name}، حاول مرة اخرى`;
        break;
      }
      uploaded.push({ name: file.name.slice(-255), path });
    }

    if (!message) message = (await deliverOffer({ offerId, details, files: uploaded })).error ?? "";

    if (message) {
      if (uploaded.length > 0) await storage.remove(uploaded.map((f) => f.path));
      setError(message);
      setBusy(false);
      return;
    }
    router.push("/freelancer/offers?tab=in_progress");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 bg-background-white p-5 shadow-sm sm:p-8">
      <div className="flex flex-col gap-2">
        <label htmlFor="details" className={labelClass}>
          التفاصيل<span className="text-red-500">*</span>
        </label>
        <textarea id="details" name="details" required minLength={10} maxLength={5000} rows={6} placeholder="صف مشروعك هنا" className={`${inputClass} resize-y text-sm`} />
      </div>

      <div className="flex flex-col gap-2">
        <span className={labelClass}>الملفات</span>
        <RequestFilesInput
          files={files}
          onChange={setFiles}
          hint="اسحب وافلت اي صور او مستندات هنا (الحد الاقصى لحجم الملف 25 ميجابايت)"
        />
      </div>

      {error && <p role="alert" className="text-sm text-red-500">{error}</p>}

      <button disabled={busy} className="mt-4 min-w-32 cursor-pointer self-start rounded-md bg-supporting-blue px-7 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60">
        {busy ? "جارٍ الارسال..." : "ارسال"}
      </button>
    </form>
  );
}
