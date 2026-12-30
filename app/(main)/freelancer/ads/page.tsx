import { Suspense } from "react";
import { Megaphone } from "lucide-react";
import AdCard from "@/components/ads/ad-card";
import EmptyState from "@/components/freelancer/empty-state";
import StatusTabs from "@/components/freelancer/status-tabs";
import PageSkeleton from "@/components/profile/page-skeleton";
import { getMyAds } from "@/lib/data/ads";
import { adTabStatuses, type AdTab } from "@/types/ad";

const tabs = [
  { key: "ads", label: "إعلاناتي" },
  { key: "in_progress", label: "قيد التنفيذ" },
  { key: "completed", label: "المكتملة" },
] as const;

type Props = { searchParams: Promise<{ tab?: string }> };

export default function FreelancerAdsPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdsContent({ searchParams }: Props) {
  const { tab } = await searchParams;
  const active: AdTab = tab && tab in adTabStatuses ? (tab as AdTab) : "ads";
  const ads = await getMyAds(active);

  return (
    <div className="flex flex-col gap-4">
      <StatusTabs basePath="/freelancer/ads" tabs={tabs} active={active} label="حالة الاعلانات" />

      {ads.length === 0 ? (
        <EmptyState
          icon={<Megaphone className="size-10" aria-hidden="true" />}
          text="لا توجد اعلانات في هذا القسم"
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {ads.map((ad) => (
            <li key={ad.id}>
              <AdCard ad={ad} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
