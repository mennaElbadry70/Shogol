import { Suspense } from "react";
import Link from "next/link";
import Breadcrumb from "@/components/pages/breadcrumb";
import PageSkeleton from "@/components/profile/page-skeleton";
import MyRequestsView from "@/components/requests/my-requests-view";

type Props = { searchParams: Promise<{ tab?: string }> };

// the request owner's page (works for clients and for freelancers), logged-in users only:
// "/my-requests" is in protectedRoutes in proxy.ts
export default function MyRequestsPage({ searchParams }: Props) {
  return (
    <div className="wrapper flex flex-col gap-4 py-6">
      <Breadcrumb current="طلباتي" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-supporting-blue">طلباتي</h1>
        <Link
          href="/requests/new"
          className="rounded-lg bg-secondary-teal px-6 py-2.5 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal"
        >
          اطلب عرض سعر
        </Link>
      </div>
      <Suspense fallback={<PageSkeleton />}>
        <MyRequestsView basePath="/my-requests" searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
