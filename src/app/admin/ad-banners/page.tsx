"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  AD_BANNER_PLACEMENTS,
  type AdBannerItem,
  type AdBannerPlacement,
} from "@/lib/ad-banners";
import {
  ArrowDown,
  ArrowUp,
  CalendarClock,
  Check,
  Loader2,
  Megaphone,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";

function getStatusBadge(banner: AdBannerItem, nowMs: number) {
  if (!banner.enabled) {
    if (banner.endAt && Number.isFinite(Date.parse(banner.endAt)) && nowMs > Date.parse(banner.endAt)) {
      return {
        label: "Auto-Off (Ended)",
        cls: "bg-amber-50 text-amber-800 border-amber-200",
      };
    }
    return { label: "Switched Off", cls: "bg-stone-100 text-stone-600 border-stone-200" };
  }
  if (banner.startAt && Number.isFinite(Date.parse(banner.startAt)) && nowMs < Date.parse(banner.startAt)) {
    return { label: "Scheduled", cls: "bg-blue-50 text-blue-700 border-blue-200" };
  }
  if (banner.endAt && Number.isFinite(Date.parse(banner.endAt)) && nowMs > Date.parse(banner.endAt)) {
    return { label: "Auto-Off (Ended)", cls: "bg-amber-50 text-amber-800 border-amber-200" };
  }
  return { label: "Active Now", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" };
}

export default function AdminAdBannersPage() {
  const [banners, setBanners] = useState<AdBannerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");

  const showToast = (type: "ok" | "err", msg: string) => {
    setToast({ type, msg });
    window.setTimeout(() => setToast(null), 4000);
  };

  const loadBanners = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/ad-banners", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to load ad banners.");
      }
      setBanners(Array.isArray(data.banners) ? data.banners : []);
      setNowMs(Date.now());
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Could not load ad banners.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBanners();
  }, [loadBanners]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const persistBanners = async (nextBanners: AdBannerItem[], successMsg = "Ad banners saved.") => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/ad-banners", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ banners: nextBanners }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Save failed.");
      }
      setBanners(Array.isArray(data.banners) ? data.banners : nextBanners);
      setNowMs(Date.now());
      showToast("ok", successMsg);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Failed to save ad banners.");
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (bannerId: string, field: "image" | "mobileImage", file: File) => {
    const key = `${bannerId}-${field}`;
    setUploadingKey(key);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok || !data.success || !data.url) {
        throw new Error(data.error || "Upload failed.");
      }
      setBanners((prev) =>
        prev.map((b) => (b.id === bannerId ? { ...b, [field]: data.url } : b))
      );
      showToast("ok", "Image uploaded. Click Save Changes to publish.");
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingKey(null);
    }
  };

  const addBanner = () => {
    const id = `ad-${Date.now()}`;
    const newItem: AdBannerItem = {
      id,
      title: `Ad Banner ${banners.length + 1}`,
      image: "/images/drbeepys/sample-ad-banner.jpg",
      href: "/shop",
      placement: "below_hero",
      enabled: true,
      startAt: "",
      endAt: "",
    };
    setBanners((prev) => [...prev, newItem]);
  };

  const updateField = <K extends keyof AdBannerItem>(
    id: string,
    key: K,
    value: AdBannerItem[K]
  ) => {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, [key]: value } : b)));
  };

  const moveBanner = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= banners.length) return;
    const copy = [...banners];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setBanners(copy);
  };

  const deleteBanner = (id: string) => {
    setBanners((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <AdminShell title="Ad Banner Manager">
      <div className="space-y-6 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9A742B] mb-1">
              <Megaphone className="w-4 h-4" />
              <span>Promotional Placements</span>
            </div>
            <h1 className="text-2xl font-bold text-[#1E1916]">Ad Banner Manager</h1>
            <p className="text-sm text-[#66584E] mt-1">
              Exact display size: <strong>Desktop 1440 × 290 px</strong> (recommended upload:{" "}
              <strong>1600 × 290 px</strong>) · <strong>Mobile 390 × 115 px</strong> (recommended
              upload: <strong>780 × 230 px</strong>). Multiple active banners slide right-to-left
              every <strong>3 seconds</strong>. Expired schedules auto-switch OFF automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={addBanner}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#C59B27] bg-white hover:bg-[#FBF7EA] text-[#1E1916] text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Ad Banner</span>
            </button>
            <button
              type="button"
              disabled={saving || loading}
              onClick={() => persistBanners(banners)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B81D24] hover:bg-[#96141A] text-white text-sm font-semibold shadow-sm disabled:opacity-60 cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>

        {toast && (
          <div
            role="status"
            className={`rounded-xl px-4 py-3 text-sm font-medium border flex items-center gap-2 ${
              toast.type === "ok"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-red-50 text-red-800 border-red-200"
            }`}
          >
            {toast.type === "ok" && <Check className="w-4 h-4 shrink-0" />}
            <span>{toast.msg}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl border border-[#E8E1D3] p-10 text-center text-sm text-[#66584E]">
            Loading ad banners...
          </div>
        ) : banners.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E8E1D3] p-10 text-center space-y-3">
            <p className="text-base font-semibold text-[#1E1916]">No ad banners configured</p>
            <p className="text-sm text-[#66584E]">
              Click &ldquo;Add Ad Banner&rdquo; to create a scheduled promotional banner for any
              homepage section.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {banners.map((banner, idx) => {
              const status = getStatusBadge(banner, nowMs);
              return (
                <div
                  key={banner.id}
                  className="bg-white rounded-2xl border border-[#E8E1D3] shadow-subtle p-4 sm:p-5 space-y-4"
                >
                  {/* Top Bar: Title, Status, Switch, Order, Delete */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F2ECE0]">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-bold text-[#66584E] bg-[#FAF8F4] border border-[#E8E1D3] px-2.5 py-1 rounded-lg">
                        #{idx + 1}
                      </span>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${status.cls}`}>
                        {status.label}
                      </span>
                      <span className="text-xs font-medium text-[#7A5F14] bg-[#FBF7EA] border border-[#C59B27]/30 px-2.5 py-1 rounded-full">
                        {AD_BANNER_PLACEMENTS.find((p) => p.value === banner.placement)?.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Switch On/Off */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={banner.enabled}
                        onClick={() => updateField(banner.id, "enabled", !banner.enabled)}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                          banner.enabled
                            ? "bg-emerald-600 text-white border-emerald-700"
                            : "bg-stone-200 text-stone-700 border-stone-300"
                        }`}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            banner.enabled ? "bg-white" : "bg-stone-500"
                          }`}
                        />
                        <span>{banner.enabled ? "ON" : "OFF"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => moveBanner(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move banner up"
                        className="p-2 rounded-lg border border-[#E8E1D3] text-[#66584E] hover:bg-[#FAF8F4] disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBanner(idx, 1)}
                        disabled={idx === banners.length - 1}
                        aria-label="Move banner down"
                        className="p-2 rounded-lg border border-[#E8E1D3] text-[#66584E] hover:bg-[#FAF8F4] disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBanner(banner.id)}
                        aria-label="Delete banner"
                        className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Preview Mode Switcher + Exact Live Preview */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1E1916]">
                        Live Storefront Preview (
                        {previewMode === "desktop" ? "Desktop 1440 × 290 px" : "Mobile 390 × 115 px"})
                      </span>
                      <div className="inline-flex rounded-lg border border-[#E8E1D3] bg-[#FAF8F4] p-0.5">
                        <button
                          type="button"
                          onClick={() => setPreviewMode("desktop")}
                          className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                            previewMode === "desktop"
                              ? "bg-[#1E1916] text-white"
                              : "text-[#66584E] hover:text-[#1E1916]"
                          }`}
                        >
                          Desktop (1440×290)
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewMode("mobile")}
                          className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                            previewMode === "mobile"
                              ? "bg-[#1E1916] text-white"
                              : "text-[#66584E] hover:text-[#1E1916]"
                          }`}
                        >
                          Mobile (390×115)
                        </button>
                      </div>
                    </div>

                    <div className="w-full flex justify-center bg-[#FAF8F4] border border-[#E8E1D3] rounded-xl p-2">
                      <div
                        className={`relative overflow-hidden bg-[#FAF6EE] border border-[#E8E1D3] ${
                          previewMode === "desktop"
                            ? "w-full max-w-[1440px] aspect-[1440/290]"
                            : "w-[390px] max-w-full h-[115px]"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            previewMode === "mobile" && banner.mobileImage
                              ? banner.mobileImage
                              : banner.image
                          }
                          alt={banner.title}
                          className={`w-full h-full ${
                            banner.fitMode === "contain" ? "object-contain" : "object-cover"
                          }`}
                          style={{
                            objectPosition: `${banner.focusX ?? 50}% ${banner.focusY ?? 50}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Framing / Position Adjustment Controls */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center rounded-xl bg-[#FAF8F4] border border-[#E8E1D3] p-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#1E1916] mb-1">
                          Image Fit
                        </label>
                        <select
                          value={banner.fitMode ?? "cover"}
                          onChange={(e) =>
                            updateField(
                              banner.id,
                              "fitMode",
                              e.target.value as "cover" | "contain"
                            )
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#E8E1D3] bg-white text-xs font-medium"
                        >
                          <option value="cover">Fill Banner (Cover)</option>
                          <option value="contain">Show Full Image (Contain)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#1E1916] mb-1">
                          Horizontal Position ({banner.focusX ?? 50}%)
                        </label>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={banner.focusX ?? 50}
                          onChange={(e) => updateField(banner.id, "focusX", Number(e.target.value))}
                          className="w-full accent-[#B81D24]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#1E1916] mb-1">
                          Vertical Position ({banner.focusY ?? 50}%)
                        </label>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={banner.focusY ?? 50}
                          onChange={(e) => updateField(banner.id, "focusY", Number(e.target.value))}
                          className="w-full accent-[#B81D24]"
                        />
                      </div>

                      <div className="flex sm:justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            updateField(banner.id, "focusX", 50);
                            updateField(banner.id, "focusY", 50);
                            updateField(banner.id, "fitMode", "cover");
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#E8E1D3] bg-white hover:bg-[#F4F0E7] text-xs font-semibold text-[#1E1916] cursor-pointer"
                        >
                          Reset Framing
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Form Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1E1916] mb-1">
                        Banner Title (Alt Text)
                      </label>
                      <input
                        type="text"
                        value={banner.title}
                        onChange={(e) => updateField(banner.id, "title", e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#E8E1D3] text-sm focus:outline-none focus:border-[#B81D24]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#1E1916] mb-1">
                        Show Below Which Section?
                      </label>
                      <select
                        value={banner.placement}
                        onChange={(e) =>
                          updateField(banner.id, "placement", e.target.value as AdBannerPlacement)
                        }
                        className="w-full px-3 py-2 rounded-xl border border-[#E8E1D3] text-sm bg-white focus:outline-none focus:border-[#B81D24]"
                      >
                        {AD_BANNER_PLACEMENTS.map((p) => (
                          <option key={p.value} value={p.value}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#1E1916] mb-1">
                        Click Link (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="/shop or /category/daily-essentials"
                        value={banner.href || ""}
                        onChange={(e) => updateField(banner.id, "href", e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#E8E1D3] text-sm focus:outline-none focus:border-[#B81D24]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#1E1916] mb-1">
                        Desktop Banner Image (1600 × 290 px · shows at 290px height)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={banner.image}
                          onChange={(e) => updateField(banner.id, "image", e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#B81D24]"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E8E1D3] bg-[#FAF8F4] hover:bg-[#F4F0E7] text-xs font-semibold cursor-pointer shrink-0">
                          {uploadingKey === `${banner.id}-image` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUpload(banner.id, "image", file);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#1E1916] mb-1">
                        Mobile Banner Image (Optional · 780 × 230 px · shows at 115px height)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Same as desktop if empty"
                          value={banner.mobileImage || ""}
                          onChange={(e) => updateField(banner.id, "mobileImage", e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#B81D24]"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E8E1D3] bg-[#FAF8F4] hover:bg-[#F4F0E7] text-xs font-semibold cursor-pointer shrink-0">
                          {uploadingKey === `${banner.id}-mobileImage` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUpload(banner.id, "mobileImage", file);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="flex items-center gap-1 text-xs font-semibold text-[#1E1916] mb-1">
                          <CalendarClock className="w-3.5 h-3.5 text-[#9A742B]" />
                          <span>Start Date &amp; Time</span>
                        </label>
                        <input
                          type="datetime-local"
                          value={banner.startAt || ""}
                          onChange={(e) => updateField(banner.id, "startAt", e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#B81D24]"
                        />
                      </div>
                      <div>
                        <label className="flex items-center gap-1 text-xs font-semibold text-[#1E1916] mb-1">
                          <CalendarClock className="w-3.5 h-3.5 text-[#B81D24]" />
                          <span>End Date (Auto-Off)</span>
                        </label>
                        <input
                          type="datetime-local"
                          value={banner.endAt || ""}
                          onChange={(e) => updateField(banner.id, "endAt", e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl border border-[#E8E1D3] text-xs focus:outline-none focus:border-[#B81D24]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
