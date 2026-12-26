import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getProductsFromDb } from "@/lib/products-store";
import { ProductCard } from "@/components/shop/ProductCard";
import { ScrollReveal } from "@/components/common/ScrollReveal";
import { SectionLeafBackdrop } from "@/components/motion/SectionLeafBackdrop";

export const FeaturedProducts = async () => {
  const published = await getProductsFromDb("published");
  const featured = published.filter((p) => p.isFeatured);
  const featuredProducts = featured.length > 0 ? featured : published.slice(0, 5);

  if (featuredProducts.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 bg-[#FAF6EE] relative overflow-hidden border-b border-[#E8E1D3] font-featured-sans">
      <SectionLeafBackdrop side="right" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="relative flex flex-col items-center mb-8 sm:mb-10">
          <ScrollReveal className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-3 mb-1.5">
              <span className="w-8 sm:w-10 h-[1.5px] bg-[#9A742B]" aria-hidden="true" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#9A742B]">
                OUR BEST SELLERS
              </span>
              <span className="w-8 sm:w-10 h-[1.5px] bg-[#9A742B]" aria-hidden="true" />
            </div>
            <h2 className="font-featured-serif text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#164A18] tracking-[-0.02em] leading-tight">
              Featured Essentials
            </h2>
          </ScrollReveal>

          <Link
            href="/shop"
            className="group mt-3 sm:mt-0 sm:absolute sm:right-0 sm:bottom-1.5 inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#B81D24] hover:text-[#96141A] transition-colors"
          >
            <span>View All Products</span>
            <ChevronRight className="w-4 h-4 transition-transform duration-fast ease-standard [@media(hover:hover)]:group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>

        <div data-reveal-stagger className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 xl:gap-5">
          {featuredProducts.slice(0, 5).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};
