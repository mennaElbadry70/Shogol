// same values as the offers.status column in Supabase
export type OfferStatus =
  | "pending"
  | "in_progress"
  | "delivered"
  | "completed"
  | "rejected"
  | "withdrawn";

export type OfferTab = "in_progress" | "pending" | "completed" | "rejected";

// which statuses each tab shows (delivered = still "in progress" until the client confirms)
export const tabStatuses: Record<OfferTab, OfferStatus[]> = {
  in_progress: ["in_progress", "delivered"],
  pending: ["pending"],
  completed: ["completed"],
  rejected: ["rejected"],
};

export type OfferWithRequest = {
  id: number;
  price: number;
  deliveryDays: number;
  message: string;
  status: OfferStatus;
  request: {
    id: number;
    title: string;
    details: string;
    skills: string[];
    country: string;
    city: string;
    createdAt: string; // ISO date
  };
};
