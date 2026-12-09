import Link from "next/link";
import { ChevronLeft } from "lucide-react";

// "الرئيسية < current page", small and gray like the XD frames
export default function Breadcrumb({ current }: { current: string }) {
  return (
    <nav aria-label="مسار التنقل">
      <ol className="flex items-center gap-2 text-xs text-text-gray">
        <li>
          <Link href="/" className="hover:text-secondary-teal">
            الرئيسية
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronLeft className="size-3" />
        </li>
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}
