"use client";

import { useState, useTransition } from "react";
import { decideOffer } from "@/app/(main)/requests/[id]/actions";

// accept / reject, shown to the request owner on each pending offer
export default function DecideButtons({ offerId, requestId }: { offerId: number; requestId: number }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(decision: "accept" | "reject") {
    setError(null);
    startTransition(async () => {
      const res = await decideOffer(offerId, requestId, decision);
      if (res.error) setError(res.error);
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => run("accept")}
          className="cursor-pointer rounded-lg bg-secondary-teal px-5 py-1.5 text-xs text-white disabled:opacity-60"
        >
          قبول العرض
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => run("reject")}
          className="cursor-pointer rounded-lg border border-[#D1DBE1] px-5 py-1.5 text-xs text-text-black disabled:opacity-60"
        >
          رفض
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
