import { BellOff } from "lucide-react";
import EmptyState from "@/components/freelancer/empty-state";
import MarkAllReadButton from "@/components/notifications/mark-all-read-button";
import NotificationCard from "@/components/notifications/notification-card";
import Pagination from "@/components/requests/pagination";
import { getNotifications } from "@/lib/data/notifications";

type Props = {
  // where the page links point to (the freelancer area and the main site share this view)
  basePath: string;
  searchParams: Promise<{ page?: string }>;
};

// the list of notifications of the logged-in user, for clients and freelancers alike
export default async function NotificationsView({ basePath, searchParams }: Props) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1);
  const { notifications, unread, totalPages } = await getNotifications(page);

  if (notifications.length === 0) {
    return <EmptyState icon={<BellOff className="size-10" aria-hidden="true" />} text="لاتوجد إشعارات" />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-text-gray" aria-live="polite">
          {unread > 0 ? `${unread} غير مقروء` : "لا توجد اشعارات غير مقروءة"}
        </p>
        {unread > 0 && <MarkAllReadButton />}
      </div>

      <ul className="flex flex-col gap-3">
        {notifications.map((n) => (
          <li key={n.id}>
            <NotificationCard notification={n} />
          </li>
        ))}
      </ul>

      <Pagination page={page} totalPages={totalPages} hrefFor={(p) => (p > 1 ? `${basePath}?page=${p}` : basePath)} />
    </div>
  );
}
