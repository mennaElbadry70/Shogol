"use client";

import { useActionState } from "react";
import { createOffer, type OfferFormState } from "@/app/(main)/requests/[id]/actions";
import { Field, inputClass } from "@/components/auth/field";
import ButtonBig from "@/components/button-big";

// "أضف عرضك الآن" (XD frame "Orders"): only rendered for a logged-in freelancer
export default function OfferForm({ requestId }: { requestId: number }) {
  const [state, action, pending] = useActionState<OfferFormState, FormData>(createOffer, {});
  const v = state.values;

  if (state.ok) {
    return (
      <p role="status" className="rounded-lg bg-background-light-gray p-5 text-center text-sm font-bold text-secondary-teal">
        تم ارسال عرضك بنجاح
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4 rounded-lg bg-background-light-gray p-5">
      <input type="hidden" name="requestId" value={requestId} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="قيمة العرض (ريال)" required>
          <input name="price" type="number" min={1} step="any" required placeholder="000" defaultValue={v?.price ?? ""} className={inputClass} />
        </Field>
        <Field label="مدة التنفيذ (ايام)" required>
          <input name="deliveryDays" type="number" min={1} step={1} required placeholder="000" defaultValue={v?.deliveryDays ?? ""} className={inputClass} />
        </Field>
      </div>

      <Field label="تفاصيل العرض" required>
        <textarea name="message" required minLength={10} rows={5} placeholder="تفاصيل العرض" defaultValue={v?.message ?? ""} className={`${inputClass} resize-none`} />
      </Field>

      {state.error && (
        <p role="alert" className="text-sm text-red-500">
          {state.error}
        </p>
      )}

      <div className="sm:w-40">
        <ButtonBig disabled={pending}>{pending ? "جارٍ الارسال..." : "ارسال"}</ButtonBig>
      </div>
    </form>
  );
}
