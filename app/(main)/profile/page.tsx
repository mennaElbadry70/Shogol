import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { SkillRow } from "@/lib/skills";

// protected page: proxy.ts sends visitors to /login, and this page checks again on the server
export default function ProfilePage() {
  return (
    <div className="wrapper py-12">
      <Suspense fallback={<p className="text-text-gray">جاري التحميل...</p>}>
        <ProfileContent />
      </Suspense>
    </div>
  );
}

const roleLabels: Record<string, string> = {
  freelancer: "مشتغل",
  client: "مستخدم",
};
const kindLabels: Record<string, string> = {
  individual: "فرد",
  company: "شركة",
};

async function ProfileContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // row level security guarantees this only returns the logged-in user's own row
  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "username, full_name, role, account_kind, nationality, country, region, city, district",
    )
    .eq("id", user.id)
    .single();

  if (!profile) return <p>تعذر تحميل الملف الشخصي.</p>;

  // freelancers have the full profile area (profile, edit, offers...)
  if (profile.role === "freelancer") redirect("/freelancer/profile");

  // the skills the freelancer picked, grouped by their category path
  const [{ data: allSkills }, { data: pickedRows }] = await Promise.all([
    supabase.from("skills").select("id, parent_id, name_ar, sort_order"),
    supabase.from("profile_skills").select("skill_id").eq("user_id", user.id),
  ]);

  const skillById = new Map<number, SkillRow>(
    ((allSkills ?? []) as SkillRow[]).map((skill) => [skill.id, skill]),
  );

  const skillGroups = new Map<string, string[]>();
  for (const { skill_id } of (pickedRows ?? []) as { skill_id: number }[]) {
    const skill = skillById.get(skill_id);
    if (!skill) continue;

    // walk up the parents to build "category › sub category"
    const path: string[] = [];
    let parent =
      skill.parent_id === null ? undefined : skillById.get(skill.parent_id);
    for (let i = 0; parent && i < 10; i++) {
      path.unshift(parent.name_ar);
      parent =
        parent.parent_id === null ? undefined : skillById.get(parent.parent_id);
    }
    const key = path.join(" › ") || "مهارات أخرى";
    skillGroups.set(key, [...(skillGroups.get(key) ?? []), skill.name_ar]);
  }

  const rows: [string, string | null][] = [
    ["اسم المستخدم", profile.username],
    ["الاسم بالكامل", profile.full_name],
    ["البريد الإلكتروني", user.email ?? null],
    ["نوع الحساب", roleLabels[profile.role] ?? profile.role],
    ["الفئة", profile.account_kind ? kindLabels[profile.account_kind] : null],
    ["الجنسية", profile.nationality],
    [
      "الموقع",
      [profile.country, profile.region, profile.city, profile.district]
        .filter(Boolean)
        .join(" - ") || null,
    ],
  ];

  return (
    <div className="max-w-xl rounded-md bg-background-light-gray p-6">
      <h1 className="mb-6 text-2xl font-bold text-supporting-blue">
        {profile.role === "freelancer" ? "ملف المشتغل" : "ملف المستخدم"}
      </h1>
      <div className="mb-6 flex flex-wrap gap-3">
        <Link
          href="/requests/new"
          className="rounded-lg bg-secondary-teal px-6 py-2.5 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal"
        >
          اطلب عرض سعر
        </Link>
        <Link
          href="/my-requests"
          className="rounded-lg border border-secondary-teal px-6 py-2.5 text-sm text-secondary-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal"
        >
          طلباتي
        </Link>
      </div>

      <dl className="flex flex-col gap-3">
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-4 border-b border-[#D1DBE1] pb-2"
            >
              <dt className="text-text-gray">{label}</dt>
              <dd className="font-bold text-text-black">{value}</dd>
            </div>
          ))}
      </dl>

      {skillGroups.size > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 text-text-gray">المهارات</h2>
          <div className="flex flex-col gap-4">
            {[...skillGroups].map(([path, names]) => (
              <div key={path}>
                <p className="mb-2 text-sm font-bold text-supporting-blue">
                  {path}
                </p>
                <ul className="flex flex-wrap gap-2">
                  {names.map((name) => (
                    <li
                      key={name}
                      className="rounded-lg border border-solid border-[#D1DBE1] bg-white px-3 py-1 text-xs text-text-black"
                    >
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
