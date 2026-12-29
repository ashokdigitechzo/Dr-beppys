import React from "react";
import type { Metadata } from "next";
import { getCategoriesFromDb, getSiteImagesFromDb } from "@/lib/catalog-cache";
import { SITE_CONFIG } from "@/lib/site-config";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { WholesaleClient, type TradeCategory } from "./WholesaleClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wholesale & Export",
  description:
    "Bulk orders and export partnerships for Dr Beppy's natural essentials. Share your requirement and our trade desk replies with commercial terms.",
  alternates: { canonical: `${SITE_CONFIG.url}/wholesale` },
};

export default async function WholesalePage() {
  const [all, siteImages] = await Promise.all([
    getCategoriesFromDb().catch(() => []),
    getSiteImagesFromDb().catch(() => ({} as Record<string, string>)),
  ]);
  // Only published top-level categories, as shoppers see them in the menu
  const categories: TradeCategory[] = all
    .filter((c) => !c.parentId && c.status !== "Unpublished" && c.status !== "Archived")
    .map((c) => ({ id: String(c.id), slug: c.slug, name: c.name }));

  const heroImages = {
    center: siteImages.wholesale_hero_center,
    card1: siteImages.wholesale_hero_card_1,
    card2: siteImages.wholesale_hero_card_2,
    card3: siteImages.wholesale_hero_card_3,
    card4: siteImages.wholesale_hero_card_4,
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4]">
      <Header />
      <main className="flex-1">
        <WholesaleClient categories={categories} heroImages={heroImages} />
      </main>
      <Footer />
    </div>
  );
}
