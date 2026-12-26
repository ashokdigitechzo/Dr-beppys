"use client";

import React, { useCallback, useEffect, useId, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Star } from "lucide-react";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { Button, useFlashState, type ButtonState } from "@/components/ui/Button";
import { WishlistHeart } from "@/components/ui/WishlistHeart";

/** True when the store reports the product as unavailable. */
export function isProductOutOfStock(product: Pick<Product, "stock" | "inStock">): boolean {
  return (typeof product.stock === "number" && product.stock <= 0) || product.inStock === false;
}

/**
 * Shared add-to-cart button state for cards, the product page, its sticky bar and quick view.
 * The button only flashes "success" when the cart line really grew after the click
 * (addToCart may refuse or cap the add for stock reasons, and then shows its own warning toast).
 */
export function useAddToCartFeedback(productId: string | undefined, selectedWeight?: string, ms = 1500) {
  const { cart } = useCart();
  const [state, flash] = useFlashState(ms);
  const lineQty = cart
    .filter(
      (item) =>
        item.product.id === productId &&
        (!selectedWeight || (item.selectedWeight || item.product.weight || "Standard") === selectedWeight)
    )
    .reduce((sum, item) => sum + item.quantity, 0);

  const attempt = useRef<{ before: number; at: number } | null>(null);

  useEffect(() => {
    const a = attempt.current;
    if (a && lineQty > a.before && Date.now() - a.at < 2000) {
      attempt.current = null;
      flash();
    }
  }, [lineQty, flash]);

  /** Call right before addToCart(). */
  const markAttempt = useCallback(() => {
    attempt.current = { before: lineQty, at: Date.now() };
  }, [lineQty]);

  return { state: state as ButtonState, lineQty, markAttempt };
}

/**
 * Compact text for the small corner badge: a long offer text ("60% INTRODUCTORY OFFER") would run into the
 * quick-view and wishlist buttons, so it shows "60% OFF"; the full offer text stays under the product name.
 */
export function shortOfferBadge(text: string): string {
  const pct = text.match(/(\d{1,3})\s*%/);
  return pct ? `${pct[1]}% OFF` : text;
}

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, priority = false }) => {
  const { addToCart } = useCart();
  const reasonId = useId();
  const { state, lineQty, markAttempt } = useAddToCartFeedback(product.id);

  const displayedTitle = product.displayName || product.name;
  const isOutOfStock = isProductOutOfStock(product);
  const hasConfirmedMrp = product.mrp !== undefined && product.mrp > product.price;
  const badgeSource = product.offerBadge || product.offerLabel;

  return (
    <div
      className={[
        "group relative bg-white rounded-2xl border border-[#ECE6DA] p-3 shadow-[0_4px_18px_rgba(30,25,22,0.05)] flex flex-col overflow-hidden font-featured-sans",
        "transition-[transform,box-shadow,border-color] duration-fast ease-standard",
        "[@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-card-hover [@media(hover:hover)]:hover:border-[#C59B27]/70",
        "[@media(hover:none)]:active:scale-[0.98] [@media(hover:none)]:active:duration-instant",
        "has-[a[data-card-link]:focus-visible]:ring-2 has-[a[data-card-link]:focus-visible]:ring-[#C59B27] has-[a[data-card-link]:focus-visible]:ring-offset-2",
      ].join(" ")}
    >
      {/* Image Box */}
      <div data-cursor="view" className="card-media relative aspect-[4/3] w-full rounded-xl bg-[#FAF8F4] overflow-hidden">
        {isOutOfStock ? (
          <div className="absolute top-2.5 left-2.5 z-10 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide bg-stone-700/90 text-white shadow-sm">
            Out of stock
          </div>
        ) : badgeSource ? (
          <div
            className="absolute top-2.5 left-2.5 z-10 max-w-[calc(100%-4.25rem)] truncate px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide bg-[#B81D24] text-white shadow-sm"
            title={badgeSource}
          >
            {shortOfferBadge(badgeSource)}
          </div>
        ) : null}

        <Image
          src={product.image}
          alt={displayedTitle}
          fill
          priority={priority}
          className={`object-cover object-center transition-transform duration-base ease-standard [@media(hover:hover)]:group-hover:scale-[1.03] ${
            isOutOfStock ? "opacity-60 grayscale-[30%]" : ""
          }`}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
        />

        <div className="absolute top-2.5 right-2.5 z-20">
          <WishlistHeart
            productId={product.id}
            productName={displayedTitle}
            productImage={product.image}
            size="sm"
            className="!w-8 !h-8 !bg-white/95 !border-stone-200/80 shadow-sm [&_svg]:!w-4 [&_svg]:!h-4 before:absolute before:-inset-1.5 before:content-['']"
          />
        </div>
      </div>

      {/* Card Body */}
      <div className="pt-3 pb-0.5 px-0.5 flex-1 flex flex-col justify-between items-center text-center bg-white">
        <div className="w-full flex flex-col items-center">
          {product.reviewCount > 0 && (
            <div className="flex items-center justify-center gap-1.5 mb-1.5">
              <div className="flex items-center gap-0.5" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-3.5 h-3.5 ${
                      s <= Math.round(product.rating)
                        ? "fill-[#F59E0B] text-[#F59E0B]"
                        : "text-stone-200 fill-stone-200"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-[#66584E] tabular-nums">
                {product.rating.toFixed(1)} (
                {product.reviewCount >= 1000
                  ? `${(product.reviewCount / 1000).toFixed(1).replace(/\.0$/, "")}K`
                  : product.reviewCount}
                )
              </span>
            </div>
          )}
          {/* Stretched link: the whole card is one keyboard stop that opens the product page */}
          <Link
            href={`/product/${product.slug}`}
            data-card-link
            className="after:absolute after:inset-0 after:z-[1] after:content-['']"
          >
            <h3 className="font-featured-sans font-bold text-[15px] text-center text-[#1E1916] group-hover:text-[#B81D24] transition-colors duration-fast line-clamp-2 leading-snug min-h-[2.625rem]">
              {displayedTitle}
            </h3>
          </Link>
        </div>

        <div className="mt-2.5 w-full">
          <div className="flex items-baseline justify-center gap-2 mb-3">
            <span className="font-featured-sans tabular-nums font-bold text-xl text-[#1E1916] tracking-tight">
              ₹{product.price}
            </span>
            {hasConfirmedMrp && (
              <span className="font-featured-sans tabular-nums text-sm font-medium text-[#9CA3AF] line-through">
                ₹{product.mrp}
              </span>
            )}
          </div>

          {isOutOfStock ? (
            <>
              <Button
                variant="secondary"
                size="md"
                fullWidth
                aria-disabled="true"
                aria-describedby={reasonId}
                onClick={(e) => e.preventDefault()}
                className="relative z-10 !rounded-xl !text-[13px] !font-semibold !min-h-[42px] opacity-60 cursor-not-allowed active:!scale-100"
                aria-label={`Add ${displayedTitle} to Cart`}
              >
                Add to Cart
              </Button>
              <p id={reasonId} className="mt-1.5 text-xs font-semibold text-stone-500 text-center">
                Out of stock
              </p>
            </>
          ) : (
            <Button
              variant="primary"
              size="md"
              fullWidth
              state={state}
              successLabel="Added"
              icon={<ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                markAttempt();
                addToCart(product, 1, undefined, e);
              }}
              className="relative z-10 !rounded-xl !text-[13px] !font-semibold !min-h-[42px] !bg-[#B81D24] hover:!bg-[#96141A]"
              aria-label={
                state === "success"
                  ? `Added ${displayedTitle} to cart`
                  : lineQty > 0
                  ? `Add another ${displayedTitle} to cart, ${lineQty} in cart`
                  : `Add ${displayedTitle} to Cart`
              }
            >
              {lineQty > 0 ? `Add More (${lineQty})` : "Add to Cart"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
