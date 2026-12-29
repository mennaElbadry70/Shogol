import Link from "next/link";
import { Banknote, CalendarDays, Download, User } from "lucide-react";
import CompleteButton from "@/components/requests/complete-button";
import RequestSummary from "@/components/requests/request-summary";
import type { MyRequest } from "@/types/request";

type Props = {
  request: MyRequest;
  // completed requests are no longer in the public feed, so only the other tabs can open the request page
  linkable?: boolean;
};

export default function MyRequestCard({ request: r, linkable = true }: Props) {
  const href = linkable ? `/requests/${r.id}` : undefined;
  const offer = r.acceptedOffer;

  return (
    <article className="overflow-hidden rounded-lg border border-gray-200 bg-background-white">
      {offer ? (
        <div className="flex flex-col gap-4 bg-background-light-gray p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-bold text-secondary-teal">بيانات المشتغل</p>

            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-gray-200 text-gray-400">
                {offer.freelancer?.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={offer.freelancer.avatarUrl} alt="" className="size-full object-cover" />
                ) : (
                  <User className="size-4" aria-hidden="true" />
                )}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-bold text-text-black">{offer.freelancer?.name || "مشتغل"}</p>
                <p className="text-[11px] text-text-gray">{offer.freelancer?.jobTitle}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs font-bold text-text-black">
              <span className="flex items-center gap-1">
                <Banknote className="size-4 text-secondary-teal" aria-hidden="true" />
                قيمة العرض {offer.price} ريال
              </span>
              <span className="flex items-center gap-1">
                <CalendarDays className="size-4 text-secondary-teal" aria-hidden="true" />
                مدة التنفيذ {offer.deliveryDays} ايام
              </span>
            </div>
            <p className="line-clamp-2 text-xs leading-relaxed text-text-gray">{offer.message}</p>
          </div>

          {offer.status === "delivered" && <CompleteButton offerId={offer.id} />}
          {offer.status === "in_progress" && (
            <span className="text-xs text-text-gray">بانتظار تسليم المشتغل</span>
          )}
          {offer.status === "completed" && (
            <span className="text-xs font-bold text-notify-green">تم استكمال الطلب</span>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-background-light-gray p-4 text-xs font-bold text-text-black">
          <span>
            العروض المستلمة: <span className="text-secondary-teal">{r.offersCount}</span>
          </span>
          {href && r.offersCount > 0 && (
            <Link href={href} className="rounded-lg bg-secondary-teal px-4 py-1.5 text-white">
              عرض العروض واختيار الانسب
            </Link>
          )}
        </div>
      )}

      {offer?.delivery && (
        <section className="flex flex-col gap-2 border-b border-gray-200 p-4 text-xs">
          <h3 className="text-sm font-bold text-supporting-blue">تسليم المشروع</h3>
          <p className="whitespace-pre-line break-words leading-relaxed text-text-gray">{offer.delivery.details}</p>
          {offer.delivery.files.length > 0 && (
            <ul className="flex flex-col gap-2">
              {offer.delivery.files.map((f) => (
                <li key={f.url}>
                  <a href={f.url} className="flex items-center gap-2 text-text-gray hover:text-secondary-teal">
                    <Download className="size-4 shrink-0 text-secondary-teal" aria-hidden="true" />
                    <bdi className="break-all">{f.name}</bdi>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <RequestSummary
        title={r.title}
        details={r.details}
        skills={r.skills}
        country={r.country}
        city={r.city}
        createdAt={r.createdAt}
        href={href}
      />
    </article>
  );
}
