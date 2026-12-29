import type { OfferStatus } from "@/types/offer";

export type MyRequestTab = "in_progress" | "awaiting_offers" | "completed";

// which requests.status values each tab shows
export const requestTabStatuses: Record<MyRequestTab, string[]> = {
  in_progress: ["in_progress"],
  awaiting_offers: ["open"],
  completed: ["closed"],
};

export type MyRequest = {
  id: number;
  title: string;
  details: string;
  skills: string[];
  country: string;
  city: string;
  createdAt: string;
  offersCount: number;
  // the offer that was accepted (in progress / delivered / completed), if any
  acceptedOffer: {
    id: number;
    price: number;
    deliveryDays: number;
    message: string;
    status: OfferStatus;
    // what the freelancer sent in the delivery form, with temporary download links
    delivery: { details: string; files: { name: string; url: string }[] } | null;
    freelancer: { name: string; jobTitle: string; avatarUrl: string | null } | null;
  } | null;
};
