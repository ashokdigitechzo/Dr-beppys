export const AD_BANNERS_IMAGE_KEY = "home_ad_banners_v1";

export const AD_BANNER_PLACEMENTS = [
  { value: "below_hero", label: "Below Hero Section" },
  { value: "below_featured", label: "Below Featured Essentials" },
  { value: "below_categories", label: "Below Featured Categories" },
  { value: "below_neem_comb", label: "Below Neem Wood Comb" },
  { value: "below_thailam", label: "Below 8 Herbs Thailam" },
  { value: "below_brand_promise", label: "Below Brand Promise" },
  { value: "below_lifestyle", label: "Below Lifestyle Banner" },
  { value: "below_reviews", label: "Below Customer Reviews" },
] as const;

export type AdBannerPlacement = (typeof AD_BANNER_PLACEMENTS)[number]["value"];

const VALID_PLACEMENTS = new Set<string>(AD_BANNER_PLACEMENTS.map((p) => p.value));

export interface AdBannerItem {
  id: string;
  title: string;
  image: string;
  mobileImage?: string;
  href?: string;
  placement: AdBannerPlacement;
  enabled: boolean;
  startAt?: string;
  endAt?: string;
  focusX?: number;
  focusY?: number;
  fitMode?: "cover" | "contain";
  gifDurationMs?: number;
}

export function isVideoMedia(url?: string): boolean {
  if (!url) return false;
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url) || url.startsWith("data:video/");
}

export function isGifMedia(url?: string): boolean {
  if (!url) return false;
  return /\.gif(\?.*)?$/i.test(url) || url.startsWith("data:image/gif");
}

export const DEFAULT_SAMPLE_AD_BANNERS: AdBannerItem[] = [
  {
    id: "sample-neem-comb-ad",
    title: "Neem Combs Promotional Banner",
    image: "/images/drbeepys/sample-ad-banner.jpg",
    href: "/category/daily-essentials",
    placement: "below_hero",
    enabled: true,
    startAt: "",
    endAt: "",
  },
];

function cleanDateInput(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const v = raw.trim();
  if (!v) return "";
  const ms = Date.parse(v);
  return Number.isFinite(ms) ? v : "";
}

export function sanitizeAdBanners(input: unknown): AdBannerItem[] {
  if (!Array.isArray(input)) return [];
  const out: AdBannerItem[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < input.length; i++) {
    const raw = input[i] as Record<string, unknown> | null;
    if (!raw || typeof raw !== "object") continue;

    const image = typeof raw.image === "string" ? raw.image.trim() : "";
    if (!image) continue;

    const idBase = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : `ad-${i + 1}`;
    if (seen.has(idBase)) continue;
    seen.add(idBase);

    const placementRaw = typeof raw.placement === "string" ? raw.placement.trim() : "";
    const placement: AdBannerPlacement = VALID_PLACEMENTS.has(placementRaw)
      ? (placementRaw as AdBannerPlacement)
      : "below_hero";

    const mobileImage = typeof raw.mobileImage === "string" ? raw.mobileImage.trim() : "";
    const href = typeof raw.href === "string" ? raw.href.trim() : "";
    const title =
      typeof raw.title === "string" && raw.title.trim()
        ? raw.title.trim()
        : `Ad Banner ${out.length + 1}`;

    const focusXRaw = Number(raw.focusX);
    const focusYRaw = Number(raw.focusY);
    const focusX = Number.isFinite(focusXRaw) ? Math.max(0, Math.min(100, Math.round(focusXRaw))) : 50;
    const focusY = Number.isFinite(focusYRaw) ? Math.max(0, Math.min(100, Math.round(focusYRaw))) : 50;
    const fitMode: "cover" | "contain" = raw.fitMode === "contain" ? "contain" : "cover";
    const gifRaw = Number(raw.gifDurationMs);
    const gifDurationMs =
      Number.isFinite(gifRaw) && gifRaw >= 300 && gifRaw <= 60000
        ? Math.round(gifRaw)
        : undefined;

    out.push({
      id: idBase,
      title,
      image,
      mobileImage: mobileImage || undefined,
      href: href || undefined,
      placement,
      enabled: Boolean(raw.enabled),
      startAt: cleanDateInput(raw.startAt),
      endAt: cleanDateInput(raw.endAt),
      focusX,
      focusY,
      fitMode,
      gifDurationMs,
    });
  }

  return out;
}

export function parseAdBanners(raw?: string | null): AdBannerItem[] {
  if (raw === undefined || raw === null) {
    return DEFAULT_SAMPLE_AD_BANNERS;
  }
  const trimmed = raw.trim();
  if (!trimmed) return [];
  try {
    return sanitizeAdBanners(JSON.parse(trimmed));
  } catch {
    return [];
  }
}

/**
 * Automatically switches off (`enabled = false`) any banner whose `endAt` timestamp has passed.
 */
export function expireEndedAdBanners(
  banners: AdBannerItem[],
  nowMs: number = Date.now()
): { banners: AdBannerItem[]; changed: boolean } {
  let changed = false;
  const next = banners.map((b) => {
    if (!b.enabled || !b.endAt) return b;
    const endMs = Date.parse(b.endAt);
    if (Number.isFinite(endMs) && nowMs > endMs) {
      changed = true;
      return { ...b, enabled: false };
    }
    return b;
  });
  return { banners: next, changed };
}

export function isAdBannerVisibleNow(banner: AdBannerItem, nowMs: number = Date.now()): boolean {
  if (!banner.enabled || !banner.image) return false;
  if (banner.startAt) {
    const startMs = Date.parse(banner.startAt);
    if (Number.isFinite(startMs) && nowMs < startMs) return false;
  }
  if (banner.endAt) {
    const endMs = Date.parse(banner.endAt);
    if (Number.isFinite(endMs) && nowMs > endMs) return false;
  }
  return true;
}

export function groupActiveAdBannersByPlacement(
  banners: AdBannerItem[],
  nowMs: number = Date.now()
): Record<AdBannerPlacement, AdBannerItem[]> {
  const grouped: Record<AdBannerPlacement, AdBannerItem[]> = {
    below_hero: [],
    below_featured: [],
    below_categories: [],
    below_neem_comb: [],
    below_thailam: [],
    below_brand_promise: [],
    below_lifestyle: [],
    below_reviews: [],
  };

  for (const b of banners) {
    if (isAdBannerVisibleNow(b, nowMs)) {
      grouped[b.placement].push(b);
    }
  }

  return grouped;
}
