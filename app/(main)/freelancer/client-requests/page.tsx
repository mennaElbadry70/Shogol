import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Users } from "lucide-react";
import EmptyState from "@/components/freelancer/empty-state";
import PageSkeleton from "@/components/profile/page-skeleton";
import Pagination from "@/components/requests/pagination";
import RequestListCard from "@/components/requests/request-list-card";
import { getFreelancerSkillNames, getOpenRequests, getSkillTree } from "@/lib/data/public-requests";
import { createClient } from "@/lib/supabase/server";

type Props = { searchParams: Promise<{ page?: string }> };

// "طلبات العملاء": the open requests that match the skills the freelancer picked,
// newest first, without the requests he published himself
export default function ClientRequestsPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: Props) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const tree = await getSkillTree();
  const skillNames = await getFreelancerSkillNames(user.id, tree);

  if (skillNames.length === 0) {
    return (
      <EmptyState
        icon={<Users className="size-10" aria-hidden="true" />}
        text="اضف مهاراتك من تعديل حسابي لتظهر هنا الطلبات المناسبة لك"
      />
    );
  }

  const { requests, totalPages } = await getOpenRequests({
    page,
    skillNames,
    excludeClientId: user.id,
  });

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-bold text-supporting-blue">طلبات العملاء المناسبة لمجالاتك</h1>

      {requests.length === 0 ? (
        <EmptyState
          icon={<Users className="size-10" aria-hidden="true" />}
          text="لا توجد طلبات مناسبة لمجالاتك حاليا"
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {requests.map((r) => (
            <li key={r.id} className="relative">
              <RequestListCard request={r} />
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        hrefFor={(p) => (p > 1 ? `/freelancer/client-requests?page=${p}` : "/freelancer/client-requests")}
      />
    </div>
  );
}
