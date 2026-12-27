import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, User } from "lucide-react";
import Breadcrumb from "@/components/pages/breadcrumb";
import EmptyState from "@/components/freelancer/empty-state";
import FreelancersFilters, { type FreelancerFilters } from "@/components/freelancers/freelancers-filters";
import PageSkeleton from "@/components/profile/page-skeleton";
import Pagination from "@/components/requests/pagination";
import { getSkillTree, getViewer, skillNamesFor } from "@/lib/data/public-requests";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "المشتغلين | منصة شغل" };

const PAGE_SIZE = 7;

type Params = Record<string, string | string[] | undefined>;
type Props = { searchParams: Promise<Params> };

// public page: anyone can browse the freelancers (XD frame "Web 1920 – 4")
export default function FreelancersPage({ searchParams }: Props) {
  return (
    <div className="bg-background-light-gray">
      <div className="wrapper py-6">
        <Breadcrumb current="المشتغلين" />
        <Suspense fallback={<PageSkeleton />}>
          <Content searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Content({ searchParams }: Props) {
  const sp = await searchParams;
  const text = (key: string) => (typeof sp[key] === "string" ? sp[key].trim().slice(0, 80) : "");
  const filters: FreelancerFilters = {
    q: text("q"),
    skillIds: [sp.skill ?? []].flat().map(Number).filter((n) => Number.isInteger(n) && n > 0),
    location: text("loc"),
    available: sp.available === "1",
    verified: sp.verified === "1",
    near: sp.near === "1",
    sort: sp.sort === "offers" ? "offers" : "newest",
  };
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const from = (page - 1) * PAGE_SIZE;

  const [tree, viewer, supabase] = await Promise.all([getSkillTree(), getViewer(), createClient()]);
  // characters that have a meaning inside a PostgREST filter are removed
  const clean = (v: string) => v.replace(/[,()%*\\]/g, " ").trim();

  // the view only exposes public columns
  let query = supabase
    .from("freelancers_directory")
    .select("id, full_name, job_title, bio, country, city, avatar_url, is_available, skill_names, completion", { count: "exact" });
  if (clean(filters.q)) query = query.ilike("full_name", `%${clean(filters.q)}%`);
  const skillNames = skillNamesFor(tree, filters.skillIds);
  if (skillNames.length > 0) query = query.overlaps("skill_names", skillNames);
  const loc = clean(filters.location);
  if (loc) query = query.or(`country.ilike.%${loc}%,city.ilike.%${loc}%`);
  if (filters.near && viewer?.city) query = query.ilike("city", `%${clean(viewer.city)}%`);
  if (filters.available) query = query.eq("is_available", true);
  if (filters.verified) query = query.eq("is_verified", true);
  if (filters.sort === "offers") query = query.order("offers_count", { ascending: false });

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .order("id")
    .range(from, from + PAGE_SIZE - 1);

  const hrefFor = (p: number) => {
    const qs = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => [v ?? []].flat().forEach((x) => k !== "page" && qs.append(k, x)));
    qs.set("page", String(p));
    return `/freelancers?${qs}`;
  };

  return (
    <div className="mt-4 grid items-start gap-6 lg:grid-cols-[18rem_1fr]">
      {/* key: "clear all" resets the fields too */}
      <FreelancersFilters key={JSON.stringify(filters)} tree={tree} initial={filters} canUseNear={Boolean(viewer?.city)} />

      <div className="flex min-w-0 flex-col gap-3 rounded-lg bg-background-white p-4">
        {error ? (
          <EmptyState text="تعذر تحميل المشتغلين، حاول مرة أخرى" />
        ) : !data?.length ? (
          <EmptyState text="لا يوجد مشتغلين" />
        ) : (
          <ul className="flex flex-col gap-3">
            {data.map((f) => (
              <li key={f.id} className="relative flex gap-3 rounded-lg border border-gray-100 p-4 hover:shadow-md">
                <div className="relative size-11 shrink-0">
                  {f.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={f.avatar_url} alt="" className="size-full rounded object-cover" />
                  ) : (
                    <span className="flex size-full items-center justify-center rounded bg-gray-200 text-gray-500">
                      <User className="size-6" aria-hidden="true" />
                    </span>
                  )}
                  {f.is_available && <span role="img" aria-label="متاح للعمل" className="absolute -bottom-1 -right-1 size-3 rounded-full border-2 border-white bg-notify-green" />}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-bold text-text-black">
                        {/* the link stretches over the whole card */}
                        <Link href={`/freelancers/${f.id}`} className="after:absolute after:inset-0 hover:text-secondary-teal">
                          {f.full_name}
                        </Link>
                      </h2>
                      <p className="text-xs text-text-gray">{f.job_title}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 text-[11px] font-bold text-secondary-teal" aria-label={`اكتمال الملف ${f.completion}%`}>
                      <span className="flex gap-0.5" aria-hidden="true">
                        {Array.from({ length: 10 }, (_, i) => (
                          <span key={i} className={`h-3 w-1 ${i < Math.round(f.completion / 10) ? "bg-secondary-teal" : "bg-gray-200"}`} />
                        ))}
                      </span>
                      {f.completion}%
                    </div>
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-text-gray">{f.bio}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <p className="text-text-black">{(f.skill_names as string[]).join(" , ")}</p>
                    <span className="ms-auto flex items-center gap-1 font-bold text-text-black">
                      <MapPin className="size-3.5" aria-hidden="true" />
                      {[f.country, f.city].filter(Boolean).join("، ")}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pagination page={page} totalPages={Math.ceil((count ?? 0) / PAGE_SIZE)} hrefFor={hrefFor} />
      </div>
    </div>
  );
}
