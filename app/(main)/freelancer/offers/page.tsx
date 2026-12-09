import { Suspense } from "react";
import OffersTabs from "@/components/offers/offers-tabs";
import OfferCard from "@/components/offers/offer-card";
import PageSkeleton from "@/components/profile/page-skeleton";
import { getMyOffers } from "@/lib/data/offers";
import { tabStatuses, type OfferTab } from "@/types/offer";

type Props = { searchParams: Promise<{ tab?: string }> };

// the promise is passed down and awaited inside <Suspense> (reading it here would block the page)
export default function FreelancerOffersPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OffersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function OffersContent({ searchParams }: Props) {
  const { tab } = await searchParams;
  const active: OfferTab = tab && tab in tabStatuses ? (tab as OfferTab) : "in_progress";
  const offers = await getMyOffers(active);

  return (
    <div className="flex flex-col gap-4">
      <OffersTabs active={active} />

      {offers.length === 0 ? (
        <p className="rounded-lg bg-background-white p-10 text-center text-sm text-text-gray">
          لا توجد عروض في هذا القسم
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {offers.map((offer) => (
            <li key={offer.id}>
              <OfferCard offer={offer} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
