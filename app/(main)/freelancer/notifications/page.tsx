import { Suspense } from "react";
import { BellOff } from "lucide-react";
import EmptyState from "@/components/freelancer/empty-state";
import NotificationCard from "@/components/notifications/notification-card";
import PageSkeleton from "@/components/profile/page-skeleton";
import { getNotifications } from "@/lib/data/notifications";

export default function NotificationsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NotificationsContent />
    </Suspense>
  );
}

async function NotificationsContent() {
  const notifications = await getNotifications();

  if (notifications.length === 0) {
    return <EmptyState icon={<BellOff className="size-10" aria-hidden="true" />} text="لاتوجد إشعارات" />;
  }

  return (
    <ul className="flex flex-col gap-3">
      {notifications.map((n) => (
        <li key={n.id}>
          <NotificationCard notification={n} />
        </li>
      ))}
    </ul>
  );
}
