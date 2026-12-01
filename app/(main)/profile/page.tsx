import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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
    .select("username, full_name, role, account_kind, nationality, country, region, city, district")
    .eq("id", user.id)
    .single();

  if (!profile) return <p>تعذر تحميل الملف الشخصي.</p>;

  // the skills the freelancer picked while registering (profile_skills -> skills)
  const { data: skillRows } = await supabase
    .from("profile_skills")
    .select("skills(name_ar)")
    .eq("user_id", user.id);

  const skillNames = (skillRows ?? [])
    .flatMap((row) => {
      const skill = row.skills as unknown;
      return Array.isArray(skill) ? skill : skill ? [skill] : [];
    })
    .map((skill) => (skill as { name_ar: string }).name_ar);

  const rows: [string, string | null][] = [
    ["اسم المستخدم", profile.username],
    ["الاسم بالكامل", profile.full_name],
    ["البريد الإلكتروني", user.email ?? null],
    ["نوع الحساب", roleLabels[profile.role] ?? profile.role],
    ["الفئة", profile.account_kind ? kindLabels[profile.account_kind] : null],
    ["الجنسية", profile.nationality],
    [
      "الموقع",
      [profile.country, profile.region, profile.city, profile.district].filter(Boolean).join(" - ") || null,
    ],
  ];

  return (
    <div className="max-w-xl rounded-md bg-background-light-gray p-6">
      <h1 className="mb-6 text-2xl font-bold text-supporting-blue">
        {profile.role === "freelancer" ? "ملف المشتغل" : "ملف المستخدم"}
      </h1>
      <dl className="flex flex-col gap-3">
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-[#D1DBE1] pb-2">
              <dt className="text-text-gray">{label}</dt>
              <dd className="font-bold text-text-black">{value}</dd>
            </div>
          ))}
      </dl>

      {skillNames.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 text-text-gray">المهارات</h2>
          <ul className="flex flex-wrap gap-2">
            {skillNames.map((name) => (
              <li
                key={name}
                className="rounded-lg border border-solid border-[#D1DBE1] bg-white px-3 py-1 text-xs text-text-black"
              >
                {name}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
