"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Crown, Gift, Leaf, Recycle, ShieldCheck, ShoppingCart } from "lucide-react";
import type { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/Button";
import { isProductOutOfStock, useAddToCartFeedback } from "@/components/shop/ProductCard";

interface HeroProductShowcaseProps {
  products: Product[];
}

const CARD_POSES = [
  "lg:-rotate-[4deg] lg:translate-y-2 z-10",
  "lg:rotate-0 lg:-translate-y-2 lg:scale-[1.06] z-30",
  "lg:rotate-[2.5deg] lg:translate-y-1.5 z-20",
  "lg:rotate-[5deg] lg:translate-y-3 z-10",
];

const FLOAT_CLASSES = [
  "hero-card-float-0",
  "hero-card-float-1",
  "hero-card-float-2",
  "hero-card-float-3",
];

const TRUST_PILLARS = [
  { icon: Leaf, label: "100% Natural & Safe", shortLabel: "Natural" },
  { icon: ShieldCheck, label: "Trusted by Families", shortLabel: "Trusted" },
  { icon: Recycle, label: "Eco-Friendly Choice", shortLabel: "Eco-Safe" },
  { icon: Gift, label: "Perfect for Gifting", shortLabel: "Gifting" },
];

const HeroShowcaseCard: React.FC<{ product: Product; index: number }> = ({ product, index }) => {
  const { addToCart } = useCart();
  const { state, lineQty, markAttempt } = useAddToCartFeedback(product.id);
  const title = product.displayName || product.name;
  const outOfStock = isProductOutOfStock(product);
  const hasConfirmedMrp = product.mrp !== undefined && product.mrp > product.price;
  const isBestSeller = index === 1;

  return (
    <div className={`relative transition-transform duration-300 ${CARD_POSES[index] ?? ""}`}>
      <div className={`relative ${FLOAT_CLASSES[index] ?? ""}`}>
        {/* Best Seller crown badge on the featured 2nd card */}
        {isBestSeller && (
          <div className="absolute -top-3.5 -right-2 z-40 inline-flex items-center gap-1 rounded-full bg-[#1C4A19] text-white px-3.5 py-1 text-xs font-bold shadow-[0_6px_16px_rgba(28,74,25,0.38)] border border-[#A5D6A7]/45">
            <Crown className="w-3.5 h-3.5 text-[#E8D399]" aria-hidden="true" />
            <span>Best Seller</span>
          </div>
        )}

        <div
          className={`group relative flex flex-col bg-[#FDFBF4] rounded-2xl border shadow-[0_18px_36px_rgba(25,52,18,0.2)] p-2 sm:p-2.5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_46px_rgba(25,52,18,0.28)] ${
            isBestSeller ? "border-[#7EB042]" : "border-[#E6DEC6]"
          }`}
        >
          <Link href={`/product/${product.slug}`} className="block">
            <div className="relative aspect-[5/4] w-full rounded-xl overflow-hidden bg-[#FAF6EE] border border-[#EFE8D5]">
              <Image
                src={product.image}
                alt={title}
                fill
                priority={index < 2}
                className={`object-cover object-center transition-transform duration-500 group-hover:scale-105 ${
                  outOfStock ? "opacity-60 grayscale-[30%]" : ""
                }`}
                sizes="(max-width: 640px) 46vw, (max-width: 1024px) 26vw, 210px"
              />
            </div>

            <div className="mt-2 text-center px-0.5">
              <h3 className="font-featured-sans font-bold text-xs sm:text-[13px] xl:text-sm text-[#1E1916] group-hover:text-[#1C4A19] transition-colors line-clamp-1 leading-snug">
                {title}
              </h3>
              <p className="text-[11px] text-[#5E5549] truncate mt-0.5">
                {product.weight || product.category}
              </p>
            </div>
          </Link>

          <div className="mt-1.5 mb-2 flex items-baseline justify-center gap-1.5">
            <span className="font-featured-sans font-extrabold text-sm sm:text-base text-[#1C4A19] tabular-nums">
              ₹{product.price}
            </span>
            {hasConfirmedMrp && (
              <span className="text-xs text-[#8C8275] line-through tabular-nums">
                ₹{product.mrp}
              </span>
            )}
          </div>

          <Button
            variant="primary"
            size="sm"
            fullWidth
            disabled={outOfStock}
            state={state}
            successLabel="Added"
            icon={<ShoppingCart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (outOfStock) return;
              markAttempt();
              addToCart(product, 1, undefined, e);
            }}
            className={`!min-h-[34px] !px-2.5 !rounded-full !text-[11px] sm:!text-xs !font-semibold ${
              outOfStock
                ? "!bg-stone-300 !text-stone-600 cursor-not-allowed"
                : "!bg-[#1C4A19] hover:!bg-[#143712] !text-white shadow-sm"
            }`}
            aria-label={outOfStock ? `${title} is out of stock` : `Add ${title} to cart`}
          >
            {outOfStock ? "Out of Stock" : lineQty > 0 ? `Added (${lineQty})` : "Add to Cart"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export const HeroProductShowcase: React.FC<HeroProductShowcaseProps> = ({ products }) => {
  const shown = products.slice(0, 4);

  return (
    <section
      aria-label="Featured Eco-Friendly Collection"
      className="relative w-full overflow-hidden pt-2 sm:pt-3 pb-2.5 sm:pb-3 lg:h-[calc(100vh-104px)] lg:min-h-[460px] lg:max-h-[620px] flex flex-col justify-between bg-[#D8ECAC] border-b border-[#CBE0A0] font-featured-sans"
    >
      {/* 01. Real Sunny Green Bokeh Background from provided assets */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <Image
          src="/images/drbeepys/hero-bokeh-bg.jpg"
          alt=""
          fill
          priority
          className="object-cover object-center opacity-95"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F4F8DC]/75 via-[#E4F0BD]/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#6EA232]/70 to-transparent" />
      </div>

      {/* 02. Realistic Animated Top-Left & Top-Right Leaf Branches (desktop only so mobile top stays uncluttered) */}
      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute -left-3 -top-2 w-40 lg:w-44 z-10 hero-branch-sway-left"
      >
        <Image
          src="/images/drbeepys/hero-branch-left.png"
          alt=""
          width={380}
          height={250}
          className="w-full h-auto drop-shadow-[0_6px_12px_rgba(20,60,15,0.22)]"
        />
      </div>

      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute -right-4 top-0 w-52 lg:w-64 z-10 hero-branch-sway-right"
      >
        <Image
          src="/images/drbeepys/hero-leaves-cluster.png"
          alt=""
          width={415}
          height={257}
          className="w-full h-auto drop-shadow-[0_6px_12px_rgba(20,60,15,0.22)]"
        />
      </div>

      {/* 02b. Realistic Single Floating Leaves across the sunlit backdrop (medium density, smooth slow fall) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-[6]">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <span key={i} className={`hero-bg-leaf hero-bg-leaf-${i}`}>
            <Image
              src="/images/drbeepys/hero-leaf-single.png"
              alt=""
              width={48}
              height={35}
              className="w-8 sm:w-10 h-auto drop-shadow-[0_4px_8px_rgba(20,60,15,0.2)]"
            />
          </span>
        ))}
      </div>

      {/* 06. Eco Cottage & Green Hills Landscape (bottom-left) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 bottom-0 w-72 sm:w-[440px] lg:w-[520px] z-[4] opacity-95"
      >
        <Image
          src="/images/drbeepys/hero-landscape.png"
          alt=""
          width={576}
          height={250}
          className="w-full h-auto"
        />
      </div>

      {/* Main Full-Screen Hero Content */}
      <div className="relative z-20 max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 flex-1 flex items-center py-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-4 items-center w-full">
          {/* Left Column: Centered Crisp Typography + Leaf Accents + Interactive Glossy Shop Now CTA */}
          <div className="lg:col-span-5 lg:pt-4 flex flex-col items-center text-center">
            {/* Tagline + Curved Stem seamlessly connected into Real Leaf Cluster */}
            <div className="relative inline-flex flex-col items-center mb-1">
              <p className="relative z-10 font-hero-script font-semibold text-[13.5px] sm:text-[18px] lg:text-[20px] leading-none text-[#1A5814] -rotate-[2deg] tracking-[0.01em] whitespace-nowrap pr-12 sm:pr-[68px] lg:pr-[74px]">
                Natural Care for a Better Tomorrow
              </p>
              <div className="relative w-[290px] sm:w-[375px] lg:w-[390px] h-6 sm:h-7 -mt-1 sm:-mt-1.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 415 28"
                  className="w-full h-full"
                  fill="none"
                >
                  <path
                    d="M8 24 C115 7, 265 16, 362 12"
                    stroke="url(#heroStemGrad)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="heroStemGrad" x1="8" y1="24" x2="362" y2="12" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#1D5E16" />
                      <stop offset="100%" stopColor="#52A82B" />
                    </linearGradient>
                  </defs>
                </svg>
                <Image
                  src="/images/drbeepys/hero-stem-leaves.png"
                  alt=""
                  width={265}
                  height={195}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 bottom-0 w-11 sm:w-16 h-auto"
                />
              </div>
            </div>

            {/* 3-Line Centered Rounded Display Headline */}
            <h1 className="font-hero-display font-bold leading-[0.95] tracking-[-0.01em] select-none flex flex-col items-center text-center">
              <span className="relative inline-flex items-center justify-center">
                {/* Left 3-drop burst */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 28 36"
                  className="w-5 h-7 mr-2 -mt-1 shrink-0"
                >
                  <path
                    d="M23 9 C18 6, 12 4, 9 6 C13 9, 18 11, 23 9 Z M21 18 C14 16, 7 17, 4 19 C9 21, 15 21, 21 18 Z M23 27 C17 28, 12 31, 10 33 C15 33, 20 30, 23 27 Z"
                    fill="#3E8E20"
                  />
                </svg>
                <span className="hero-text-outline text-[39px] sm:text-[47px] lg:text-[50px] xl:text-[54px] text-[#1D5E16]">
                  Explore Our
                </span>
                {/* Right 3-drop burst */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 28 36"
                  className="w-5 h-7 ml-2 -mt-1 shrink-0"
                >
                  <path
                    d="M5 9 C10 6, 16 4, 19 6 C15 9, 10 11, 5 9 Z M7 18 C14 16, 21 17, 24 19 C19 21, 13 21, 7 18 Z M5 27 C11 28, 16 31, 18 33 C13 33, 8 30, 5 27 Z"
                    fill="#3E8E20"
                  />
                </svg>
              </span>

              <span className="block hero-text-outline-lg text-[44px] sm:text-[53px] lg:text-[57px] xl:text-[61px] text-[#7D380C] mt-0.5">
                Eco-Friendly
              </span>

              <span className="relative inline-flex items-center justify-center mt-0.5">
                <Image
                  src="/images/drbeepys/hero-leaf-single.png"
                  alt=""
                  width={120}
                  height={120}
                  aria-hidden="true"
                  className="pointer-events-none hidden sm:block absolute -left-11 bottom-0 w-9 h-auto -rotate-[32deg] opacity-95"
                />
                <span className="hero-text-outline text-[41px] sm:text-[49px] lg:text-[52px] xl:text-[56px] text-[#237818]">
                  Collection
                </span>
                <Image
                  src="/images/drbeepys/hero-leaf-single.png"
                  alt=""
                  width={120}
                  height={120}
                  aria-hidden="true"
                  className="pointer-events-none hidden sm:block absolute -right-11 bottom-0 w-9 h-auto rotate-[28deg] scale-x-[-1] opacity-95"
                />
              </span>
            </h1>

            {/* Subtitle Pill */}
            <div className="mt-2.5 mb-3.5 inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-[#FAF5DF]/95 border-[1.5px] border-[#5E8D38] px-3 sm:px-5 py-1 sm:py-1.5 shadow-[0_4px_12px_rgba(25,52,18,0.08)]">
              <span className="font-hero-display font-semibold text-[10.5px] sm:text-[14.5px] text-[#1A4314] tracking-[0.01em] whitespace-nowrap">
                Wooden Toys • Herbal Care • Neem Comb &amp; More
              </span>
              <Image
                src="/images/drbeepys/hero-leaves-cluster.png"
                alt=""
                width={32}
                height={32}
                aria-hidden="true"
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 object-contain shrink-0"
              />
            </div>

            {/* Interactive glossy Shop Now pill with gold rim & radiating burst drops */}
            <div className="inline-flex items-center justify-center lg:justify-start gap-2.5">
              {/* Left burst drops */}
              <svg aria-hidden="true" viewBox="0 0 26 38" className="w-5 h-7 shrink-0">
                <path
                  d="M21,8 L7,3 M19,19 L3,19 M21,30 L7,35"
                  fill="none"
                  stroke="#366E24"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              <Link
                href="/shop"
                className="btn-shine inline-flex items-center gap-3 rounded-full bg-gradient-to-b from-[#2A721E] via-[#1B5114] to-[#11370C] hover:from-[#236219] hover:to-[#0C2908] active:scale-[0.98] text-white font-bold text-[17px] sm:text-[18px] pl-8 pr-2.5 py-2 border-2 border-[#D9B64E] shadow-[0_10px_24px_rgba(25,71,21,0.36)] transition-[transform,background-color] duration-fast group"
              >
                <span>Shop Now</span>
                <span className="w-8 h-8 rounded-full bg-white text-[#194715] flex items-center justify-center transition-transform duration-fast group-hover:translate-x-0.5">
                  <ArrowRight className="w-4 h-4 stroke-[2.6]" aria-hidden="true" />
                </span>
              </Link>

              {/* Right burst drops */}
              <svg aria-hidden="true" viewBox="0 0 26 38" className="w-5 h-7 shrink-0">
                <path
                  d="M5,8 L19,3 M7,19 L23,19 M5,30 L19,35"
                  fill="none"
                  stroke="#366E24"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Right Column: 4 Medium-Sized Floating Product Cards resting cleanly above the wooden pedestal */}
          <div className="lg:col-span-7 relative pt-0 pb-8 sm:pb-10">
            {/* 04. Real Wooden Tree Slice Platform */}
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute -bottom-9 left-1/2 -translate-x-1/2 w-[90%] max-w-[680px] z-0"
            >
              <Image
                src="/images/drbeepys/hero-wood-pedestal.png"
                alt=""
                width={723}
                height={293}
                priority
                className="w-full h-auto drop-shadow-[0_18px_28px_rgba(25,40,12,0.35)]"
              />
            </div>

            {/* 05. Mossy Stones tucked near right edge of platform */}
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute -bottom-9 -right-2 w-24 z-[1]"
            >
              <Image
                src="/images/drbeepys/hero-moss-stones.png"
                alt=""
                width={298}
                height={235}
                className="w-full h-auto"
              />
            </div>

            {/* 4 Medium-Sized Staggered Slow-Floating Product Cards */}
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-2.5 xl:gap-3.5 items-end px-1 sm:px-3 sm:-translate-y-3 lg:-translate-y-5">
              {shown.map((product, index) => (
                <HeroShowcaseCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Floating Trust Strip (fits cleanly inside remaining viewport below navbar) */}
      <div className="relative z-20 w-full max-w-5xl mx-auto px-3 sm:px-4 shrink-0">
        <div className="rounded-full bg-[#FAF7EA]/95 backdrop-blur-md border border-[#DCE4C4] shadow-[0_10px_28px_rgba(25,52,18,0.14)] px-3 sm:px-8 py-2">
          <div className="grid grid-cols-4 gap-1.5 sm:gap-4">
            {TRUST_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2.5 text-center sm:text-left"
                >
                  <span className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center shrink-0">
                    {/* Outer layer: dashed green circle rotating clockwise */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 40 40"
                      className="absolute inset-0 w-full h-full trust-ring-dashed"
                    >
                      <circle
                        cx="20"
                        cy="20"
                        r="18"
                        fill="none"
                        stroke="#2E7D32"
                        strokeWidth="1.5"
                        strokeDasharray="5 4"
                        strokeLinecap="round"
                        opacity="0.82"
                      />
                    </svg>
                    {/* Inner layer: complete solid green circle rotating counter-clockwise */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 40 40"
                      className="absolute inset-0 w-full h-full trust-ring-solid"
                    >
                      <circle
                        cx="20"
                        cy="20"
                        r="14"
                        fill="#E6F1D5"
                        stroke="#1C4A19"
                        strokeWidth="1.4"
                        opacity="0.92"
                      />
                      <circle cx="20" cy="6" r="1.8" fill="#43A047" />
                    </svg>
                    <Icon className="relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1C4A19]" aria-hidden="true" />
                  </span>
                  <span className="sm:hidden text-[11.5px] font-bold text-[#1E2E1A] leading-tight">
                    {item.shortLabel}
                  </span>
                  <span className="hidden sm:inline text-[13.5px] font-bold text-[#1E2E1A] leading-tight">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
