import { FileText } from "lucide-react";
import EmptyState from "@/components/freelancer/empty-state";
import StatusTabs from "@/components/freelancer/status-tabs";
import MyRequestCard from "@/components/requests/my-request-card";
import { getMyRequests } from "@/lib/data/my-requests";
import { requestTabStatuses, type MyRequestTab } from "@/types/request";

const tabs = [
  { key: "awaiting_offers", label: "بانتظار العروض" },
  { key: "in_progress", label: "قيد التنفيذ" },
  { key: "completed", label: "المكتملة" },
] as const;

const emptyText: Record<MyRequestTab, string> = {
  awaiting_offers: "لا توجد طلبات بانتظار العروض",
  in_progress: "لا توجد طلبات قيد التنفيذ",
  completed: "لا توجد طلبات مكتملة",
};

type Props = {
  // where the tabs link to (the freelancer area and the client area share this view)
  basePath: string;
  searchParams: Promise<{ tab?: string }>;
};

// "طلباتي": the requests I published, in three tabs.
// A request starts in "بانتظار العروض", moves to "قيد التنفيذ" when I accept an offer,
// and to "المكتملة" when I confirm the work is done.
export default async function MyRequestsView({ basePath, searchParams }: Props) {
  const { tab } = await searchParams;
  const active: MyRequestTab = tab && tab in requestTabStatuses ? (tab as MyRequestTab) : "awaiting_offers";
  const requests = await getMyRequests(active);

  return (
    <div className="flex flex-col gap-4">
      <StatusTabs basePath={basePath} tabs={tabs} active={active} label="حالة الطلبات" />

      {requests.length === 0 ? (
        <EmptyState icon={<FileText className="size-10" aria-hidden="true" />} text={emptyText[active]} />
      ) : (
        <ul className="flex flex-col gap-4">
          {requests.map((r) => (
            <li key={r.id}>
              <MyRequestCard request={r} linkable={active !== "completed"} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
