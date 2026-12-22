// Client components tell each other that notifications changed (one was read, all were read)
// through a window event, so the bell in the header can refresh its counter at once.
// (Realtime does the same when a new notification arrives.)
export const NOTIFICATIONS_EVENT = "shogol:notifications-changed";

export function notifyNotificationsChanged() {
  window.dispatchEvent(new Event(NOTIFICATIONS_EVENT));
}
