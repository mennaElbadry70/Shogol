"use client";

import { useState } from "react";
import Link from "next/link";
import { Crosshair, Search } from "lucide-react";
import SkillsTree from "@/components/auth/skills-tree";
import type { SkillNode } from "@/lib/skills";

export type FreelancerFilters = {
  q: string;
  skillIds: number[];
  location: string;
  available: boolean;
  verified: boolean;
  near: boolean;
  sort: "newest" | "offers";
};

type Props = { tree: SkillNode[]; initial: FreelancerFilters; canUseNear: boolean };

const titleClass = "mb-3 text-sm font-bold text-text-black";
const fieldClass = "w-full rounded-lg border border-[#D1DBE1] bg-white px-3 py-2 text-xs focus:outline-2 focus:outline-secondary-teal";

// a plain GET form: the filters travel in the URL and the server does the filtering
export default function FreelancersFilters({ tree, initial, canUseNear }: Props) {
  const [selected, setSelected] = useState(() => new Set(initial.skillIds));

  function toggle(ids: number[], select: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (select ? next.add(id) : next.delete(id)));
      return next;
    });
  }

  const checks = [
    { name: "available", label: "المتاحين للعمل فقط", on: initial.available },
    { name: "verified", label: "حسابات موثقة", on: initial.verified },
    ...(canUseNear ? [{ name: "near", label: "بالقرب مني", on: initial.near }] : []),
  ];

  return (
    <form action="/freelancers" className="flex flex-col gap-5 rounded-lg bg-background-white p-4 text-xs">
      <div>
        <h2 className={titleClass}>البحث باسم المشتغل</h2>
        <div className="relative">
          <input name="q" defaultValue={initial.q} placeholder="ابحث هنا" aria-label="اسم المشتغل" className={`${fieldClass} pe-9`} />
          <Search className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-secondary-teal" aria-hidden="true" />
        </div>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <h2 className={titleClass}>الأشغال والمجالات</h2>
        <div className="max-h-72 overflow-y-auto">
          <SkillsTree nodes={tree} selected={selected} onToggle={toggle} searching={false} />
        </div>
        {[...selected].map((id) => (
          <input key={id} type="hidden" name="skill" value={id} />
        ))}
      </div>

      <div className="border-t border-gray-100 pt-4">
        <h2 className={titleClass}>الموقع</h2>
        <div className="flex gap-0">
          <span className="order-last flex w-9 items-center justify-center rounded-e-lg bg-supporting-blue text-white" aria-hidden="true">
            <Crosshair className="size-4" />
          </span>
          <input name="loc" defaultValue={initial.location} placeholder="الدولة او المدينة" aria-label="الموقع" className={`${fieldClass} rounded-e-none`} />
        </div>
      </div>

      <div className="flex flex-col gap-2.5 border-t border-gray-100 pt-4 text-text-gray">
        <h2 className="text-sm font-bold text-text-black">الأكثر استخداما</h2>
        {[["newest", "الأحدث"], ["offers", "الأكثر ردا على الطلبات"]].map(([value, label]) => (
          <label key={value} className="flex cursor-pointer items-center gap-2">
            <input type="radio" name="sort" value={value} defaultChecked={initial.sort === value} className="size-4 accent-secondary-teal" />
            {label}
          </label>
        ))}
        {checks.map((c) => (
          <label key={c.name} className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" name={c.name} value="1" defaultChecked={c.on} className="size-4 accent-secondary-teal" />
            {c.label}
          </label>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button className="flex-1 cursor-pointer rounded-lg bg-secondary-teal py-2.5 text-sm text-white">تطبيق</button>
        <Link href="/freelancers" className="text-text-gray hover:text-secondary-teal">مسح الكل</Link>
      </div>
    </form>
  );
}
