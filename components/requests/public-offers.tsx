import Link from "next/link";
import { Clock, User } from "lucide-react";
import DecideButtons from "@/components/requests/decide-buttons";
import { timeAgo } from "@/lib/time-ago";
import type { OwnerOffer, PublicOffer } from "@/types/public-request";

type Props = {
  requestId: number;
  offers: PublicOffer[];
  // private data, only filled for the owner of the request (or the freelancer's own offer)
  privateOffers: Map<number, OwnerOffer>;
  isOwner: boolean;
  viewerId: string | null;
  // false once an offer was accepted
  canAccept: boolean;
};

const statusLabels = {
  pending: "قيد الانتظار",
  in_progress: "تم قبول العرض",
  delivered: "تم تسليم العمل",
  completed: "مكتمل",
  rejected: "تم رفض العرض",
  withdrawn: "تم سحب العرض",
};

// "العروض المقدمة": everyone sees who offered and the message; price and days only the owner / the author
export default function PublicOffers({ requestId, offers, privateOffers, isOwner, viewerId, canAccept }: Props) {
  if (offers.length === 0) {
    return <p className="rounded-lg bg-background-white p-6 text-center text-sm text-text-gray">لا توجد عروض بعد</p>;
  }

  return (
    <ul className="divide-y divide-gray-100 rounded-lg bg-background-white">
      {offers.map((o) => {
        const priv = privateOffers.get(o.id);
        const canSeePrivate = Boolean(priv) && (isOwner || o.freelancerId === viewerId);

        return (
          <li key={o.id} className="flex flex-col gap-2 p-4">
            <div className="flex items-center gap-3">
              {o.freelancerAvatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={o.freelancerAvatarUrl} alt="" className="size-10 rounded object-cover" />
              ) : (
                <span className="flex size-10 items-center justify-center rounded bg-gray-200 text-gray-400">
                  <User className="size-5" aria-hidden="true" />
                </span>
              )}
              <div className="leading-tight">
                <p className="text-sm font-bold text-text-black"><Link href={`/freelancers/${o.freelancerId}`} className="hover:text-secondary-teal">{o.freelancerName}</Link></p>
                <p className="text-xs text-text-gray">{o.freelancerJobTitle}</p>
              </div>
            </div>

            {/* price + duration + decision, only for the owner and the offer's author */}
            {canSeePrivate && priv && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-100 p-3">
                <dl className="flex gap-8 text-xs">
                  <div>
                    <dt className="text-text-gray">قيمة العرض</dt>
                    <dd className="font-bold text-text-black">{priv.price} ريال</dd>
                  </div>
                  <div>
                    <dt className="text-text-gray">مدة التنفيذ</dt>
                    <dd className="font-bold text-text-black">{priv.deliveryDays} ايام</dd>
                  </div>
                </dl>
                {isOwner && priv.status === "pending" ? (
                  <DecideButtons offerId={o.id} requestId={requestId} canAccept={canAccept} />
                ) : (
                  <span className={`text-xs font-bold ${priv.status === "rejected" ? "text-red-500" : "text-secondary-teal"}`}>
                    {statusLabels[priv.status]}
                  </span>
                )}
              </div>
            )}

            <p className="text-xs leading-relaxed text-text-gray">{o.message}</p>

            <span className="flex items-center gap-1 text-[11px] text-text-gray">
              <Clock className="size-3.5" aria-hidden="true" />
              {timeAgo(o.createdAt)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
