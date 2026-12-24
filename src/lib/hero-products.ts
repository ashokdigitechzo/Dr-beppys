import type { Product } from "@/types";

export const HERO_PRODUCTS_IMAGE_KEY = "home_hero_product_ids";
export const MAX_HERO_PRODUCTS = 4;

/** Parses stored JSON array of product IDs, deduplicated and capped at 4. */
export function parseHeroProductIds(raw?: string | null): string[] {
  if (!raw || typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of parsed) {
      const id = typeof item === "string" ? item.trim() : "";
      if (!id || seen.has(id)) continue;
      seen.add(id);
      out.push(id);
      if (out.length >= MAX_HERO_PRODUCTS) break;
    }
    return out;
  } catch {
    return [];
  }
}

/**
 * Resolves up to 4 published products for the homepage hero:
 * uses the admin-selected IDs in order, then tops up from featured/published items if fewer than 4 are set.
 */
export function resolveHeroProducts(
  siteImages: Record<string, string>,
  publishedProducts: Product[]
): Product[] {
  const byId = new Map(publishedProducts.map((p) => [p.id, p]));
  const selectedIds = parseHeroProductIds(siteImages[HERO_PRODUCTS_IMAGE_KEY]);

  const result: Product[] = [];
  const used = new Set<string>();

  for (const id of selectedIds) {
    const p = byId.get(id);
    if (p && !used.has(p.id)) {
      result.push(p);
      used.add(p.id);
    }
  }

  if (result.length < MAX_HERO_PRODUCTS) {
    const fallbackPool = [
      ...publishedProducts.filter((p) => p.isFeatured),
      ...publishedProducts.filter((p) => !p.isFeatured),
    ];
    for (const p of fallbackPool) {
      if (used.has(p.id)) continue;
      result.push(p);
      used.add(p.id);
      if (result.length >= MAX_HERO_PRODUCTS) break;
    }
  }

  return result.slice(0, MAX_HERO_PRODUCTS);
}
