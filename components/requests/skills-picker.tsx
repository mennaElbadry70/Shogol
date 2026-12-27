"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { normalizeText } from "@/lib/skills";

export type SkillGroup = { name: string; skills: { id: number; name: string }[] };

export const MAX_SKILLS = 5;

type Props = { id: string; groups: SkillGroup[]; selected: number[]; onChange: (ids: number[]) => void };

// type to search, click (or Enter) to add, each picked skill becomes a removable chip
export default function SkillsPicker({ id, groups, selected, onChange }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const all = groups.flatMap((g) => g.skills);
  const q = normalizeText(query);
  // a category name matches too, so typing it lists everything inside it
  const matches = groups
    .map((g) => ({
      name: g.name,
      skills: g.skills.filter(
        (s) => !selected.includes(s.id) && (normalizeText(g.name).includes(q) || normalizeText(s.name).includes(q)),
      ),
    }))
    .filter((g) => g.skills.length > 0);
  const full = selected.length >= MAX_SKILLS;

  function add(skillId: number) {
    onChange([...selected, skillId]);
    setQuery("");
  }

  return (
    <div
      className="relative"
      // close the list only when the focus leaves the whole picker
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-100 p-3 focus-within:border-secondary-teal">
        <input
          id={id}
          value={query}
          disabled={full}
          autoComplete="off"
          placeholder={full ? `الحد الأقصى ${MAX_SKILLS} مهارات` : "ادخل المهارات هنا"}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
            if (e.key !== "Enter") return;
            e.preventDefault(); // Enter must not send the form
            if (q && matches[0]) add(matches[0].skills[0].id);
          }}
          className="min-w-40 flex-1 bg-transparent py-1 text-sm outline-none"
        />
        {selected.map((skillId) => {
          const name = all.find((s) => s.id === skillId)?.name;
          return (
            <span key={skillId} className="flex items-center gap-2 rounded-lg border border-gray-400 px-3 py-1.5 text-sm text-text-gray">
              {name}
              <button type="button" aria-label={`حذف ${name}`} onClick={() => onChange(selected.filter((s) => s !== skillId))} className="cursor-pointer">
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </span>
          );
        })}
      </div>

      {open && !full && (
        <div className="absolute inset-x-0 top-full z-10 mt-1 max-h-64 overflow-y-auto rounded-lg border border-gray-200 bg-white p-2 shadow-lg">
          {matches.length === 0 && <p className="p-2 text-sm text-text-gray">لا توجد نتائج مطابقة</p>}
          {matches.map((g) => (
            <div key={g.name}>
              <p className="px-2 py-1 text-xs font-bold text-supporting-blue">{g.name}</p>
              {g.skills.map((s) => (
                <button key={s.id} type="button" onClick={() => add(s.id)} className="block w-full cursor-pointer rounded px-4 py-1.5 text-start text-sm hover:bg-background-light-gray focus:bg-background-light-gray">
                  {s.name}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
