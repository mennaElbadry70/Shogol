"use client";

import { useState } from "react";
import Link from "next/link";
import { Crosshair, Search, SlidersHorizontal } from "lucide-react";
import SkillsTree from "@/components/auth/skills-tree";
import { PRICE_MAX, PRICE_MIN, type ParsedRequestFilters } from "@/lib/request-filters";
import type { SkillNode } from "@/lib/skills";

type Props = {
  tree: SkillNode[];
  initial: ParsedRequestFilters;
  // "بالقرب مني" needs a logged-in user with a city on his profile
  canUseNear: boolean;
};

const titleClass = "mb-3 text-sm font-bold text-text-black";
const inputClass =
  "w-full rounded-lg border border-[#D1DBE1] bg-white px-3 py-2 text-xs text-text-black placeholder:text-[#9aa7b0] focus:outline-2 focus:outline-secondary-teal";

// the sidebar of the XD frame "Web 1920 – 3". It is a plain GET form: submitting it reloads
// /requests with the filters in the URL, and the server does the filtering.
export default function RequestsFilters({ tree, initial, canUseNear }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(() => new Set(initial.skillIds));
  const [low, setLow] = useState(initial.min);
  const [high, setHigh] = useState(initial.max);

  // SkillsTree gives the end-of-branch ids under the clicked row, and select / unselect
  function toggle(leafIds: number[], select: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      leafIds.forEach((id) => (select ? next.add(id) : next.delete(id)));
      return next;
    });
  }

  const pct = (v: number) => ((v - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;

  return (
    <div className="flex flex-col gap-3">
      {/* phones: the sidebar is collapsed behind a button, from lg it is always open */}
      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-controls="requests-filters"
        onClick={() => setMobileOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-secondary-teal bg-white py-2.5 text-sm text-secondary-teal lg:hidden"
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        {mobileOpen ? "إخفاء التصفية" : "تصفية الطلبات"}
      </button>

      <form
        id="requests-filters"
        action="/requests"
        className={`${mobileOpen ? "flex" : "hidden lg:flex"} flex-col divide-y divide-gray-100 rounded-lg bg-background-white p-4 text-xs [&>*]:py-4 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0`}
      >
        {/* search */}
        <div>
          <h2 className={titleClass}>البحث</h2>
          <div className="relative">
            <Search
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-secondary-teal"
              aria-hidden="true"
            />
            <input
              name="q"
              defaultValue={initial.q}
              placeholder="ابحث هنا"
              aria-label="ابحث في الطلبات"
              className={`${inputClass} ps-9`}
            />
          </div>
        </div>

        {/* categories: the selected end-of-branch skills travel as repeated ?skill= values */}
        <div>
          <h2 className={titleClass}>الأشغال والمجالات</h2>
          <div className="max-h-72 overflow-y-auto">
            {tree.length === 0 ? (
              <p className="text-text-gray">تعذر تحميل المجالات</p>
            ) : (
              <SkillsTree nodes={tree} selected={selected} onToggle={toggle} searching={false} />
            )}
          </div>
          {[...selected].map((id) => (
            <input key={id} type="hidden" name="skill" value={id} />
          ))}
        </div>

        {/* location */}
        <div>
          <h2 className={titleClass}>الموقع</h2>
          <div className="flex overflow-hidden rounded-lg border border-[#D1DBE1] bg-white focus-within:border-secondary-teal">
            <span className="flex w-9 items-center justify-center bg-supporting-blue text-white" aria-hidden="true">
              <Crosshair className="size-4" />
            </span>
            <input
              name="loc"
              defaultValue={initial.location}
              placeholder="الدولة او المدينة"
              aria-label="الموقع"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs placeholder:text-[#9aa7b0] focus:outline-none"
            />
          </div>
        </div>

        {/* price: two thumbs on one slider. A thumb left at the end of the track means "no limit". */}
        <div>
          <h2 className={titleClass}>تحديد السعر</h2>
          <div className="dual-range">
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded bg-gray-200" />
            <div
              className="absolute top-1/2 h-1 -translate-y-1/2 rounded bg-secondary-teal"
              style={{ insetInlineStart: `${pct(low)}%`, width: `${pct(high) - pct(low)}%` }}
            />
            <input
              type="range"
              name="min"
              aria-label="اقل سعر"
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={5}
              value={low}
              onChange={(e) => setLow(Math.min(Number(e.target.value), high))}
              style={{ zIndex: low > PRICE_MAX - 100 ? 5 : 3 }}
            />
            <input
              type="range"
              name="max"
              aria-label="اعلى سعر"
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={5}
              value={high}
              onChange={(e) => setHigh(Math.max(Number(e.target.value), low))}
              style={{ zIndex: 4 }}
            />
          </div>
          <p className="mt-3 text-text-gray">
            من {low} ريال الى {high}
            {high === PRICE_MAX ? "+" : ""} ريال
          </p>
        </div>

        {/* sort / quick filters ("الأكثر استخدام") */}
        <div>
          <h2 className={titleClass}>الأكثر استخداما</h2>
          <ul className="flex flex-col gap-2.5 text-text-gray">
            <li>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="sort"
                  value="newest"
                  defaultChecked={initial.sort === "newest"}
                  className="size-4 accent-secondary-teal"
                />
                الأحدث
              </label>
            </li>
            <li>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="sort"
                  value="offers"
                  defaultChecked={initial.sort === "offers"}
                  className="size-4 accent-secondary-teal"
                />
                الأكثر ردا على الطلبات
              </label>
            </li>
            {canUseNear && (
              <li>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    name="near"
                    value="1"
                    defaultChecked={initial.near}
                    className="size-4 accent-secondary-teal"
                  />
                  بالقرب مني
                </label>
              </li>
            )}
          </ul>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex-1 cursor-pointer rounded-lg bg-secondary-teal py-2.5 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal">
            تطبيق
          </button>
          <Link href="/requests" className="text-sm text-text-gray hover:text-secondary-teal">
            مسح الكل
          </Link>
        </div>
      </form>
    </div>
  );
}
