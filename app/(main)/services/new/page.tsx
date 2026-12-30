import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import NewAdForm from "@/components/ads/new-ad-form";
import PageSkeleton from "@/components/profile/page-skeleton";
import { getSkillTree, getViewer } from "@/lib/data/public-requests";
import { collectLeaves } from "@/lib/skills";

export const metadata: Metadata = { title: "أضف اعلان | منصة شغل" };

export default function NewAdPage() {
  return (
    <div className="bg-background-light-gray pb-16">
      <div className="bg-secondary-teal pb-32 pt-16 text-white">
        <div className="wrapper">
          <div className="mx-auto max-w-5xl">
            <h1 className="text-3xl font-bold">أضف اعلان ..</h1>
            <p className="mt-3 max-w-xl text-sm leading-7">
              اكتب تفاصيل الخدمة التي تقدمها وارفق صورا من أعمالك ليتعرف عليها العملاء
            </p>
          </div>
        </div>
      </div>
      <div className="wrapper -mt-20">
        <div className="mx-auto max-w-5xl">
          <Suspense fallback={<PageSkeleton />}>
            <Content />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function Content() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login?next=/services/new");
  if (viewer.role !== "freelancer") redirect("/");

  const groups = (await getSkillTree()).map((root) => ({
    name: root.name,
    skills: collectLeaves(root).map((s) => ({ id: s.id, name: s.name })),
  }));

  return <NewAdForm userId={viewer.userId} groups={groups} />;
}
