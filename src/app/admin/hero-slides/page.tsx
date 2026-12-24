"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Crown,
  GalleryHorizontal,
  Loader2,
  Plus,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { AdminToast, useAdminToast } from "../products/_components/AdminToast";

interface HeroCandidateProduct {
  id: string;
  slug: string;
  name: string;
  displayName?: string;
  price: number;
  mrp?: number;
  image: string;
  category: string;
  isFeatured?: boolean;
  inStock: boolean;
  stock?: number;
}

const MAX_PRODUCTS = 4;

export default function AdminHeroProductsPage() {
  const { toast, show, dismiss } = useAdminToast();
  const [products, setProducts] = useState<HeroCandidateProduct[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/hero-products", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setProducts(data.products || []);
        const ids = Array.isArray(data.productIds) ? data.productIds.slice(0, MAX_PRODUCTS) : [];
        setSelectedIds(ids);
        setSavedIds(ids);
      } else {
        show(data.error || "Could not load hero products.", "error");
      }
    } catch {
      show("Could not load hero products.", "error");
    } finally {
      setLoading(false);
    }
  }, [show]);

  useEffect(() => {
    load();
  }, [load]);

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const selectedProducts = useMemo(
    () => selectedIds.map((id) => byId.get(id)).filter((p): p is HeroCandidateProduct => Boolean(p)),
    [selectedIds, byId]
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => {
      const title = (p.displayName || p.name).toLowerCase();
      return title.includes(q) || p.category.toLowerCase().includes(q);
    });
  }, [products, query]);

  const isDirty = useMemo(
    () => JSON.stringify(selectedIds) !== JSON.stringify(savedIds),
    [selectedIds, savedIds]
  );

  const addProduct = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev;
      if (prev.length >= MAX_PRODUCTS) {
        show(`Only ${MAX_PRODUCTS} products can be selected for the Hero section.`, "error");
        return prev;
      }
      return [...prev, id];
    });
  };

  const removeProduct = (id: string) => {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const moveProduct = (index: number, dir: -1 | 1) => {
    setSelectedIds((prev) => {
      const target = index + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const saveSelection = async () => {
    if (selectedIds.length > MAX_PRODUCTS) {
      show(`Select at most ${MAX_PRODUCTS} products.`, "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/hero-products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productIds: selectedIds }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        show(data.error || "Could not save hero products.", "error");
        return;
      }
      const nextIds = Array.isArray(data.productIds) ? data.productIds : selectedIds;
      setSelectedIds(nextIds);
      setSavedIds(nextIds);
      show("Saved Hero section products.", "success");
    } catch {
      show("Could not save hero products.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell title="Home Hero Products">
      <div className="space-y-6">
        <PageHeader
          eyebrow="Storefront Hero"
          title="Home Hero Products"
          description="Select up to 4 products to feature in the animated homepage hero showcase. Slot 2 is highlighted with the Best Seller badge."
          actions={
            <button
              type="button"
              onClick={saveSelection}
              disabled={saving || loading || !isDirty}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#B81D24] hover:bg-[#96141A] disabled:opacity-50 text-white text-sm font-semibold shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{saving ? "Saving..." : "Save Hero Products"}</span>
            </button>
          }
        />

        {loading ? (
          <div className="bg-white rounded-3xl border border-stone-200 p-10 flex items-center justify-center gap-3 text-stone-500 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-[#B81D24]" />
            <span>Loading products...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Selected 4 Slots */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200 p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-lg font-bold text-[#1E1916]">
                    Selected Hero Products
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Maximum {MAX_PRODUCTS} products allowed on the hero pedestal.
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    selectedProducts.length === MAX_PRODUCTS
                      ? "bg-[#EEF5EF] text-[#2F6B3A] border border-[#2F6B3A]/25"
                      : "bg-[#FBF7EA] text-[#9E7B1B] border border-[#C59B27]/35"
                  }`}
                >
                  {selectedProducts.length} / {MAX_PRODUCTS} Selected
                </span>
              </div>

              {selectedProducts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-6 text-center">
                  <GalleryHorizontal className="w-7 h-7 text-stone-400 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-[#1E1916]">No hero products selected yet</p>
                  <p className="text-xs text-stone-500 mt-1">
                    Pick up to 4 products from the list on the right. Until saved, featured products are shown automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {selectedProducts.map((product, index) => {
                    const title = product.displayName || product.name;
                    const isBestSellerSlot = index === 1;
                    return (
                      <div
                        key={product.id}
                        className="flex items-center gap-3 p-3 rounded-2xl border border-stone-200 bg-[#FAF8F4]"
                      >
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-white border border-stone-200 shrink-0">
                          <Image src={product.image} alt={title} fill className="object-cover" sizes="48px" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                              Slot {index + 1}
                            </span>
                            {isBestSellerSlot && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1C4A19] text-white text-[10px] font-bold">
                                <Crown className="w-3 h-3 text-[#E8D399]" />
                                Best Seller
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-bold text-[#1E1916] truncate">{title}</p>
                          <p className="text-xs text-stone-500">₹{product.price}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveProduct(index, -1)}
                            disabled={index === 0}
                            aria-label={`Move ${title} up`}
                            className="w-8 h-8 rounded-lg border border-stone-200 bg-white flex items-center justify-center text-stone-600 hover:text-[#1E1916] disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveProduct(index, 1)}
                            disabled={index === selectedProducts.length - 1}
                            aria-label={`Move ${title} down`}
                            className="w-8 h-8 rounded-lg border border-stone-200 bg-white flex items-center justify-center text-stone-600 hover:text-[#1E1916] disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeProduct(product.id)}
                            aria-label={`Remove ${title} from hero`}
                            className="w-8 h-8 rounded-lg border border-red-200 bg-white flex items-center justify-center text-[#B81D24] hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right: Catalogue Picker (strictly capped at 4) */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200 p-5 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-lg font-bold text-[#1E1916]">
                    Published Products
                  </h2>
                  <p className="text-xs text-stone-500">
                    Click any product to add it to the Hero section (limit: 4 products).
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-full min-h-[40px] pl-9 pr-3 py-2 text-sm rounded-xl border border-stone-200 bg-[#FAF8F4] text-[#1E1916] focus:outline-none focus:border-[#B81D24]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[540px] overflow-y-auto pr-1">
                {filteredProducts.map((product) => {
                  const title = product.displayName || product.name;
                  const isSelected = selectedIds.includes(product.id);
                  const limitReached = selectedIds.length >= MAX_PRODUCTS;

                  return (
                    <div
                      key={product.id}
                      className={`flex items-center gap-3 p-3 rounded-2xl border transition-colors ${
                        isSelected
                          ? "border-[#2F6B3A] bg-[#EEF5EF]/50"
                          : "border-stone-200 bg-white hover:border-[#C59B27]"
                      }`}
                    >
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                        <Image src={product.image} alt={title} fill className="object-cover" sizes="48px" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#1E1916] truncate">{title}</p>
                        <p className="text-xs text-stone-500 truncate">
                          {product.category} &middot; ₹{product.price}
                        </p>
                      </div>
                      {isSelected ? (
                        <button
                          type="button"
                          onClick={() => removeProduct(product.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#2F6B3A] text-white text-xs font-semibold shrink-0 cursor-pointer hover:bg-[#23522C]"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Selected</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addProduct(product.id)}
                          disabled={limitReached}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-stone-300 bg-white text-[#1E1916] text-xs font-semibold shrink-0 cursor-pointer hover:border-[#B81D24] hover:text-[#B81D24] disabled:opacity-45 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{limitReached ? "Max 4" : "Add"}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
      <AdminToast toast={toast} onDismiss={dismiss} />
    </AdminShell>
  );
}
