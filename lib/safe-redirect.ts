// The login page can send the user back to where he came from (?next=/requests/5).
// Only paths of this site are allowed: never "https://other.site" or "//other.site".
export function safeNextPath(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return null;
  return raw;
}
