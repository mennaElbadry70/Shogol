import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { AppNotification } from "@/types/notification";

export default function NotificationCard({ notification: n }: { notification: AppNotification }) {
  // only internal links are allowed
  const href = n.linkHref && n.linkHref.startsWith("/") ? n.linkHref : null;

  return (
    <article
      className={`flex flex-col gap-2 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-start sm:justify-between ${
        n.isRead ? "bg-background-white" : "bg-background-light-gray"
      }`}
    >
      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-2 text-sm font-bold text-text-black">
          {!n.isRead && (
            <span className="size-2 shrink-0 rounded-full bg-secondary-teal" aria-label="غير مقروء" />
          )}
          {n.message}
        </p>

        {n.price !== null && (
          <p className="flex flex-wrap items-center gap-x-6 text-xs font-bold text-text-black">
            <span>
              <span className="font-normal text-text-gray">قيمة العرض</span> {n.price} ريال
            </span>
            {n.deliveryDays !== null && (
              <span>
                <span className="font-normal text-text-gray">مدة التنفيذ</span> {n.deliveryDays} ايام
              </span>
            )}
          </p>
        )}
      </div>

      {href && n.linkLabel && (
        <Link href={href} className="flex shrink-0 items-center gap-1 text-xs text-secondary-teal">
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          {n.linkLabel}
        </Link>
      )}
    </article>
  );
}
