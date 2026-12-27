import Link from "next/link";
import { Banknote, CalendarDays, Clock, MapPin } from "lucide-react";
import { timeAgo } from "@/lib/time-ago";
import DeliverButton from "@/components/offers/deliver-button";
import type { OfferWithRequest } from "@/types/offer";

export default function OfferCard({ offer }: { offer: OfferWithRequest }) {
  const { request: r } = offer;

  return (
    <article className="overflow-hidden rounded-lg border border-gray-200 bg-background-white">
      {/* my offer */}
      <div className="flex flex-col gap-4 bg-background-light-gray p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <Link href={`/requests/${r.id}`} className="w-fit text-sm font-bold text-secondary-teal">
            عرضي علي الطلب
          </Link>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs font-bold text-text-black">
            <span className="flex items-center gap-1">
              <Banknote className="size-4 text-secondary-teal" aria-hidden="true" />
              قيمة عرضي {offer.price} ريال
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays className="size-4 text-secondary-teal" aria-hidden="true" />
              مدة التنفيذ {offer.deliveryDays} ايام
            </span>
          </div>
          <p className="line-clamp-2 text-xs leading-relaxed text-text-gray">{offer.message}</p>
        </div>

        {offer.status === "pending" && <span className="text-xs text-text-gray">بانتظار قرار العميل</span>}
        {offer.status === "rejected" && <span className="text-xs font-bold text-red-500">تم رفض العرض</span>}
        {offer.status === "in_progress" && <DeliverButton offerId={offer.id} />}
        {offer.status === "delivered" && (
          <span className="text-xs text-text-gray">تم التسليم، بانتظار تأكيد العميل</span>
        )}
      </div>

      {/* the client's request */}
      <div className="flex flex-col gap-2 p-4">
        <h3 className="text-sm font-bold text-text-black">{r.title}</h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-text-gray">{r.details}</p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <ul className="flex flex-wrap gap-2 text-text-gray">
            {r.skills.map((s, i) => (
              <li key={`${s}-${i}`}>{s}</li>
            ))}
          </ul>
          <div className="flex items-center gap-4 text-secondary-teal">
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden="true" />
              {r.country}، {r.city}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden="true" />
              {timeAgo(r.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
