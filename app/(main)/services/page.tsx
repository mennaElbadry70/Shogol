import { Suspense } from "react";
import type { Metadata } from "next";
import Breadcrumb from "@/components/pages/breadcrumb";
import EmptyState from "@/components/freelancer/empty-state";
import PageSkeleton from "@/components/profile/page-skeleton";
import Pagination from "@/components/requests/pagination";
import ServiceCard from "@/components/services/service-card";
import ServicesFilters, { type ServiceFilterValues } from "@/components/services/services-filters";
import { getSkillTree, getViewer, skillNamesFor } from "@/lib/data/public-requests";
import { getFavoriteIds, getServices } from "@/lib/data/services";

export const metadata: Metadata = { title: "اعلانات المشتغلين | منصة شغل" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default function ServicesPage({ searchParams }: Props) {
  return (
    <div className="bg-background-light-gray">
      <div className="wrapper py-6">
        <Breadcrumb current="اعلانات المشتغلين" />
        <Suspense fallback={<PageSkeleton />}>
          <Content searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Content({ searchParams }: Props) {
  const sp = await searchParams;
  const text = (key: string) => (typeof sp[key] === "string" ? sp[key].trim().slice(0, 80) : "");
  const price = (v: string) => (v !== "" && Number.isFinite(Number(v)) ? Number(v) : undefined);
  const filters: ServiceFilterValues = {
    q: text("q"),
    skillIds: [sp.skill ?? []].flat().map(Number).filter((n) => Number.isInteger(n) && n > 0),
    location: text("loc"),
    min: text("min"),
    max: text("max"),
    available: sp.available === "1",
    favorites: sp.favorites === "1",
  };
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);

  const [tree, viewer, favorites] = await Promise.all([getSkillTree(), getViewer(), getFavoriteIds()]);
  const skillNames = skillNamesFor(tree, filters.skillIds);
  const { services, totalPages } = await getServices({
    page,
    freelancerName: filters.q,
    skillNames,
    location: filters.location,
    minPrice: price(filters.min),
    maxPrice: price(filters.max),
    availableOnly: filters.available,
    onlyIds: filters.favorites ? [...favorites] : undefined,
  });

  const hrefFor = (p: number) => {
    const qs = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => [v ?? []].flat().forEach((x) => k !== "page" && qs.append(k, x)));
    qs.set("page", String(p));
    return `/services?${qs}`;
  };

  return (
    <div className="mt-4 grid items-start gap-6 lg:grid-cols-[18rem_1fr]">
      <ServicesFilters key={JSON.stringify(filters)} tree={tree} initial={filters} loggedIn={Boolean(viewer)} />
      <div className="flex min-w-0 flex-col gap-3">
        {services.length === 0 ? (
          <EmptyState text="لا توجد اعلانات مطابقة" />
        ) : (
          <ul className="flex flex-col gap-3">
            {services.map((s) => (
              <li key={s.id}><ServiceCard service={s} favorite={favorites.has(s.id)} /></li>
            ))}
          </ul>
        )}
        <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
      </div>
    </div>
  );
}
