// The filters of the /requests page live in the URL (?q=...&skill=3&skill=4&min=50...),
// so a filtered list can be shared, reloaded and paged without any client state.

// the slider range shown in the XD frame ("من 5 ريال الى 1000 ريال")
export const PRICE_MIN = 5;
export const PRICE_MAX = 1000;

export type RawSearchParams = Record<string, string | string[] | undefined>;

export type ParsedRequestFilters = {
  page: number;
  q: string;
  skillIds: number[];
  location: string;
  // slider positions (always inside PRICE_MIN..PRICE_MAX)
  min: number;
  max: number;
  sort: "newest" | "offers";
  near: boolean;
};

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function priceParam(v: string | undefined, fallback: number) {
  const n = Number(v);
  if (!v || !Number.isFinite(n)) return fallback;
  return Math.min(PRICE_MAX, Math.max(PRICE_MIN, Math.round(n)));
}

export function parseRequestFilters(sp: RawSearchParams): ParsedRequestFilters {
  const rawSkills = Array.isArray(sp.skill) ? sp.skill : sp.skill ? [sp.skill] : [];
  let min = priceParam(first(sp.min), PRICE_MIN);
  let max = priceParam(first(sp.max), PRICE_MAX);
  if (min > max) [min, max] = [max, min];

  return {
    page: Math.max(1, Number.parseInt(first(sp.page) ?? "1", 10) || 1),
    q: (first(sp.q) ?? "").trim().slice(0, 100),
    skillIds: rawSkills
      .map(Number)
      .filter((n) => Number.isInteger(n) && n > 0)
      .slice(0, 300),
    location: (first(sp.loc) ?? "").trim().slice(0, 80),
    min,
    max,
    sort: first(sp.sort) === "offers" ? "offers" : "newest",
    near: first(sp.near) === "1",
  };
}

// the same filters back into a query string, used by the pagination links
export function filtersToQuery(f: ParsedRequestFilters, page: number): string {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  f.skillIds.forEach((id) => params.append("skill", String(id)));
  if (f.location) params.set("loc", f.location);
  if (f.min > PRICE_MIN) params.set("min", String(f.min));
  if (f.max < PRICE_MAX) params.set("max", String(f.max));
  if (f.sort === "offers") params.set("sort", "offers");
  if (f.near) params.set("near", "1");
  if (page > 1) params.set("page", String(page));
  return params.toString();
}
