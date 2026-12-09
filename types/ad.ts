// same values as the ads.status column in Supabase
export type AdStatus = "active" | "paused" | "in_progress" | "completed";
export type AdTab = "ads" | "in_progress" | "completed";

export const adTabStatuses: Record<AdTab, AdStatus[]> = {
  ads: ["active", "paused"],
  in_progress: ["in_progress"],
  completed: ["completed"],
};

export type Ad = {
  id: number;
  title: string;
  description: string;
  price: number;
  imageUrl: string | null;
  country: string;
  city: string;
  status: AdStatus;
  createdAt: string;
};
