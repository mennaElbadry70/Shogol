"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// "values" gives the typed text back after an error (React 19 clears the fields after every submit)
export type OfferFormState = {
  ok?: boolean;
  error?: string;
  values?: { price: string; deliveryDays: string; message: string };
};

const offerSchema = z.object({
  requestId: z.coerce.number().int().positive(),
  price: z.coerce.number().positive("اكتب قيمة العرض"),
  deliveryDays: z.coerce.number().int().positive("اكتب مدة التنفيذ بالايام"),
  message: z.string().trim().min(10, "اكتب تفاصيل العرض (10 احرف على الاقل)").max(3000),
});

// freelancer sends an offer on an open request.
// RLS checks: logged in + role = freelancer + the request is open. UNIQUE(request_id, freelancer_id) blocks a second offer.
export async function createOffer(_prev: OfferFormState, formData: FormData): Promise<OfferFormState> {
  const values = {
    price: String(formData.get("price") ?? ""),
    deliveryDays: String(formData.get("deliveryDays") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  const parsed = offerSchema.safeParse({
    requestId: formData.get("requestId"),
    price: formData.get("price"),
    deliveryDays: formData.get("deliveryDays"),
    message: formData.get("message"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "سجل الدخول اولا لتقديم عرض", values };

  const { requestId, price, deliveryDays, message } = parsed.data;
  const { error } = await supabase.from("offers").insert({
    request_id: requestId,
    freelancer_id: user.id,
    price,
    delivery_days: deliveryDays,
    message,
  });

  if (error) {
    if (error.code === "23505") return { error: "لقد قدمت عرضا على هذا الطلب بالفعل", values };
    return { error: "تعذر ارسال العرض، حاول مرة اخرى", values };
  }

  revalidatePath(`/requests/${requestId}`);
  revalidatePath("/freelancer/offers");
  return { ok: true };
}

// the client accepts or rejects one offer. RLS only lets the owner of the request do this,
// and the DB trigger moves the request to in_progress after an accept.
export async function decideOffer(
  offerId: number,
  requestId: number,
  decision: "accept" | "reject",
  agreed: boolean,
): Promise<{ error?: string }> {
  if (decision === "accept" && !agreed) return { error: "يجب الموافقة على اتفاقية العمولة" };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("offers")
    .update({ status: decision === "accept" ? "in_progress" : "rejected" })
    .eq("id", offerId)
    .eq("status", "pending")
    .select("id");

  if (error || !data || data.length === 0) return { error: "تعذر تنفيذ العملية، حاول مرة اخرى" };

  revalidatePath(`/requests/${requestId}`);
  revalidatePath("/freelancer/my-requests");
  revalidatePath("/freelancer/offers");
  revalidatePath("/my-requests");
  revalidatePath("/requests");
  return {};
}
