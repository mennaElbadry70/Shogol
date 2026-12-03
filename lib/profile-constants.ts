export const platforms = [
  { key: "haraj", label: "حراج", placeholder: "haraj.com.sa/username" },
  { key: "mostaql", label: "مستقل", placeholder: "mostaql.com/username" },
  { key: "bahr", label: "بحر", placeholder: "bahr.com/username" },
  { key: "pinterest", label: "بنترست", placeholder: "pinterest.com/username" },
  { key: "freelancer", label: "فري لانسر", placeholder: "freelancer.com/username" },
  { key: "upwork", label: "اب وورك", placeholder: "upwork.com/username" },
  { key: "instagram", label: "انستغرام", placeholder: "instagram.com/username" },
  { key: "twitter", label: "تويتر", placeholder: "twitter.com/username" },
  { key: "facebook", label: "فيسبوك", placeholder: "facebook.com/username" },
  { key: "other", label: "اخري", placeholder: "" },
] as const;

// TODO: load countries / cities / regions from the database later
export const nationalities = ["السعودية", "مصر", "سوريا", "الأردن", "الإمارات", "اليمن", "السودان"];
export const countries = ["السعودية", "مصر", "الإمارات", "الأردن", "الكويت"];
export const cities = ["الرياض", "جدة", "مكة", "الدمام", "القاهرة", "الإسكندرية"];

// make sure a value already saved in the database is still selectable
export function withCurrent(list: string[], current: string): string[] {
  return current && !list.includes(current) ? [current, ...list] : list;
}
