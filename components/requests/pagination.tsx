import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  page: number;
  totalPages: number;
  // the url of page number p (the caller knows which filters to keep)
  hrefFor: (p: number) => string;
};

// numbered page links, shared by every list of requests
export default function Pagination({ page, totalPages, hrefFor }: Props) {
  if (totalPages <= 1) return null;

  const arrow = "flex size-8 items-center justify-center rounded border border-gray-200 text-text-gray hover:border-secondary-teal";

  return (
    <nav aria-label="الصفحات" className="flex items-center justify-center gap-2 py-4">
      {/* RTL: "previous" is on the right and points right */}
      {page > 1 && (
        <Link href={hrefFor(page - 1)} aria-label="الصفحة السابقة" className={arrow}>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      )}
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={hrefFor(p)}
          aria-current={p === page ? "page" : undefined}
          className={`flex size-8 items-center justify-center rounded border text-xs ${
            p === page
              ? "border-secondary-teal text-secondary-teal"
              : "border-gray-200 text-text-gray hover:border-secondary-teal"
          }`}
        >
          {p}
        </Link>
      ))}
      {page < totalPages && (
        <Link href={hrefFor(page + 1)} aria-label="الصفحة التالية" className={arrow}>
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
