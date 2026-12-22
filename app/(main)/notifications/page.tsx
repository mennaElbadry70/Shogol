import { Suspense } from "react";
import NotificationsView from "@/components/notifications/notifications-view";
import Breadcrumb from "@/components/pages/breadcrumb";
import PageSkeleton from "@/components/profile/page-skeleton";

type Props = { searchParams: Promise<{ page?: string }> };

// notifications for every logged-in user, client or freelancer ("/notifications" is in protectedRoutes in proxy.ts)
export default function NotificationsPage({ searchParams }: Props) {
  return (
    <div className="wrapper flex flex-col gap-4 py-6">
      <Breadcrumb current="الاشعارات" />
      <h1 className="text-xl font-bold text-supporting-blue">الاشعارات</h1>
      <Suspense fallback={<PageSkeleton />}>
        <NotificationsView basePath="/notifications" searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
