"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  ShoppingCart,
  ShieldCheck,
  Leaf,
  Droplet,
  FlaskConical,
  Flame,
  Heart,
  Award,
} from "lucide-react";
import type { SpotlightProductData } from "@/lib/spotlight-store";
import { useCart } from "@/context/CartContext";
import { m } from "motion/react";
import { DURATION, EASE, staggerDelay } from "@/lib/motion";
import { SectionLeafBackdrop } from "@/components/motion/SectionLeafBackdrop";

interface SignatureProductSectionProps {
  initialData?: SpotlightProductData;
}

export const SignatureProductSection: React.FC<SignatureProductSectionProps> = ({
  initialData,
}) => {
  const data = initialData;
  const { addToCart, openCart } = useCart();

  const [selectedIndex, setSelectedIndex] = useState<number>(() => {
    if (!data?.variants || data.variants.length === 0) return 0;
    const popularIdx = data.variants.findIndex((v) => v.isPopular);
    return popularIdx > -1 ? popularIdx : 0;
  });

  const [quantity, setQuantity] = useState<number>(1);
  const [isAdding, setIsAdding] = useState<boolean>(false);

  if (!data || !data.enabled) return null;

  // The spotlight sells a real catalogue product: id, prices and stock come from that product (resolved on the
  // server). Without an available linked product there is no price and no Add to Cart, only the shop link.
  const product = data.linkedProduct || null;
  const variants = product ? data.variants || [] : [];
  const selectedVariant = variants[selectedIndex] || variants[0] || null;
  const stock = typeof product?.stock === "number" ? product.stock : undefined;
  const outOfStock = Boolean(product) && (product?.inStock === false || (stock !== undefined && stock <= 0));
  const canPurchase = Boolean(product && selectedVariant && Number(selectedVariant.price) > 0 && !outOfStock);
  const maxQty = stock !== undefined ? Math.max(1, stock) : 50;
  const shopHref = product ? `/product/${encodeURIComponent(product.slug)}` : "/shop";

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!product || !selectedVariant) return;
    setIsAdding(true);
    addToCart(product, Math.min(quantity, maxQty), selectedVariant.size, e);

    setTimeout(() => {
      setIsAdding(false);
      openCart();
    }, 350);
  };

  const renderIcon = (iconName?: string) => {
    switch (iconName?.toLowerCase()) {
      case "drop":
      case "droplet":
        return <Droplet className="w-5 h-5" />;
      case "flask":
        return <FlaskConical className="w-5 h-5" />;
      case "flame":
        return <Flame className="w-5 h-5" />;
      case "heart":
        return <Heart className="w-5 h-5" />;
      case "award":
        return <Award className="w-5 h-5" />;
      case "shield":
        return <ShieldCheck className="w-5 h-5" />;
      case "sparkles":
        return <Sparkles className="w-5 h-5" />;
      case "leaf":
      default:
        return <Leaf className="w-5 h-5" />;
    }
  };

  const formattedCtaTitle =
    data.title === data.title.toUpperCase()
      ? data.title
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : data.title;

  return (
    <section className="relative w-full overflow-hidden border-b border-[#E8E1D3] bg-gradient-to-br from-[#FDF8EC] via-[#FAF1DA] to-[#F4E4C1] font-featured-sans">
      <SectionLeafBackdrop side="left" />
      <div className="max-w-[1440px] mx-auto relative z-10 flex flex-col lg:flex-row items-stretch">
        {/* Left Side: Full-Bleed Product Photo with Curved Green Seam & Bottom-Left Badge */}
        <div className="relative w-full lg:w-[52%] min-h-[280px] sm:min-h-[360px] lg:min-h-[430px] overflow-hidden bg-[#EAE2D3] group">
          <Image
            src={data.image}
            alt={data.title}
            fill
            className="object-cover object-center transition-transform duration-slow ease-standard [@media(hover:hover)]:group-hover:scale-[1.03]"
            sizes="(min-width: 1024px) 52vw, 100vw"
          />

          {/* Floating Bottom-Left Green Pill ("Nature's Care in Your Hands") */}
          <div className="absolute left-0 bottom-5 sm:bottom-7 z-20 inline-flex items-center gap-3 rounded-r-full bg-gradient-to-r from-[#265D1B] to-[#3B7C2A] text-white pl-4 pr-6 py-2.5 shadow-[0_8px_24px_rgba(30,25,22,0.28)] border-y border-r border-white/25">
            <span className="w-10 h-10 rounded-full bg-[#FAF8F4] text-[#2E6B34] flex items-center justify-center shadow-sm shrink-0">
              <Leaf className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="text-xs sm:text-sm font-bold leading-tight tracking-tight">
              Nature&apos;s Care
              <br />
              in Your Hands
            </span>
          </div>

          {/* Desktop curved green-bordered transition into the cream panel */}
          <svg
            aria-hidden="true"
            viewBox="0 0 110 500"
            preserveAspectRatio="none"
            className="hidden lg:block pointer-events-none absolute right-[-1px] top-0 h-full w-20 xl:w-24 z-10"
          >
            <path
              d="M12,0 C74,140 82,355 10,500 L110,500 L110,0 Z"
              fill="#FCF5E4"
            />
            <path
              d="M12,0 C74,140 82,355 10,500"
              fill="none"
              stroke="#5A8F29"
              strokeWidth="2.5"
            />
          </svg>
        </div>

        {/* Right Side: Editorial Content on Warm Cream with Decorative Leaves */}
        <div className="relative w-full lg:w-[48%] flex flex-col justify-center px-6 sm:px-10 lg:pl-8 lg:pr-16 py-10 sm:py-12 lg:py-14 bg-[#FCF5E4]/85 lg:bg-transparent">
          {/* Decorative Botanical Leaf Sprigs (Top-Right & Bottom-Right) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 220"
            className="hidden sm:block pointer-events-none absolute right-0 top-4 w-32 sm:w-36 h-auto opacity-85"
          >
            <path
              d="M175 18 C130 58 95 105 68 158"
              stroke="#4C8527"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
            <path d="M148 45 C120 38 104 52 100 72 C122 72 138 62 148 45 Z" fill="#77B03A" />
            <path d="M124 76 C95 72 80 86 76 108 C98 106 115 95 124 76 Z" fill="#629D2E" />
            <path d="M100 108 C72 106 58 120 55 140 C76 138 92 126 100 108 Z" fill="#7AB33F" />
            <path d="M138 62 C156 76 164 96 156 114 C138 100 132 82 138 62 Z" fill="#5D962B" />
            <path d="M112 96 C132 108 140 128 134 146 C116 132 108 115 112 96 Z" fill="#72AB38" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 160 120"
            className="hidden sm:block pointer-events-none absolute right-2 bottom-0 w-28 h-auto opacity-75"
          >
            <path d="M135 115 C115 80 108 48 114 14 C138 42 148 78 135 115 Z" fill="#6AA334" />
            <path d="M112 118 C82 94 64 68 62 34 C90 54 108 82 112 118 Z" fill="#7DB542" />
          </svg>

          <div className="relative z-10 max-w-lg mx-auto lg:mx-0 flex flex-col items-center text-center lg:items-start lg:text-left">
            {/* Eyebrow */}
            <div className="inline-flex items-center justify-center lg:justify-start gap-2.5 mb-2">
              <span className="w-6 h-[1.5px] bg-[#9A742B]" aria-hidden="true" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#9A742B]">
                {data.badge || "FEATURED PRODUCT"}
              </span>
            </div>

            {/* Serif Display Title */}
            <h2 className="font-featured-serif text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#164A18] tracking-[-0.02em] leading-[1.12] mb-1.5">
              {data.title}
            </h2>

            {/* Bold Sub-Headline */}
            <p className="font-featured-sans font-bold text-base sm:text-lg text-[#1E1916] mb-2.5">
              Nature&apos;s Care for Your Hair
            </p>

            {/* Description */}
            <p className="text-sm sm:text-[15px] text-[#3D352E] leading-relaxed mb-6 max-w-md">
              {data.description}
            </p>

            {/* 3 Feature Badges */}
            {data.features && data.features.length > 0 && (
              <div className="grid grid-cols-3 gap-3 sm:gap-5 max-w-md mb-7">
                {data.features.slice(0, 3).map((feat, idx) => (
                  <m.div
                    key={idx}
                    className="flex flex-col items-center text-center gap-2"
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{
                      duration: DURATION.base,
                      ease: EASE.entrance,
                      delay: 0.08 + staggerDelay(idx),
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="w-11 h-11 rounded-full bg-[#E3EDD0] border border-[#C3D89A] text-[#1E4620] flex items-center justify-center shadow-2xs"
                    >
                      {renderIcon(feat.icon)}
                    </div>
                    <span className="text-xs sm:text-[13px] font-semibold text-[#1E1916] leading-snug">
                      {feat.title}
                    </span>
                  </m.div>
                ))}
              </div>
            )}

            {/* Variant Selection & Purchase / Shop CTA */}
            {canPurchase && variants.length > 0 ? (
              <div className="space-y-3 max-w-md">
                {variants.length > 1 && (
                  <div className="flex flex-wrap justify-center lg:justify-start gap-2">
                    {variants.map((v, i) => {
                      const isSelected = selectedIndex === i;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setSelectedIndex(i)}
                          aria-pressed={isSelected}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                            isSelected
                              ? "border-[#B81D24] bg-[#B81D24] text-white"
                              : "border-[#D8CEBA] bg-white text-[#1E1916] hover:border-[#B81D24]"
                          }`}
                        >
                          {v.size} · ₹{v.price}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                  <div className="flex items-center justify-between border border-[#D8CEBA] rounded-full bg-white px-1 h-11 w-[112px] shrink-0">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-9 h-9 flex items-center justify-center text-[#66584E] hover:text-[#B81D24] rounded-full text-base font-bold cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      &minus;
                    </button>
                    <span aria-live="polite" className="font-bold text-[#1E1916] text-sm tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                      disabled={quantity >= maxQty}
                      className="w-9 h-9 flex items-center justify-center text-[#66584E] hover:text-[#B81D24] rounded-full text-base font-bold cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isAdding}
                    className="btn-shine inline-flex items-center justify-center gap-2 rounded-full bg-[#B81D24] hover:bg-[#96141A] active:scale-[0.98] text-white font-semibold text-sm px-6 h-11 shadow-md transition-[transform,background-color] duration-fast ease-standard cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">
                      {isAdding
                        ? "Adding..."
                        : `Shop ${formattedCtaTitle} · ₹${selectedVariant?.price}`}
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div>
                {outOfStock && (
                  <p role="status" className="mb-2 text-xs font-semibold text-[#B81D24]">
                    Currently out of stock
                  </p>
                )}
                <Link
                  href={shopHref}
                  className="btn-shine inline-flex items-center gap-2 rounded-full bg-[#B81D24] hover:bg-[#96141A] active:scale-[0.98] text-white font-semibold text-sm px-6 py-3 shadow-[0_6px_18px_rgba(184,29,36,0.28)] transition-[transform,background-color] duration-fast ease-standard"
                >
                  <span>Shop {formattedCtaTitle}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
