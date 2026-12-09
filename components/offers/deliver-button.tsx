"use client";

import { useState, useTransition } from "react";
import { deliverOffer } from "@/app/(main)/freelancer/offers/actions";

export default function DeliverButton({ offerId }: { offerId: number }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await deliverOffer(offerId);
            setError(res.error ?? null);
          })
        }
        className="w-full cursor-pointer rounded-lg bg-secondary-teal px-6 py-2.5 text-sm text-white disabled:opacity-60 sm:w-auto"
      >
        {pending ? "جاري التسليم..." : "تسليم الطلب"}
      </button>
      {error && (
        <p role="alert" className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
