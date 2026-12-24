import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { MapPin, User } from "lucide-react";
import Breadcrumb from "@/components/pages/breadcrumb";
import EmptyState from "@/components/freelancer/empty-state";
import PageSkeleton from "@/components/profile/page-skeleton";
import Pagination from "@/components/requests/pagination";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "المشتغلين | منصة شغل",
};

const PAGE_SIZE = 12;

type Props = { searchParams: Promise<{ page?: string }> };

// public page: anyone can browse the freelancers
export default function FreelancersPage({ searchParams }: Props) {
  return (
    <div className="wrapper py-8">
      <Breadcrumb current="المشتغلين" />
      <h1 className="mt-6 mb-8 text-3xl font-bold text-supporting-blue">
        المشتغلين
      </h1>
      <Suspense fallback={<PageSkeleton />}>
        <FreelancersList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function FreelancersList({ searchParams }: Props) {
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  const from = (page - 1) * PAGE_SIZE;

  const supabase = await createClient();
  // the view only exposes public columns (no phone or national id)
  const { data, count, error } = await supabase
    .from("freelancers_directory")
    .select(
      "id, full_name, job_title, bio, country, city, avatar_url, is_available, skill_names",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .order("id")
    .range(from, from + PAGE_SIZE - 1);

  if (error) return <EmptyState text="تعذر تحميل المشتغلين، حاول مرة أخرى" />;
  if (!data || data.length === 0) {
    return <EmptyState text="لا يوجد مشتغلين" />;
  }

  return (
    <>
      <ul className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((f) => (
          <li
            key={f.id}
            className="flex flex-col gap-4 rounded-lg bg-background-white p-6 shadow-lg shadow-[#0000001F]"
          >
            <div className="flex items-center gap-3">
              <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-200 text-gray-500">
                {f.avatar_url ? (
                  <Image
                    src={f.avatar_url}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <User className="size-6" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <h2 className="font-bold text-supporting-blue">{f.full_name}</h2>
                <p className="text-sm text-text-gray">{f.job_title}</p>
              </div>
            </div>

            <p className="line-clamp-3 text-sm leading-7 text-text-gray">{f.bio}</p>

            <ul className="flex flex-wrap gap-2">
              {(f.skill_names as string[]).map((skill) => (
                <li
                  key={skill}
                  className="rounded-lg border border-[#D1DBE1] px-3 py-1 text-xs text-text-black"
                >
                  {skill}
                </li>
              ))}
            </ul>

            <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs text-text-gray">
              <span className="flex items-center gap-1">
                <MapPin className="size-4" aria-hidden="true" />
                {[f.city, f.country].filter(Boolean).join("، ")}
              </span>
              <span
                className={f.is_available ? "font-bold text-secondary-teal" : ""}
              >
                {f.is_available ? "متاح للعمل" : "غير متاح"}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <Pagination
        page={page}
        totalPages={Math.ceil((count ?? 0) / PAGE_SIZE)}
        hrefFor={(p) => `/freelancers?page=${p}`}
      />
    </>
  );
}
