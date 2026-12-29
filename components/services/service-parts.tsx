import { Banknote, Clock, User } from "lucide-react";
import { timeAgo } from "@/lib/time-ago";
import type { Service } from "@/types/service";

export function Avatar({ person, size }: { person: Service["freelancer"]; size: string }) {
  return (
    <div className={`relative shrink-0 ${size}`}>
      {person.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={person.avatarUrl} alt="" className="size-full rounded-md object-cover" />
      ) : (
        <span className="flex size-full items-center justify-center rounded-md bg-gray-200 text-gray-500">
          <User className="size-1/2" aria-hidden="true" />
        </span>
      )}
      {person.available && (
        <span role="img" aria-label="متاح للعمل" className="absolute -bottom-1 -right-1 size-3 rounded-full border-2 border-white bg-notify-green" />
      )}
    </div>
  );
}

export function PriceTime({ service }: { service: Service }) {
  return (
    <div className="flex items-center gap-5 text-[11px] font-bold text-secondary-teal">
      <span className="flex items-center gap-1"><Banknote className="size-3.5" aria-hidden="true" />{service.price} ريال</span>
      <span className="flex items-center gap-1"><Clock className="size-3.5" aria-hidden="true" />{timeAgo(service.createdAt)}</span>
    </div>
  );
}
