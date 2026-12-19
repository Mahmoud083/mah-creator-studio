/**
 * Makes a URL-safe address from a title. Returns the fallback word if nothing usable is left
 * (for example an all-Arabic title).
 */
export function slugify(title: string, fallback = "project") {
  const slug = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
  return slug || fallback;
}
