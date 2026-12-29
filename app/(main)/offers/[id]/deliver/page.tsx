import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import DeliveryForm from "@/components/offers/delivery-form";
import PageSkeleton from "@/components/profile/page-skeleton";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ id: string }> };

export default function DeliverPage({ params }: Props) {
  return (
    <div className="bg-background-light-gray pb-16">
      <div className="bg-supporting-blue pb-24 pt-14">
        <div className="wrapper">
          <h1 className="text-3xl font-bold text-secondary-teal">تسليم الطلب</h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-white">
            اشرح ما انجزته وارفق ملفات المشروع. يكتمل الطلب بعد ان يقبل العميل التسليم.
          </p>
        </div>
      </div>
      <div className="wrapper -mt-12">
        <Suspense fallback={<PageSkeleton />}>
          <Content params={params} />
        </Suspense>
      </div>
    </div>
  );
}

async function Content({ params }: Props) {
  const offerId = Number((await params).id);
  if (!Number.isInteger(offerId) || offerId <= 0) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // only my own offer, and only while it is in progress
  const { data: offer } = await supabase
    .from("offers")
    .select("status")
    .eq("id", offerId)
    .eq("freelancer_id", user.id)
    .maybeSingle();
  if (!offer) notFound();
  if (offer.status !== "in_progress") redirect("/freelancer/offers");

  return <DeliveryForm offerId={offerId} userId={user.id} />;
}
