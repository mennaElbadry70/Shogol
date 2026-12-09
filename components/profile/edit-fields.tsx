"use client";

import { useState, type ReactNode } from "react";
import { Plus, X } from "lucide-react";
import type { Level, LevelItem, SkillOption } from "@/types/freelancer";

export const inputClass =
  "w-full rounded-lg border border-[#E3E8EC] bg-background-light-gray px-4 py-3 text-sm text-text-black placeholder:text-text-gray/60 focus:outline-2 focus:outline-secondary-teal";

export function Field({
  id,
  label,
  required,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm text-text-black">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      {children}
    </div>
  );
}

// clickable 5 squares
export function LevelPicker({ value, onChange }: { value: Level; onChange: (v: Level) => void }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="الكفاءة">
      {([1, 2, 3, 4, 5] as Level[]).map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={n === value}
          aria-label={`${n}`}
          onClick={() => onChange(n)}
          className={`size-5 cursor-pointer ${n <= value ? "bg-secondary-teal" : "bg-gray-300"}`}
        />
      ))}
    </div>
  );
}

// used for both "الشهادات والدورات" and "اللغات"; the hidden input sends the list as JSON
export function LevelListField({
  fieldName,
  idPrefix,
  nameLabel,
  addLabel,
  initial,
}: {
  fieldName: string;
  idPrefix: string;
  nameLabel: string;
  addLabel: string;
  initial: LevelItem[];
}) {
  const [items, setItems] = useState<LevelItem[]>(initial.length ? initial : [{ name: "", level: 1 }]);

  const update = (i: number, patch: Partial<LevelItem>) =>
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));

  return (
    <div className="flex flex-col gap-4">
      <input
        type="hidden"
        name={fieldName}
        value={JSON.stringify(items.filter((it) => it.name.trim()))}
      />
      {items.map((it, i) => (
        <div key={i} className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
          <Field id={`${idPrefix}-${i}`} label={nameLabel}>
            <input
              id={`${idPrefix}-${i}`}
              value={it.name}
              onChange={(e) => update(i, { name: e.target.value })}
              className={inputClass}
            />
          </Field>
          <div className="flex items-center gap-3 pb-3">
            <span className="text-sm text-text-black">الكفاءة</span>
            <LevelPicker value={it.level} onChange={(level) => update(i, { level })} />
            {items.length > 1 && (
              <button
                type="button"
                aria-label="حذف"
                onClick={() => setItems((p) => p.filter((_, idx) => idx !== i))}
                className="cursor-pointer text-text-gray"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => setItems((p) => [...p, { name: "", level: 1 }])}
        className="flex w-fit cursor-pointer items-center gap-2 rounded-lg bg-secondary-teal px-4 py-2 text-sm text-white"
      >
        {addLabel}
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

// pick specialties from the skills table; chips show the chosen ones
export function SkillsPicker({
  options,
  initial,
}: {
  options: SkillOption[];
  initial: { id: number; name: string }[];
}) {
  const [selected, setSelected] = useState(initial);

  const available = options.filter((o) => !selected.some((s) => s.id === o.id));
  const groups = [...new Set(available.map((o) => o.group))];

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name="skillIds" value={JSON.stringify(selected.map((s) => s.id))} />

      <select
        aria-label="اضف مجال"
        value=""
        onChange={(e) => {
          const opt = options.find((o) => o.id === Number(e.target.value));
          if (opt) setSelected((p) => [...p, { id: opt.id, name: opt.name }]);
        }}
        className={inputClass}
      >
        <option value="">اختر مجال لاضافته</option>
        {groups.map((g) => (
          <optgroup key={g || "other"} label={g || "اخرى"}>
            {available
              .filter((o) => o.group === g)
              .map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>

      <ul className="flex flex-wrap gap-2">
        {selected.map((s) => (
          <li
            key={s.id}
            className="flex items-center gap-2 rounded-md border border-text-black px-3 py-1 text-xs text-text-black"
          >
            {s.name}
            <button
              type="button"
              aria-label="حذف"
              onClick={() => setSelected((p) => p.filter((x) => x.id !== s.id))}
              className="cursor-pointer"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
