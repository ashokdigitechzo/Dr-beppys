import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";
import { getSiteImagesFromDb, updateSiteImagesInDb } from "@/lib/site-images-store";
import { invalidateCatalog } from "@/lib/catalog-cache";
import {
  AD_BANNERS_IMAGE_KEY,
  expireEndedAdBanners,
  parseAdBanners,
  sanitizeAdBanners,
} from "@/lib/ad-banners";
import { log } from "@/lib/logger";

export const dynamic = "force-dynamic";

const fail = (status: number, error: string) => NextResponse.json({ success: false, error }, { status });

export async function GET(req: NextRequest) {
  if (!getAdminSession(req)) return fail(401, "Unauthorized");
  try {
    const siteImages = await getSiteImagesFromDb();
    const raw = siteImages[AD_BANNERS_IMAGE_KEY];
    const parsed = parseAdBanners(raw);
    const { banners, changed } = expireEndedAdBanners(parsed);

    if (changed) {
      await updateSiteImagesInDb({
        [AD_BANNERS_IMAGE_KEY]: JSON.stringify(banners),
      });
      invalidateCatalog();
    }

    return NextResponse.json({ success: true, banners });
  } catch (err) {
    log.error("api.admin.ad-banners.get", err);
    return fail(503, "Could not load ad banners.");
  }
}

export async function PUT(req: NextRequest) {
  if (!getAdminSession(req)) return fail(401, "Unauthorized");
  const body = (await req.json().catch(() => null)) as { banners?: unknown } | null;
  if (!body || !Array.isArray(body.banners)) {
    return fail(400, "banners array is required.");
  }

  try {
    const sanitized = sanitizeAdBanners(body.banners);
    const { banners } = expireEndedAdBanners(sanitized);

    await updateSiteImagesInDb({
      [AD_BANNERS_IMAGE_KEY]: JSON.stringify(banners),
    });
    invalidateCatalog();

    return NextResponse.json({ success: true, banners });
  } catch (err) {
    log.error("api.admin.ad-banners.put", err);
    return fail(503, "Could not save ad banners.");
  }
}
