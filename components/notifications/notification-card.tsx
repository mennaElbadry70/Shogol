import NotificationLink from "@/components/notifications/notification-link";
import { safeNextPath } from "@/lib/safe-redirect";
import { timeAgo } from "@/lib/time-ago";
import type { AppNotification } from "@/types/notification";

export default function NotificationCard({ notification: n }: { notification: AppNotification }) {
  // only paths of this site are allowed as a link
  const href = safeNextPath(n.linkHref);

  return (
    <article
      className={`flex flex-col gap-2 rounded-lg border p-4 sm:flex-row sm:items-start sm:justify-between ${
        n.isRead ? "border-gray-200 bg-background-white" : "border-secondary-teal/40 bg-background-light-gray"
      }`}
    >
      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-2 text-sm font-bold text-text-black">
          {!n.isRead && (
            <span className="size-2 shrink-0 rounded-full bg-secondary-teal" role="img" aria-label="غير مقروء" />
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

        <p className="text-[11px] text-text-gray">{timeAgo(n.createdAt)}</p>
      </div>

      {href && n.linkLabel && <NotificationLink id={n.id} href={href} label={n.linkLabel} unread={!n.isRead} />}
    </article>
  );
}
