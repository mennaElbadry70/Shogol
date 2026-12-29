"use client";

import { useState } from "react";
import Link from "next/link";
import SkillsTree from "@/components/auth/skills-tree";
import type { SkillNode } from "@/lib/skills";

export type ServiceFilterValues = {
  q: string;
  skillIds: number[];
  location: string;
  min: string;
  max: string;
  available: boolean;
  favorites: boolean;
};

const title = "text-sm font-bold text-text-black";
const field = "w-full rounded-lg border border-[#D1DBE1] bg-white px-3 py-2 text-xs focus:outline-2 focus:outline-secondary-teal";

export default function ServicesFilters({ tree, initial, loggedIn }: { tree: SkillNode[]; initial: ServiceFilterValues; loggedIn: boolean }) {
  const [selected, setSelected] = useState(() => new Set(initial.skillIds));

  function toggle(ids: number[], select: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (select ? next.add(id) : next.delete(id)));
      return next;
    });
  }

  return (
    <form action="/services" className="flex flex-col gap-4 rounded-lg bg-background-white p-4 text-xs">
      <label className="flex flex-col gap-2">
        <span className={title}>البحث باسم المشتغل</span>
        <input name="q" defaultValue={initial.q} placeholder="ابحث هنا" className={field} />
      </label>

      <div className="flex flex-col gap-2">
        <h2 className={title}>الأشغال والمجالات</h2>
        <div className="max-h-72 overflow-y-auto">
          <SkillsTree nodes={tree} selected={selected} onToggle={toggle} searching={false} />
        </div>
        {[...selected].map((id) => <input key={id} type="hidden" name="skill" value={id} />)}
      </div>

      <label className="flex flex-col gap-2">
        <span className={title}>الموقع</span>
        <input name="loc" defaultValue={initial.location} placeholder="الدولة او المدينة" className={field} />
      </label>

      <fieldset>
        <legend className={`${title} mb-2`}>تحديد السعر (ريال)</legend>
        <div className="flex gap-2">
          <input type="number" min="0" name="min" defaultValue={initial.min} placeholder="من" aria-label="أقل سعر" className={field} />
          <input type="number" min="0" name="max" defaultValue={initial.max} placeholder="الى" aria-label="أعلى سعر" className={field} />
        </div>
      </fieldset>

      <label className="flex items-center gap-2 text-text-gray">
        <input type="checkbox" name="available" value="1" defaultChecked={initial.available} className="size-4 accent-secondary-teal" />
        المتاحين للعمل فقط
      </label>
      {loggedIn && (
        <label className="flex items-center gap-2 text-text-gray">
          <input type="checkbox" name="favorites" value="1" defaultChecked={initial.favorites} className="size-4 accent-secondary-teal" />
          المفضلة فقط
        </label>
      )}

      <div className="flex items-center gap-3">
        <button className="flex-1 cursor-pointer rounded-lg bg-secondary-teal py-2.5 text-sm text-white">تطبيق</button>
        <Link href="/services" className="text-text-gray hover:text-secondary-teal">مسح الكل</Link>
      </div>
    </form>
  );
}
