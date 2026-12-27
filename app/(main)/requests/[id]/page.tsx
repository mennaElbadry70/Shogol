import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Download, User } from "lucide-react";
import Breadcrumb from "@/components/pages/breadcrumb";
import PageSkeleton from "@/components/profile/page-skeleton";
import OfferForm from "@/components/requests/offer-form";
import PublicOffers from "@/components/requests/public-offers";
import ShareLinks from "@/components/requests/share-links";
import {
  getAttachments,
  getNextRequestId,
  getPrivateOffers,
  getPublicOffers,
  getRequest,
  getViewer,
} from "@/lib/data/public-requests";
import { timeAgo } from "@/lib/time-ago";

type Props = { params: Promise<{ id: string }> };

export default function RequestDetailsPage({ params }: Props) {
  return (
    <div className="bg-background-light-gray">
      <div className="wrapper py-6">
        <Suspense fallback={<PageSkeleton />}>
          <Content params={params} />
        </Suspense>
      </div>
    </div>
  );
}

async function Content({ params }: Props) {
  const { id } = await params;
  const requestId = Number(id);
  if (!Number.isInteger(requestId) || requestId <= 0) notFound();

  const [request, viewer, offers, privateOffers, attachments, nextId] = await Promise.all([
    getRequest(requestId),
    getViewer(),
    getPublicOffers(requestId),
    getPrivateOffers(requestId),
    getAttachments(requestId),
    getNextRequestId(requestId),
  ]);
  if (!request) notFound();

  const isOwner = viewer?.userId === request.clientId;
  const isFreelancer = viewer?.role === "freelancer" && !isOwner;
  const alreadyOffered = [...privateOffers.values()].length > 0 && isFreelancer;
  const place = [request.country, request.city].filter(Boolean).join("، ");

  const rows = [
    ["حالة الطلب", request.status !== "open" ? "قيد التنفيذ" : isOwner ? "تلقي العروض" : "مفتوح"],
    ["عدد العروض", String(request.offersCount)],
    ...(request.budget !== null ? [["الميزانية", `${request.budget} ريال`]] : []),
    ...(place ? [["المكان", place]] : []),
    ["تاريخ النشر", timeAgo(request.createdAt)],
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <Breadcrumb current={request.title} />
        {nextId && (
          <Link href={`/requests/${nextId}`} className="flex shrink-0 items-center gap-1 text-xs text-text-gray hover:text-secondary-teal">
            الطلب التالي
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      {/* RTL: the first column is the right one, so the details sidebar comes first in the code
          (like the XD frame). On phones it drops below the request (max-lg:order-last). */}
      <div className="grid items-start gap-6 lg:grid-cols-[18rem_1fr]">
        {/* side column: details + request owner, then the share box */}
        <aside className="flex h-fit flex-col gap-3 text-xs max-lg:order-last">
          <div className="flex flex-col gap-4 rounded-lg bg-background-white p-5">
            <h2 className="text-sm font-bold text-text-black">التفاصيل</h2>
            <dl className="flex flex-col gap-3">
              {rows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-text-gray">{label}</dt>
                  <dd className="text-text-black">{value}</dd>
                </div>
              ))}
            </dl>

            {!isOwner && (
            <div className="flex flex-col gap-3 border-t border-gray-100 pt-4">
              <h2 className="text-sm font-bold text-text-black">صاحب الطلب</h2>
              <div className="flex items-center gap-3">
                {request.clientAvatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={request.clientAvatarUrl} alt="" className="size-9 rounded object-cover" />
                ) : (
                  <span className="flex size-9 items-center justify-center rounded bg-gray-200 text-gray-400">
                    <User className="size-5" aria-hidden="true" />
                  </span>
                )}
                <div>
                  <p className="font-bold text-text-black">{request.clientName}</p>
                  <p className="text-text-gray">{request.clientCountry}</p>
                </div>
              </div>
            </div>
            )}
          </div>

          <ShareLinks path={`/requests/${request.id}`} />
        </aside>

        {/* main column */}
        <div className="flex min-w-0 flex-col gap-4">
          <section className="rounded-lg bg-background-white p-5">
            <h1 className="text-lg font-bold text-text-black">
              {request.title}
            </h1>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-text-gray">
              {request.details}
            </p>
            {request.skillNames.length > 0 && (
              <p className="mt-4 text-xs text-text-black">{request.skillNames.join(" , ")}</p>
            )}
          </section>

          {attachments.length > 0 && (
            <section className="flex flex-col gap-3 rounded-lg bg-background-white p-5">
              <h2 className="text-sm font-bold text-text-black">الملفات المرفقة</h2>
              <ul className="flex flex-col gap-2 text-xs">
                {attachments.map((f) => (
                  <li key={f.url}>
                    <a href={f.url} className="flex items-center gap-2 text-text-gray hover:text-secondary-teal">
                      <Download className="size-4 shrink-0 text-secondary-teal" aria-hidden="true" />
                      <bdi className="break-all">{f.name}</bdi>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* freelancer: the offer form. logged-out: "log in first". client account: a message. The owner sees none. */}
          {!isOwner && (
            <section className="flex flex-col gap-3">
              <h2 className="text-sm font-bold text-text-black">
                أضف عرضك الآن
              </h2>
              {alreadyOffered ? (
                <p className="rounded-lg bg-[#EEF1F6] p-5 text-center text-sm text-text-gray">
                  لقد قدمت عرضا على هذا الطلب، تابعه من{" "}
                  <Link href="/freelancer/offers?tab=pending" className="text-secondary-teal">عروضي</Link>
                </p>
              ) : request.status !== "open" ? (
                <p className="rounded-lg bg-[#EEF1F6] p-5 text-center text-sm text-text-gray">
                  هذا الطلب لم يعد يستقبل عروضا
                </p>
              ) : !viewer ? (
                <p className="rounded-lg bg-[#EEF1F6] p-5 text-center text-sm font-bold text-secondary-teal">
                  لا يمكنك ان تقدم عرضا لهذا الطلب، تأكد من{" "}
                  <Link
                    href={`/login?next=${encodeURIComponent(`/requests/${request.id}`)}`}
                    className="underline"
                  >
                    تسجيل الدخول
                  </Link>{" "}
                  اولا
                </p>
              ) : isFreelancer ? (
                <OfferForm requestId={request.id} />
              ) : (
                <p className="rounded-lg bg-[#EEF1F6] p-5 text-center text-sm text-text-gray">
                  حساب العميل لا يمكنه تقديم عروض
                </p>
              )}
            </section>
          )}

          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-bold text-text-black">
              العروض المقدمة
            </h2>
            <PublicOffers
              requestId={request.id}
              offers={offers}
              privateOffers={privateOffers}
              isOwner={isOwner}
              canAccept={request.status === "open"}
              viewerId={viewer?.userId ?? null}
            />
          </section>
        </div>

      </div>
    </div>
  );
}
