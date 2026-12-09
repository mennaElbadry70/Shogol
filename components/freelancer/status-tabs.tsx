import Link from "next/link";

type Tab = { key: string; label: string };

// tabs whose active state lives in the URL (?tab=...), so they work without client JS
export default function StatusTabs({
  basePath,
  tabs,
  active,
  label,
}: {
  basePath: string;
  tabs: readonly Tab[];
  active: string;
  label: string;
}) {
  return (
    <nav aria-label={label} className="flex gap-8 border-b border-gray-200">
      {tabs.map((t) => {
        const isActive = t.key === active;
        return (
          <Link
            key={t.key}
            href={`${basePath}?tab=${t.key}`}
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
