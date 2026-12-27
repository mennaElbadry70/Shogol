"use client";

import { useRef, useState, useTransition } from "react";
import { X } from "lucide-react";
import { decideOffer } from "@/app/(main)/requests/[id]/actions";

type Props = { offerId: number; requestId: number; canAccept: boolean };

// accept / reject for the request owner. Accepting first opens the commission agreement (XD overlay)
export default function DecideButtons({ offerId, requestId, canAccept }: Props) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [pledges, setPledges] = useState([false, false]);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const texts = [
    "اتعهد واقسم بالله انا المعلن ان أدفع عمولة الموقع وهي ............",
    "كما أتعهد بدفع العمولة خلال 10 أيام من استلام الطلب",
  ];

  function run(decision: "accept" | "reject") {
    setError(null);
    startTransition(async () => {
      const res = await decideOffer(offerId, requestId, decision, pledges.every(Boolean));
      if (res.error) setError(res.error);
      else dialogRef.current?.close();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-2">
        <button type="button" disabled={pending} onClick={() => run("reject")} className="min-w-24 cursor-pointer rounded-lg bg-[#EEF1F6] px-5 py-2 text-xs text-text-gray disabled:opacity-60">
          رفض
        </button>
        {canAccept && (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setError(null);
              setPledges([false, false]);
              dialogRef.current?.showModal();
            }}
            className="min-w-24 cursor-pointer rounded-lg bg-secondary-teal px-5 py-2 text-xs text-white disabled:opacity-60"
          >
            قبول
          </button>
        )}
      </div>

      {/* <dialog> gives the dark backdrop, focus trapping and closing with Escape */}
      <dialog ref={dialogRef} aria-label="اتفاقية العمولة" className="m-auto w-[min(92vw,28rem)] rounded-xl p-0 backdrop:bg-black/40">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <h2 className="font-bold text-text-black">اتفاقية العمولة</h2>
          <button type="button" aria-label="إغلاق" onClick={() => dialogRef.current?.close()} className="cursor-pointer text-text-gray">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="bg-background-light-gray p-6 text-center text-sm leading-7">
          <p className="font-bold">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
          <p>وَأَوْفُوا بِعَهْدِ اللَّهِ إِذَا عَاهَدتُّمْ وَلَا تَنقُضُوا الْأَيْمَانَ بَعْدَ تَوْكِيدِهَا وَقَدْ جَعَلْتُمُ اللَّهَ عَلَيْكُمْ كَفِيلًا ۚ إِنَّ اللَّهَ يَعْلَمُ مَا تَفْعَلُونَ</p>
        </div>
        <div className="flex flex-col gap-4 p-6">
          {texts.map((text, i) => (
            <label key={text} className="flex cursor-pointer items-start gap-3 text-sm font-bold text-text-black">
              <input
                type="checkbox"
                checked={pledges[i]}
                onChange={(e) => setPledges((p) => p.map((v, j) => (j === i ? e.target.checked : v)))}
                className="mt-1 size-4 shrink-0 accent-secondary-teal"
              />
              {text}
            </label>
          ))}
          {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
          <button type="button" disabled={pending || !pledges.every(Boolean)} onClick={() => run("accept")} className="mx-auto w-52 cursor-pointer rounded-lg bg-secondary-teal py-2.5 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50">
            {pending ? "جارٍ الحفظ..." : "تم"}
          </button>
        </div>
      </dialog>

      {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
