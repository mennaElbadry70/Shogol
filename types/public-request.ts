// one row of the requests_feed view (open / in-progress requests + the client's safe public info)
export type PublicRequest = {
  id: number;
  title: string;
  details: string;
  budget: number | null;
  status: "open" | "in_progress";
  createdAt: string; // ISO date
  country: string;
  city: string;
  skillNames: string[];
  clientId: string;
  clientName: string;
  clientAvatarUrl: string | null;
  clientCountry: string;
  offersCount: number;
};

// one row of the request_offers_public view: NO price, NO delivery days (those stay private)
export type PublicOffer = {
  id: number;
  freelancerId: string;
  freelancerName: string;
  freelancerJobTitle: string;
  freelancerAvatarUrl: string | null;
  message: string;
  createdAt: string;
};

// what the request owner sees on each offer (RLS only returns these rows to the owner)
export type OwnerOffer = {
  id: number;
  price: number;
  deliveryDays: number;
  status: "pending" | "in_progress" | "delivered" | "completed" | "rejected" | "withdrawn";
};

export type Viewer = { userId: string; role: "client" | "freelancer"; city: string } | null;
