import Link from "next/link";
import { Banknote, Clock, ImageIcon, MapPin } from "lucide-react";
import AdActions from "@/components/ads/ad-actions";
import { timeAgo } from "@/lib/time-ago";
import type { Ad } from "@/types/ad";

export default function AdCard({ ad }: { ad: Ad }) {
  const place = [ad.country, ad.city].filter(Boolean).join("، ");
  const manageable = ad.status === "active" || ad.status === "paused";

  return (
    <article className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-background-white p-3 sm:flex-row">
      {/* photo (first child = right side in RTL) */}
      <div className="flex aspect-4/3 w-full shrink-0 items-center justify-center overflow-hidden rounded-md bg-gray-100 text-gray-300 sm:w-44">
        {ad.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ad.imageUrl} alt="" className="size-full object-cover" />
        ) : (
          <ImageIcon className="size-10" aria-hidden="true" />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-bold text-text-black">
            <Link href={`/services/${ad.id}`} className="hover:text-secondary-teal">{ad.title}</Link>
          </h3>
          {ad.status === "paused" && (
            <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-text-gray">
              متوقف
            </span>
          )}
        </div>
        <p className="line-clamp-2 text-xs leading-relaxed text-text-gray">
          {ad.description}
        </p>

        {/* location on the right, price and time on the left, like the XD frame */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2">
          {place ? (
            <p className="flex items-center gap-1 text-[11px] font-bold text-text-black">
              <MapPin
                className="size-3.5 text-secondary-teal"
                aria-hidden="true"
              />
              {place}
            </p>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-6 text-[11px] font-bold text-secondary-teal">
            <span className="flex items-center gap-1">
              <Banknote className="size-3.5" aria-hidden="true" />
              {ad.price} ريال
            </span>
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden="true" />
              {timeAgo(ad.createdAt)}
            </span>
          </div>
        </div>

        {manageable && (
          <div className="mt-auto pt-2">
            <AdActions adId={ad.id} status={ad.status as "active" | "paused"} />
          </div>
        )}
      </div>
    </article>
  );
}
