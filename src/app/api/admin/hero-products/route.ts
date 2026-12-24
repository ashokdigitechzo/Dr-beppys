import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";
import { getSiteImagesFromDb, updateSiteImagesInDb } from "@/lib/site-images-store";
import { getProductsFromDb } from "@/lib/products-store";
import { invalidateCatalog } from "@/lib/catalog-cache";
import { HERO_PRODUCTS_IMAGE_KEY, MAX_HERO_PRODUCTS, parseHeroProductIds } from "@/lib/hero-products";
import { log } from "@/lib/logger";

export const dynamic = "force-dynamic";

const fail = (status: number, error: string) => NextResponse.json({ success: false, error }, { status });

export async function GET(req: NextRequest) {
  if (!getAdminSession(req)) return fail(401, "Unauthorized");
  try {
    const [siteImages, products] = await Promise.all([
      getSiteImagesFromDb(),
      getProductsFromDb("published"),
    ]);
    const productIds = parseHeroProductIds(siteImages[HERO_PRODUCTS_IMAGE_KEY]);
    return NextResponse.json({
      success: true,
      productIds,
      maxProducts: MAX_HERO_PRODUCTS,
      products: products.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        displayName: p.displayName,
        price: p.price,
        mrp: p.mrp,
        image: p.image,
        category: p.category,
        isFeatured: p.isFeatured,
        inStock: p.inStock,
        stock: p.stock,
      })),
    });
  } catch (err) {
    log.error("api.admin.hero-products.get", err);
    return fail(503, "Could not load hero products.");
  }
}

export async function PUT(req: NextRequest) {
  if (!getAdminSession(req)) return fail(401, "Unauthorized");
  const body = (await req.json().catch(() => null)) as { productIds?: unknown } | null;
  if (!body || !Array.isArray(body.productIds)) {
    return fail(400, "productIds array is required.");
  }

  // Strictly enforce max 4 unique valid published product IDs
  const rawIds = body.productIds
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter(Boolean);
  const uniqueIds = Array.from(new Set(rawIds));

  if (uniqueIds.length > MAX_HERO_PRODUCTS) {
    return fail(400, `You can select at most ${MAX_HERO_PRODUCTS} hero products.`);
  }

  try {
    const published = await getProductsFromDb("published");
    const validSet = new Set(published.map((p) => p.id));
    const filtered = uniqueIds.filter((id) => validSet.has(id));

    await updateSiteImagesInDb({
      [HERO_PRODUCTS_IMAGE_KEY]: JSON.stringify(filtered),
    });
    invalidateCatalog();

    return NextResponse.json({ success: true, productIds: filtered });
  } catch (err) {
    log.error("api.admin.hero-products.put", err);
    return fail(503, "Could not save hero products.");
  }
}
