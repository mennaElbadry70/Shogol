import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import { timeAgo } from "@/lib/time-ago";

type Props = {
  title: string;
  details: string;
  skills: string[];
  country: string;
  city: string;
  createdAt: string;
  // when given, the title links to the full request page
  href?: string;
};

// the white "request" box that sits under a card (title, description, tags, place, time)
export default function RequestSummary({ title, details, skills, country, city, createdAt, href }: Props) {
  const place = [country, city].filter(Boolean).join("، ");
  return (
    <div className="flex flex-col gap-2 p-4">
      <h3 className="text-sm font-bold text-text-black">
        {href ? (
          <Link href={href} className="hover:text-secondary-teal">
            {title}
          </Link>
        ) : (
          title
        )}
      </h3>
      <p className="line-clamp-2 text-xs leading-relaxed text-text-gray">{details}</p>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <ul className="flex flex-wrap gap-2 text-text-gray">
          {skills.map((s, i) => (
            <li key={`${s}-${i}`}>{s}</li>
          ))}
        </ul>
        <div className="flex items-center gap-4 text-secondary-teal">
          {place && (
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden="true" />
              {place}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" />
            {timeAgo(createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
}
