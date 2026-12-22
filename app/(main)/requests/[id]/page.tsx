import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, User } from "lucide-react";
import Breadcrumb from "@/components/pages/breadcrumb";
import PageSkeleton from "@/components/profile/page-skeleton";
import OfferForm from "@/components/requests/offer-form";
import PublicOffers from "@/components/requests/public-offers";
import {
  getPrivateOffers,
  getPublicOffers,
  getRequest,
  getViewer,
} from "@/lib/data/public-requests";
import { timeAgo } from "@/lib/time-ago";

type Props = { params: Promise<{ id: string }> };

export default function RequestDetailsPage({ params }: Props) {
  return (
    <div className="wrapper py-6">
      <Suspense fallback={<PageSkeleton />}>
        <Content params={params} />
      </Suspense>
    </div>
  );
}

async function Content({ params }: Props) {
  const { id } = await params;
  const requestId = Number(id);
  if (!Number.isInteger(requestId) || requestId <= 0) notFound();

  const [request, viewer, offers, privateOffers] = await Promise.all([
    getRequest(requestId),
    getViewer(),
    getPublicOffers(requestId),
    getPrivateOffers(requestId),
  ]);
  if (!request) notFound();

  const isOwner = viewer?.userId === request.clientId;
  const isFreelancer = viewer?.role === "freelancer" && !isOwner;
  const alreadyOffered = [...privateOffers.values()].length > 0 && isFreelancer;
  const place = [request.country, request.city].filter(Boolean).join("، ");

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb current={request.title} />

      {/* RTL: the first column is the right one, so the details sidebar comes first in the code
          (like the XD frame). On phones it drops below the request (max-lg:order-last). */}
      <div className="grid items-start gap-6 lg:grid-cols-[18rem_1fr]">
        {/* side column: details + request owner */}
        <aside className="flex h-fit flex-col gap-6 rounded-lg bg-background-white p-5 text-xs max-lg:order-last">
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-bold text-text-black">التفاصيل</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
              <dt className="text-text-gray">حالة الطلب</dt>
              <dd>{request.status === "open" ? "مفتوح" : "قيد التنفيذ"}</dd>
              <dt className="text-text-gray">عدد العروض</dt>
              <dd>{request.offersCount}</dd>
              {request.budget !== null && (
                <>
                  <dt className="text-text-gray">الميزانية</dt>
                  <dd>{request.budget} ريال</dd>
                </>
              )}
              {place && (
                <>
                  <dt className="flex items-center gap-1 text-text-gray">
                    <MapPin className="size-3" aria-hidden="true" />
                    المكان
                  </dt>
                  <dd>{place}</dd>
                </>
              )}
              <dt className="text-text-gray">تاريخ النشر</dt>
              <dd>{timeAgo(request.createdAt)}</dd>
            </dl>
          </div>

          <div className="flex flex-col gap-3 border-t border-gray-100 pt-4">
            <h2 className="text-sm font-bold text-text-black">صاحب الطلب</h2>
            <div className="flex items-center gap-2">
              {request.clientAvatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={request.clientAvatarUrl}
                  alt=""
                  className="size-9 rounded object-cover"
                />
              ) : (
                <span className="flex size-9 items-center justify-center rounded bg-gray-200 text-gray-400">
                  <User className="size-5" aria-hidden="true" />
                </span>
              )}
              <span className="font-bold text-text-black">
                {request.clientName}
              </span>
            </div>
          </div>
        </aside>

        {/* main column */}
        <div className="flex min-w-0 flex-col gap-6">
          <section className="rounded-lg bg-background-white p-5">
            <h1 className="text-lg font-bold text-text-black">
              {request.title}
            </h1>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-text-gray">
              {request.details}
            </p>
            {request.skillNames.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2 text-xs text-text-black">
                {request.skillNames.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            )}
          </section>

          {/* owner: a short note. freelancer: the offer form. logged-out: "log in first". client account: a message. */}
          {isOwner && (
            <p className="rounded-lg bg-background-light-gray p-5 text-center text-sm text-text-gray">
              هذا طلبك، تظهر العروض المقدمة ادناه ويمكنك قبول العرض الانسب او رفضه
            </p>
          )}
          {!isOwner && (
            <section className="flex flex-col gap-3">
              <h2 className="text-sm font-bold text-text-black">
                أضف عرضك الآن
              </h2>
              {request.status !== "open" ? (
                <p className="rounded-lg bg-background-light-gray p-5 text-center text-sm text-text-gray">
                  هذا الطلب لم يعد يستقبل عروضا
                </p>
              ) : !viewer ? (
                <p className="rounded-lg bg-background-light-gray p-5 text-center text-sm font-bold text-secondary-teal">
                  لا يمكنك ان تقدم عرضا لهذا الطلب، تأكد من{" "}
                  <Link
                    href={`/login?next=${encodeURIComponent(`/requests/${request.id}`)}`}
                    className="underline"
                  >
                    تسجيل الدخول
                  </Link>{" "}
                  اولا
                </p>
              ) : alreadyOffered ? (
                <p className="rounded-lg bg-background-light-gray p-5 text-center text-sm text-text-gray">
                  لقد قدمت عرضا على هذا الطلب، تابعه من{" "}
                  <Link
                    href="/freelancer/offers?tab=pending"
                    className="text-secondary-teal"
                  >
                    عروضي
                  </Link>
                </p>
              ) : isFreelancer ? (
                <OfferForm requestId={request.id} />
              ) : (
                <p className="rounded-lg bg-background-light-gray p-5 text-center text-sm text-text-gray">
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
              viewerId={viewer?.userId ?? null}
            />
          </section>
        </div>

      </div>
    </div>
  );
}
