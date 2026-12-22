import { Suspense } from "react";
import PageSkeleton from "@/components/profile/page-skeleton";
import MyRequestsView from "@/components/requests/my-requests-view";

type Props = { searchParams: Promise<{ tab?: string }> };

// a freelancer can publish requests too, so the sidebar of the freelancer area has the same list
export default function MyRequestsPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MyRequestsView basePath="/freelancer/my-requests" searchParams={searchParams} />
    </Suspense>
  );
}
