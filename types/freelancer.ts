export type Level = 1 | 2 | 3 | 4 | 5;

export type LevelItem = { name: string; level: Level };

export type Freelancer = {
  id: string;
  fullNameAr: string;
  fullNameEn: string;
  jobTitle: string;
  email: string;
  phone: string;
  gender: "male" | "female" | null;
  nationality: string;
  accountType: "individual" | "company";
  nationalId: string;
  country: string;
  city: string;
  region: string;
  district: string;
  bio: string;
  available: boolean;
  completion: number; // 0-100, calculated in lib/data/freelancer.ts
  avatarUrl: string | null;
  specialties: { id: number; name: string }[];
  certificates: LevelItem[];
  languages: LevelItem[];
  gallery: { id: number; name: string; path: string }[];
  badges: { label: string; icon: string }[];
  verifications: { label: string; verified: boolean }[];
  links: Record<string, string>; // platform -> url
};

// a selectable specialty (a leaf of the skills tree)
export type SkillOption = { id: number; name: string; group: string };
