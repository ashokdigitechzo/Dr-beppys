import React from "react";
import { getApprovedReviewsFromDb, getCategoriesFromDb, getProductsFromDb, getSiteImagesFromDb } from "@/lib/catalog-cache";
import { updateSiteImagesInDb } from "@/lib/site-images-store";
import { resolveHeroProducts } from "@/lib/hero-products";
import {
  AD_BANNERS_IMAGE_KEY,
  expireEndedAdBanners,
  groupActiveAdBannersByPlacement,
  parseAdBanners,
} from "@/lib/ad-banners";
import { AdBannerSlot } from "@/components/home/AdBannerSlot";
import { HeroProductShowcase } from "@/components/home/HeroProductShowcase";
import { AnnouncementBar } from "@/components/home/AnnouncementBar";
import { Header } from "@/components/home/Header";
import { IntroOfferStrip } from "@/components/home/IntroOfferStrip";
import { countProductsByCategory } from "@/lib/category-tree";
import { ShopByCategory } from "@/components/home/ShopByCategory";
import { NeemCombRitualSection } from "@/components/home/NeemCombRitualSection";
import { ThailamRitualSection } from "@/components/home/ThailamRitualSection";
import { BrandPromise } from "@/components/home/BrandPromise";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { LifestyleBanner } from "@/components/home/LifestyleBanner";
import { Footer } from "@/components/home/Footer";
import { CommunityBanner } from "@/components/home/CommunityBanner";
import { EditorialStoryFlow } from "@/components/home/EditorialStoryFlow";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { ContinuousFallingLeaves } from "@/components/motion/SectionLeafBackdrop";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [allCategories, initialReviews, siteImages, publishedProducts] = await Promise.all([
    getCategoriesFromDb(),
    getApprovedReviewsFromDb(),
    getSiteImagesFromDb(),
    getProductsFromDb("published"),
  ]);

  const heroProducts = resolveHeroProducts(siteImages, publishedProducts);

  const parsedAdBanners = parseAdBanners(siteImages[AD_BANNERS_IMAGE_KEY]);
  const { banners: syncedAdBanners, changed: adsExpired } = expireEndedAdBanners(parsedAdBanners);
  if (adsExpired) {
    updateSiteImagesInDb({ [AD_BANNERS_IMAGE_KEY]: JSON.stringify(syncedAdBanners) }).catch(() => {});
  }
  const adSlots = groupActiveAdBannersByPlacement(syncedAdBanners);

  const publishedCategories = allCategories.filter(
    (c) => c.status !== "Unpublished" && c.status !== "Archived"
  );

  const productCounts = countProductsByCategory(publishedCategories, publishedProducts);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4]">
      <AnnouncementBar />
      <Header />
      <main className="flex-1 flex flex-col">
      <HeroProductShowcase products={heroProducts} />
      <div className="relative [overflow-x:clip]">
        <ContinuousFallingLeaves />
        <AdBannerSlot banners={adSlots.below_hero} />
        <IntroOfferStrip />
        <FeaturedProducts />
        <AdBannerSlot banners={adSlots.below_featured} />
        <ShopByCategory initialCategories={publishedCategories} productCounts={productCounts} />
        <AdBannerSlot banners={adSlots.below_categories} />
        <NeemCombRitualSection />
        <AdBannerSlot banners={adSlots.below_neem_comb} />
        <ThailamRitualSection />
        <AdBannerSlot banners={adSlots.below_thailam} />
        <EditorialStoryFlow>
          <BrandPromise imageSrc={siteImages.home_brand_promise} />
          <AdBannerSlot banners={adSlots.below_brand_promise} />
          <LifestyleBanner imageSrc={siteImages.home_lifestyle_family} />
          <AdBannerSlot banners={adSlots.below_lifestyle} />
        </EditorialStoryFlow>
        <ReviewsSection initialReviews={initialReviews} />
        <AdBannerSlot banners={adSlots.below_reviews} />
        <CommunityBanner bgImage={siteImages.home_community_bg} />
      </div>
      </main>
      <Footer />
    </div>
  );
}
