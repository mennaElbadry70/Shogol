import Link from "next/link";
import type { OfferTab } from "@/types/offer";

const tabs: { key: OfferTab; label: string }[] = [
  { key: "in_progress", label: "قيد التنفيذ" },
  { key: "pending", label: "بانتظار الموافقة" },
  { key: "completed", label: "المكتملة" },
  { key: "rejected", label: "المرفوضة" },
];

// the active tab lives in the URL (?tab=pending), so it works without client JS
export default function OffersTabs({ active }: { active: OfferTab }) {
  return (
    <nav aria-label="حالة العروض" className="flex gap-8 border-b border-gray-200">
      {tabs.map((t) => {
        const isActive = t.key === active;
        return (
          <Link
            key={t.key}
            href={`/freelancer/offers?tab=${t.key}`}
            aria-current={isActive ? "page" : undefined}
            className={`-mb-px border-b-2 px-2 py-3 text-sm ${
              isActive
                ? "border-secondary-teal font-bold text-secondary-teal"
                : "border-transparent text-text-gray"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
