import { Suspense } from "react";
import NotificationsView from "@/components/notifications/notifications-view";
import PageSkeleton from "@/components/profile/page-skeleton";

type Props = { searchParams: Promise<{ page?: string }> };

// same list as /notifications, shown inside the freelancer area (with its sidebar)
export default function NotificationsPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NotificationsView basePath="/freelancer/notifications" searchParams={searchParams} />
    </Suspense>
  );
}
