import { Suspense } from "react";
import { redirect } from "next/navigation";
import PageSkeleton from "@/components/profile/page-skeleton";
import NewRequestForm from "@/components/requests/new-request-form";
import type { SkillGroup } from "@/components/requests/skills-picker";
import { createClient } from "@/lib/supabase/server";
import { buildSkillTree, collectLeaves, type SkillRow } from "@/lib/skills";

type Props = { searchParams: Promise<{ title?: string; details?: string }> };

// logged-in users only ("/requests/new" is in protectedRoutes in proxy.ts).
// The small form on the home page sends its title and details here as ?title=&details=
export default function NewRequestPage({ searchParams }: Props) {
  return (
    <div className="bg-background-light-gray pb-16">
      {/* teal banner, the white form card overlaps its bottom edge */}
      <div className="bg-secondary-teal pb-32 pt-16 text-white">
        <div className="wrapper">
          <div className="mx-auto max-w-5xl">
            <h1 className="text-3xl font-bold">طلب عرض سعر ..</h1>
            <p className="mt-3 max-w-xl text-sm leading-7">
              اكتب تفاصيل ما تحتاجه وارفق الملفات التي توضحه، وسيرسل لك المشتغلون عروضهم لتختار الانسب
            </p>
          </div>
        </div>
      </div>
      <div className="wrapper -mt-20">
        <div className="mx-auto max-w-5xl">
          <Suspense fallback={<PageSkeleton />}>
            <Content searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function Content({ searchParams }: Props) {
  const { title, details } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: skillRows }, { data: profile }] = await Promise.all([
    supabase
      .from("skills")
      .select("id, parent_id, name_ar, sort_order")
      .order("sort_order"),
    supabase
      .from("profiles")
      .select("country, city")
      .eq("id", user.id)
      .single(),
  ]);

  // one group per main category, only the end-of-branch skills can be picked
  const groups: SkillGroup[] = buildSkillTree(
    (skillRows ?? []) as SkillRow[],
  ).map((root) => ({
    name: root.name,
    skills: collectLeaves(root).map((s) => ({ id: s.id, name: s.name })),
  }));

  return (
    <NewRequestForm
      userId={user.id}
      groups={groups}
      defaultCountry={(profile?.country as string | null) ?? ""}
      defaultCity={(profile?.city as string | null) ?? ""}
      defaultTitle={(title ?? "").slice(0, 150)}
      defaultDetails={(details ?? "").slice(0, 5000)}
    />
  );
}
