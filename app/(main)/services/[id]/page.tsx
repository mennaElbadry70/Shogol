import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Mail, MapPin } from "lucide-react";
import AdActions from "@/components/ads/ad-actions";
import Comments, { type AdComment } from "@/components/services/comments";
import PageSkeleton from "@/components/profile/page-skeleton";
import ShareLinks from "@/components/requests/share-links";
import FavoriteButton from "@/components/services/favorite-button";
import ServiceCard from "@/components/services/service-card";
import { Avatar, PriceTime } from "@/components/services/service-parts";
import ServiceSlider from "@/components/services/service-slider";
import { getViewer } from "@/lib/data/public-requests";
import { createClient } from "@/lib/supabase/server";
import { getFavoriteIds, getNextServiceId, getService, getServices } from "@/lib/data/services";

type Props = { params: Promise<{ id: string }> };

export default function ServicePage({ params }: Props) {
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
  if (!/^\d{1,15}$/.test(id)) notFound();
  const service = await getService(Number(id));
  if (!service) notFound();
  const f = service.freelancer;

  const [viewer, favorites, nextId, similar] = await Promise.all([
    getViewer(),
    getFavoriteIds(),
    getNextServiceId(service.id),
    getServices({ page: 1, pageSize: 4, excludeId: service.id, skillNames: f.skills }),
  ]);
  const supabase = await createClient();
  const [{ data: comments }, { data: ad }] = await Promise.all([
    supabase.rpc("get_ad_comments", { p_ad: service.id }),
    supabase.from("ads").select("status").eq("id", service.id).single(),
  ]);
  const isOwner = viewer?.userId === f.id;
  // only clients can start a chat; visitors are sent to login first (see proxy.ts)
  const canContact = !viewer || viewer.role === "client";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 text-xs text-text-gray">
        <nav aria-label="مسار التنقل" className="flex items-center gap-2">
          <Link href="/services" className="hover:text-secondary-teal">اعلانات المشتغلين</Link>
          <ChevronLeft className="size-3" aria-hidden="true" />
          <span aria-current="page">{service.title}</span>
        </nav>
        {nextId && (
          <Link href={`/services/${nextId}`} className="flex shrink-0 items-center gap-1 font-bold hover:text-secondary-teal">
            الاعلان التالي
            <ChevronLeft className="size-3" aria-hidden="true" />
          </Link>
        )}
      </div>

      <header className="flex flex-wrap items-center gap-4 rounded-lg bg-background-white p-5">
        <Avatar person={f} size="size-20" />
        <div className="flex flex-1 flex-col gap-1">
          <Link href={`/freelancers/${f.id}`} className="font-bold text-text-black hover:text-secondary-teal">{f.name}</Link>
          <p className="text-sm text-text-gray">{f.jobTitle}</p>
          <p className="flex items-center gap-1 text-xs text-text-gray">
            <MapPin className="size-3.5" aria-hidden="true" />
            {[service.country, service.city].filter(Boolean).join("، ")}
          </p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <p className="text-[11px] font-bold text-secondary-teal">اكتمال الملف {f.completion}%</p>
          <PriceTime service={service} />
        </div>
      </header>

      <div className="flex flex-col gap-5 rounded-lg bg-background-white p-5">
        <div>
          <h1 className="font-bold text-text-black">{service.title}</h1>
          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-text-gray">{service.description}</p>
        </div>
        <ServiceSlider key={service.id} files={service.files} title={service.title} />
        <div className="flex flex-wrap justify-center gap-3">
          {canContact && (
            <Link href={`/messages?with=${f.id}`} className="flex items-center gap-2 rounded-lg border border-secondary-teal px-5 py-2.5 text-xs text-secondary-teal">
              <Mail className="size-4" aria-hidden="true" />
              ارسال رسالة
            </Link>
          )}
          <FavoriteButton key={service.id} adId={service.id} initial={favorites.has(service.id)} withLabel />
        </div>
        {isOwner && (ad?.status === "active" || ad?.status === "paused") && (
          <div className="rounded-lg bg-background-light-gray p-3">
            <AdActions adId={service.id} status={ad.status} />
          </div>
        )}
        <ShareLinks path={`/services/${service.id}`} />
      </div>

      <Comments key={service.id} adId={service.id} comments={(comments ?? []) as AdComment[]} loggedIn={Boolean(viewer)} />

      {similar.services.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="sub-heading">اعلانات مشابهة</h2>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {similar.services.map((s) => (
              <li key={s.id}><ServiceCard service={s} favorite={favorites.has(s.id)} layout="column" /></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
