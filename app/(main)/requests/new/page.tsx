import { Suspense } from "react";
import { redirect } from "next/navigation";
import Breadcrumb from "@/components/pages/breadcrumb";
import PageSkeleton from "@/components/profile/page-skeleton";
import NewRequestForm, {
  type SkillGroup,
} from "@/components/requests/new-request-form";
import { createClient } from "@/lib/supabase/server";
import { buildSkillTree, collectLeaves, type SkillRow } from "@/lib/skills";

type Props = { searchParams: Promise<{ title?: string; details?: string }> };

// logged-in users only ("/requests/new" is in protectedRoutes in proxy.ts).
// The small form on the home page sends its title and details here as ?title=&details=
export default function NewRequestPage({ searchParams }: Props) {
  return (
    <div className="wrapper flex flex-col gap-4 py-6">
      <Breadcrumb current="اطلب عرض سعر" />
      <h1 className="text-xl font-bold text-supporting-blue">اطلب عرض سعر</h1>
      <Suspense fallback={<PageSkeleton />}>
        <Content searchParams={searchParams} />
      </Suspense>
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

  // one <optgroup> per main category, only the end-of-branch skills can be picked
  const groups: SkillGroup[] = buildSkillTree(
    (skillRows ?? []) as SkillRow[],
  ).map((root) => ({
    name: root.name,
    skills: collectLeaves(root).map((s) => ({ id: s.id, name: s.name })),
  }));

  return (
    <NewRequestForm
      groups={groups}
      defaultCountry={(profile?.country as string | null) ?? ""}
      defaultCity={(profile?.city as string | null) ?? ""}
      defaultTitle={(title ?? "").slice(0, 150)}
      defaultDetails={(details ?? "").slice(0, 5000)}
    />
  );
}
