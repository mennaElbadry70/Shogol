import { Suspense } from "react";
import Breadcrumb from "@/components/pages/breadcrumb";
import PageSkeleton from "@/components/profile/page-skeleton";
import Pagination from "@/components/requests/pagination";
import RequestListCard from "@/components/requests/request-list-card";
import RequestsFilters from "@/components/requests/requests-filters";
import {
  getOpenRequests,
  getSkillTree,
  getViewer,
  skillNamesFor,
} from "@/lib/data/public-requests";
import {
  PRICE_MAX,
  PRICE_MIN,
  filtersToQuery,
  parseRequestFilters,
  type RawSearchParams,
} from "@/lib/request-filters";

type Props = { searchParams: Promise<RawSearchParams> };

// public page: anyone can browse the open requests (XD frame "Web 1920 – 3")
export default function RequestsPage({ searchParams }: Props) {
  return (
    <div className="bg-background-light-gray">
      <div className="wrapper py-6">
      <Breadcrumb current="الطلبات" />
      <Suspense fallback={<PageSkeleton />}>
        <RequestsContent searchParams={searchParams} />
      </Suspense>
      </div>
    </div>
  );
}

async function RequestsContent({ searchParams }: Props) {
  const filters = parseRequestFilters(await searchParams);
  const [tree, viewer] = await Promise.all([getSkillTree(), getViewer()]);

  // the slider thumbs only filter when they were moved away from the ends of the track
  const { requests, total, totalPages } = await getOpenRequests({
    page: filters.page,
    q: filters.q,
    skillNames: skillNamesFor(tree, filters.skillIds),
    location: filters.location,
    minPrice: filters.min > PRICE_MIN ? filters.min : undefined,
    maxPrice: filters.max < PRICE_MAX ? filters.max : undefined,
    sort: filters.sort,
    nearCity: filters.near && viewer?.city ? viewer.city : undefined,
  });

  const href = (p: number) => {
    const qs = filtersToQuery(filters, p);
    return qs ? `/requests?${qs}` : "/requests";
  };

  return (
    // the sidebar is first in the code, so it sits on the right in RTL like the design
    <div className="mt-4 grid items-start gap-6 lg:grid-cols-[18rem_1fr]">
      <RequestsFilters tree={tree} initial={filters} canUseNear={Boolean(viewer?.city)} />

      <div className="flex min-w-0 flex-col gap-3 rounded-lg bg-background-white p-4">
        <p className="text-sm text-text-gray" aria-live="polite">
          {total} طلب
        </p>

        {requests.length === 0 ? (
          <p className="p-10 text-center text-sm text-text-gray">
            لا توجد طلبات مطابقة
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {requests.map((r) => (
              <li key={r.id} className="relative">
                <RequestListCard request={r} />
              </li>
            ))}
          </ul>
        )}

        <Pagination page={filters.page} totalPages={totalPages} hrefFor={href} />
      </div>
    </div>
  );
}
