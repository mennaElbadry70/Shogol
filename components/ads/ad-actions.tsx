"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pause, Pencil, Play } from "lucide-react";
import { deleteAd, setAdStatus } from "@/app/(main)/freelancer/ads/actions";

export default function AdActions({ adId, status }: { adId: number; status: "active" | "paused" }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<{ error?: string }>) {
    setError(null);
    startTransition(async () => {
      const res = await action();
      if (res.error) setError(res.error);
      setConfirming(false);
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {confirming ? (
          <span className="flex items-center gap-2 text-xs text-text-black">
            حذف الاعلان نهائيا؟
            <button
              type="button"
              disabled={pending}
              onClick={() => run(async () => {
                const res = await deleteAd(adId);
                // the single ad page no longer exists after deleting
                if (!res.error) router.push("/freelancer/ads");
                return res;
              })}
              className="cursor-pointer rounded-lg bg-red-500 px-3 py-1.5 text-white disabled:opacity-60"
            >
              نعم، احذف
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="cursor-pointer text-text-gray">
              الغاء
            </button>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="flex cursor-pointer items-center gap-2 rounded-lg bg-gray-100 px-5 py-2 text-xs text-text-gray"
          >
            حذف
          </button>
        )}

        <div className="ms-auto flex gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => setAdStatus(adId, status === "active" ? "paused" : "active"))}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-secondary-teal px-5 py-2 text-xs text-secondary-teal disabled:opacity-60"
          >
            {status === "active" ? (
              <Pause className="size-3.5" aria-hidden="true" />
            ) : (
              <Play className="size-3.5" aria-hidden="true" />
            )}
            {status === "active" ? "ايقاف" : "تشغيل"}
          </button>

          {/* editing is not built yet */}
          <button
            type="button"
            disabled
            title="قريبا"
            className="flex items-center gap-2 rounded-lg bg-secondary-teal px-5 py-2 text-xs text-white opacity-60"
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            تعديل
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
