"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import AuthCard from "@/components/auth/auth-card";
import { inputClass } from "@/components/auth/field";
import SkillsTree from "@/components/auth/skills-tree";
import ButtonSmall from "@/components/button-small";
import { createClient } from "@/lib/supabase/client";
import {
  buildSkillTree,
  collectLeaves,
  filterSkillTree,
  type SkillNode,
  type SkillRow,
} from "@/lib/skills";
import { useRegister, useStepGuard } from "../register-context";

// freelancers only: pick at least one skill from the nested list stored in Supabase
export default function RegisterSkills() {
  const router = useRouter();
  const { data, update } = useRegister();
  useStepGuard(
    data.role === "freelancer" &&
      data.accountKind !== null &&
      data.email !== "",
  );

  const [tree, setTree] = useState<SkillNode[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<number>>(
    () => new Set(data.skillIds),
  );

  // the skills table is readable by everyone, so this works before the user has an account
  useEffect(() => {
    let cancelled = false;
    createClient()
      .from("skills")
      .select("id, parent_id, name_ar, sort_order")
      .order("sort_order")
      .order("id")
      .then(({ data: rows, error }) => {
        if (cancelled) return;
        if (error || !rows) setLoadError(true);
        else setTree(buildSkillTree(rows as SkillRow[]));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // the tree after the search box is applied
  const visibleTree = useMemo(
    () => (tree ? filterSkillTree(tree, query) : null),
    [tree, query],
  );

  // id -> name for the chips
  const leafNames = useMemo(() => {
    const map = new Map<number, string>();
    (tree ?? []).flatMap(collectLeaves).forEach((l) => map.set(l.id, l.name));
    return map;
  }, [tree]);

  function toggle(leafIds: number[], select: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      leafIds.forEach((id) => (select ? next.add(id) : next.delete(id)));
      return next;
    });
  }

  function remove(id: number) {
    toggle([id], false);
  }

  function goNext() {
    update({ skillIds: [...selected] });
    router.push(
      data.accountKind === "company"
        ? "/register/company-info"
        : "/register/individual-info",
    );
  }

  function goBack() {
    update({ skillIds: [...selected] });
    router.push("/register/credentials");
  }

  const chips = [...selected].filter((id) => leafNames.has(id));

  return (
    <AuthCard wide showLogo={false}>
      <h1 className="sub-heading mb-6">أخبرنا عن مهارتك</h1>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="font-bold text-supporting-blue">اختيار المهارة</span>
        <span className="text-text-gray">أو</span>
        <input
          type="search"
          aria-label="ابحث عن مهارة"
          placeholder="ابحث هنا"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={`${inputClass} min-w-0 flex-1 basis-60`}
        />
      </div>

      {/* two columns: the nested list on the right (first in RTL), the chosen skills on the left */}
      <div className="grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <section className="min-w-0 rounded-md bg-background-light-gray p-4">
          <h2 className="mb-2 border-b border-[#D1DBE1] pb-3 font-bold text-supporting-blue">
            اختيار التصنيف
          </h2>
          <div className="max-h-112 overflow-y-auto">
            {loadError && (
              <p className="py-4 text-sm text-red-500">
                تعذر تحميل المهارات، حاول مرة أخرى
              </p>
            )}
            {!loadError && visibleTree === null && (
              <p className="py-4 text-sm text-text-gray">
                جاري تحميل المهارات...
              </p>
            )}
            {visibleTree && (
              <SkillsTree
                nodes={visibleTree}
                selected={selected}
                onToggle={toggle}
                searching={query.trim() !== ""}
              />
            )}
          </div>
        </section>

        <section className="min-w-0">
          <h2 className="border-b border-[#D1DBE1] pb-3 font-bold text-supporting-blue">
            {chips.length} مهارات
          </h2>
          <p className="mt-4 text-sm text-text-gray">
            اختر على الأقل مهارة واحدة لنساعدك على ترشيح الوظائف المناسبة إليك
          </p>

          <ul className="mt-4 flex flex-wrap gap-2">
            {chips.map((id) => (
              <li
                key={id}
                className="flex items-center gap-2 rounded-lg border border-solid border-[#D1DBE1] px-3 py-1 text-xs text-text-black"
              >
                {leafNames.get(id)}
                <button
                  type="button"
                  aria-label={`إزالة ${leafNames.get(id)}`}
                  onClick={() => remove(id)}
                  className="cursor-pointer text-text-gray"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <ButtonSmall type="button" onClick={goBack}>
          رجوع
        </ButtonSmall>
        <ButtonSmall
          type="button"
          onClick={goNext}
          disabled={chips.length === 0}
        >
          التالي
        </ButtonSmall>
      </div>
    </AuthCard>
  );
}
