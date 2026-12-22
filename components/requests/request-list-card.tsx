import Link from "next/link";
import { Banknote, Clock, MapPin, MessageSquareText } from "lucide-react";
import { timeAgo } from "@/lib/time-ago";
import type { PublicRequest } from "@/types/public-request";

// one row of the /requests list (XD frame "Web 1920 – 3")
export default function RequestListCard({ request: r }: { request: PublicRequest }) {
  const place = [r.country, r.city].filter(Boolean).join("، ");

  return (
    <article className="rounded-lg border border-gray-200 bg-background-white p-4 transition-shadow focus-within:shadow-md hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-bold text-text-black">
          <Link href={`/requests/${r.id}`} className="after:absolute after:inset-0 hover:text-secondary-teal">
            {r.title}
          </Link>
        </h3>
        <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-secondary-teal">
          <MessageSquareText className="size-3.5" aria-hidden="true" />
          {r.offersCount} عروض
        </span>
      </div>

      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-text-gray">{r.details}</p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <ul className="flex flex-wrap gap-2 text-text-gray">
          {r.skillNames.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-4 font-bold text-secondary-teal">
          {r.budget !== null && (
            <span className="flex items-center gap-1">
              <Banknote className="size-3.5" aria-hidden="true" />
              {r.budget} ريال
            </span>
          )}
          {place && (
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden="true" />
              {place}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" />
            {timeAgo(r.createdAt)}
          </span>
        </div>
      </div>
    </article>
  );
}
