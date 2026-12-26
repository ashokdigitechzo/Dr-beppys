"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Category } from "@/types";
import { ScrollReveal } from "@/components/common/ScrollReveal";
import { CategoryVisual } from "@/components/common/CategoryVisual";
import { SectionLeafBackdrop } from "@/components/motion/SectionLeafBackdrop";

export const ShopByCategory: React.FC<{ initialCategories?: Category[]; productCounts?: Record<string, number> }> = ({ initialCategories }) => {
  const [liveCategories, setLiveCategories] = useState<Category[]>(
    (initialCategories ?? []).filter((c) => c.status !== "Unpublished" && c.status !== "Archived")
  );

  useEffect(() => {
    fetch("/api/categories?published=true")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.categories)) {
          setLiveCategories(
            data.categories.filter((c: Category) => c.status !== "Unpublished" && c.status !== "Archived")
          );
        }
      })
      .catch(() => {});
  }, []);

  // Main categories only; a main category's sub-categories are shown on its own page. A sub-category whose
  // parent is not published would otherwise vanish, so it stays as its own card.
  const mainIds = new Set(liveCategories.filter((c) => !c.parentId).map((c) => c.id));
  const shownCategories = liveCategories.filter((c) => !c.parentId || !mainIds.has(c.parentId));

  if (shownCategories.length === 0) return null;

  const row1Base = shownCategories.filter((_, i) => i % 2 === 0);
  const row2Base = shownCategories.length > 1 ? shownCategories.filter((_, i) => i % 2 === 1) : shownCategories;

  // Repeat items inside each track half so even a few categories loop seamlessly across wide screens.
  const fillRow = (items: Category[]) => {
    const repeats = items.length < 6 ? Math.ceil(8 / items.length) : 1;
    return Array.from({ length: repeats }, (_, rep) =>
      items.map((category) => ({ category, rep }))
    ).flat();
  };

  const row1 = fillRow(row1Base);
  const row2 = fillRow(row2Base);

  const renderCategoryCard = (category: Category, keyPrefix: string) => (
    <Link
      key={`${keyPrefix}-${category.id}`}
      href={`/category/${category.slug}`}
      className="group relative flex flex-col w-[175px] sm:w-[195px] lg:w-[210px] shrink-0 rounded-2xl bg-[#FDF8EC] p-2.5 border border-[#F2E6CD] hover:border-[#8DB466] shadow-[0_8px_22px_rgba(30,25,22,0.06)] hover:shadow-[0_14px_28px_rgba(22,74,24,0.12)] transition-[transform,border-color,box-shadow] duration-300 ease-standard hover:-translate-y-1 active:scale-[0.97]"
    >
      <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#F6E9D2]">
        <CategoryVisual
          src={category.image || "/images/drbeepys/cat-daily-essentials.jpg"}
          alt={category.name}
          slug={category.slug}
          sizes="(min-width: 1024px) 210px, (min-width: 640px) 195px, 175px"
        />
        {/* White sheen on image only: sweeps left -> right on hover; resets without reversing on leave */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 -translate-x-full group-hover:translate-x-full group-hover:transition-transform group-hover:duration-500 group-hover:ease-out bg-gradient-to-r from-transparent via-white/45 to-transparent"
        />
      </div>

      <div className="pt-2.5 pb-1 px-1 flex-1 flex flex-col items-center justify-center text-center gap-0.5 min-h-[58px]">
        <p className="font-featured-sans text-[13.5px] sm:text-[14.5px] font-bold text-[#1A1612] group-hover:text-[#164A18] transition-colors leading-snug line-clamp-1">
          {category.name}
        </p>
        <span className="font-featured-sans inline-flex items-center gap-1 text-[11.5px] sm:text-xs font-semibold text-[#2E3B25] group-hover:text-[#164A18] transition-colors">
          <span>Shop Now</span>
          <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
        </span>
      </div>
    </Link>
  );

  return (
    <section
      id="categories"
      className="py-12 sm:py-16 relative overflow-hidden bg-[#FAF6EE] border-b border-[#E8E1D3] font-featured-sans"
    >
      <SectionLeafBackdrop side="left" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col items-center text-center mb-8 sm:mb-10">
          <ScrollReveal className="flex flex-col items-center">
            <div className="inline-flex items-center gap-3 mb-1.5">
              <span className="w-8 sm:w-10 h-[1.5px] bg-[#9A742B]" aria-hidden="true" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#9A742B]">
                OUR CATEGORIES
              </span>
              <span className="w-8 sm:w-10 h-[1.5px] bg-[#9A742B]" aria-hidden="true" />
            </div>
            <h2 className="font-featured-serif text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#164A18] tracking-[-0.02em] leading-tight">
              Featured Categories
            </h2>
            <p className="font-featured-sans text-sm sm:text-[15px] text-[#3B332A] mt-1.5 max-w-xl">
              Discover our wide range of natural and eco-friendly products
            </p>
          </ScrollReveal>
        </div>

        {/* 2-Row Opposite-Direction Category Marquee (Row 1: Right -> Left, Row 2: Left -> Right) */}
        <div className="space-y-4 sm:space-y-5">
          <div
            className="marquee overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]"
            style={{ "--marquee-duration": "44s" } as React.CSSProperties}
          >
            <div className="marquee-track flex w-max gap-4 sm:gap-5 py-1">
              <div className="flex gap-4 sm:gap-5 shrink-0">
                {row1.map(({ category, rep }) => renderCategoryCard(category, `r1-a-${rep}`))}
              </div>
              <div className="marquee-dup flex gap-4 sm:gap-5 shrink-0" aria-hidden="true">
                {row1.map(({ category, rep }) => renderCategoryCard(category, `r1-b-${rep}`))}
              </div>
            </div>
          </div>

          <div
            className="marquee overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]"
            style={{ "--marquee-duration": "48s" } as React.CSSProperties}
          >
            <div className="marquee-track-reverse flex w-max gap-4 sm:gap-5 py-1">
              <div className="flex gap-4 sm:gap-5 shrink-0">
                {row2.map(({ category, rep }) => renderCategoryCard(category, `r2-a-${rep}`))}
              </div>
              <div className="marquee-dup flex gap-4 sm:gap-5 shrink-0" aria-hidden="true">
                {row2.map(({ category, rep }) => renderCategoryCard(category, `r2-b-${rep}`))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
