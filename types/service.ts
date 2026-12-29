export type Service = {
  id: number;
  title: string;
  description: string;
  price: number;
  cover: string | null;
  // cover + the other pictures / files
  files: string[];
  country: string;
  city: string;
  createdAt: string;
  freelancer: {
    id: string;
    name: string;
    jobTitle: string;
    avatarUrl: string | null;
    available: boolean;
    completion: number;
    skills: string[];
  };
};
