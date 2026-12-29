import { Suspense } from "react";
import { redirect } from "next/navigation";
import Messages from "@/components/messages/messages";
import Breadcrumb from "@/components/pages/breadcrumb";
import PageSkeleton from "@/components/profile/page-skeleton";
import { createClient } from "@/lib/supabase/server";

type Props = { searchParams: Promise<{ with?: string }> };

export default function MessagesPage({ searchParams }: Props) {
  return (
    <div className="bg-background-light-gray py-6">
      <div className="wrapper mb-4">
        <Breadcrumb current="الرسائل" />
      </div>
      <Suspense fallback={<PageSkeleton />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Content({ searchParams }: Props) {
  const { with: other } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const partnerId = other && /^[0-9a-f-]{36}$/i.test(other) ? other : null;
  return <Messages me={user.id} partnerId={partnerId} />;
}
