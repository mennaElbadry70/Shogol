import Link from "next/link";
import { ImageIcon, MapPin } from "lucide-react";
import FavoriteButton from "./favorite-button";
import { Avatar, PriceTime } from "./service-parts";
import type { Service } from "@/types/service";

// "row" = the list page, "column" = similar services
export default function ServiceCard({ service, favorite, layout = "row" }: { service: Service; favorite: boolean; layout?: "row" | "column" }) {
  const row = layout === "row";
  return (
    <article className={`relative flex h-full flex-col gap-3 rounded-lg border border-gray-100 bg-background-white p-3 hover:shadow-md ${row ? "sm:flex-row" : ""}`}>
      <div className={`flex aspect-4/3 w-full shrink-0 items-center justify-center overflow-hidden rounded-md bg-gray-100 text-gray-300 ${row ? "sm:w-40" : ""}`}>
        {service.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={service.cover} alt="" className="size-full object-cover" />
        ) : (
          <ImageIcon className="size-10" aria-hidden="true" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-center gap-2">
          <Avatar person={service.freelancer} size="size-9" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-text-black">{service.freelancer.name}</p>
            <p className="truncate text-[11px] text-text-gray">{service.freelancer.jobTitle}</p>
          </div>
          {/* above the stretched link */}
          <div className="relative z-10">
            <FavoriteButton adId={service.id} initial={favorite} />
          </div>
        </div>
        <h3 className="border-t border-gray-100 pt-2 text-sm font-bold text-text-black">
          <Link href={`/services/${service.id}`} className="after:absolute after:inset-0 hover:text-secondary-teal">
            {service.title}
          </Link>
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-text-gray">{service.description}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1 text-[11px] text-text-black">
            <MapPin className="size-3.5" aria-hidden="true" />
            {[service.country, service.city].filter(Boolean).join("، ")}
          </p>
          <PriceTime service={service} />
        </div>
      </div>
    </article>
  );
}
