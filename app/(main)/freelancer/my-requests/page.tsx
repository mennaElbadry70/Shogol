import { Suspense } from "react";
import { FileText } from "lucide-react";
import EmptyState from "@/components/freelancer/empty-state";
import StatusTabs from "@/components/freelancer/status-tabs";
import PageSkeleton from "@/components/profile/page-skeleton";
import MyRequestCard from "@/components/requests/my-request-card";
import { getMyRequests } from "@/lib/data/my-requests";
import { requestTabStatuses, type MyRequestTab } from "@/types/request";

const tabs = [
  { key: "in_progress", label: "قيد التنفيذ" },
  { key: "awaiting_offers", label: "بانتظار العروض" },
  { key: "completed", label: "المكتملة" },
] as const;

type Props = { searchParams: Promise<{ tab?: string }> };

export default function MyRequestsPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MyRequestsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function MyRequestsContent({ searchParams }: Props) {
  const { tab } = await searchParams;
  const active: MyRequestTab = tab && tab in requestTabStatuses ? (tab as MyRequestTab) : "in_progress";
  const requests = await getMyRequests(active);

  return (
    <div className="flex flex-col gap-4">
      <StatusTabs basePath="/freelancer/my-requests" tabs={tabs} active={active} label="حالة الطلبات" />

      {requests.length === 0 ? (
        <EmptyState
          icon={<FileText className="size-10" aria-hidden="true" />}
          text="لا توجد طلبات في هذا القسم"
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {requests.map((r) => (
            <li key={r.id}>
              <MyRequestCard request={r} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
