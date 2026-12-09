export type AppNotification = {
  id: number;
  message: string;
  price: number | null;
  deliveryDays: number | null;
  linkLabel: string | null;
  linkHref: string | null;
  isRead: boolean;
  createdAt: string;
};
