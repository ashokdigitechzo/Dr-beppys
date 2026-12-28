"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { AdBannerItem } from "@/lib/ad-banners";

interface AdBannerSlotProps {
  banners: AdBannerItem[];
}

/**
 * Renders promotional ad banner(s) matching the 1700x501 (~3.39:1) aspect ratio
 * cleanly on both mobile and desktop. When more than 1 banner is active in a slot,
 * slides right-to-left over 1 second every 3 seconds.
 */
export const AdBannerSlot: React.FC<AdBannerSlotProps> = ({ banners }) => {
  const [current, setCurrent] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  const count = banners.length;
  const safeCurrent = count > 0 ? current % count : 0;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setCurrent((curr) => {
        setPrev(curr % count);
        return (curr + 1) % count;
      });
    }, 3000);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  if (count === 0) return null;

  return (
    <section
      aria-label="Promotional Advertisement"
      className="relative z-10 w-full border-b border-[#E8E1D3] bg-[#FAF6EE]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative max-w-[1440px] mx-auto w-full h-[115px] sm:h-[200px] lg:h-[260px] xl:h-[290px] overflow-hidden bg-[#FAF6EE]">
          {banners.map((banner, idx) => {
            const isCurrent = idx === safeCurrent;
            const isPrev = prev !== null && idx === prev && idx !== safeCurrent;

            let transformClass = "translate-x-full";
            let zClass = "z-0";
            let transitionClass = "transition-none";

            if (isCurrent) {
              transformClass = "translate-x-0";
              zClass = "z-[2]";
              transitionClass =
                prev === null ? "transition-none" : "transition-transform duration-[1000ms] ease-in-out";
            } else if (isPrev) {
              transformClass = "-translate-x-full";
              zClass = "z-[1]";
              transitionClass = "transition-transform duration-[1000ms] ease-in-out";
            }

            const fitClass = banner.fitMode === "contain" ? "object-contain" : "object-cover";
            const posStyle = {
              objectPosition: `${banner.focusX ?? 50}% ${banner.focusY ?? 50}%`,
            };

            const content = (
              <div className="relative w-full h-full">
                {banner.mobileImage ? (
                  <>
                    <Image
                      src={banner.mobileImage}
                      alt={banner.title}
                      fill
                      className={`${fitClass} sm:hidden`}
                      style={posStyle}
                      sizes="100vw"
                    />
                    <Image
                      src={banner.image}
                      alt={banner.title}
                      fill
                      className={`hidden sm:block ${fitClass}`}
                      style={posStyle}
                      sizes="(min-width: 1440px) 1440px, 100vw"
                    />
                  </>
                ) : (
                  <Image
                    src={banner.image}
                    alt={banner.title}
                    fill
                    className={fitClass}
                    style={posStyle}
                    sizes="(min-width: 1440px) 1440px, 100vw"
                  />
                )}
              </div>
            );

            return (
              <div
                key={banner.id}
                aria-hidden={!isCurrent}
                className={`absolute inset-0 will-change-transform ${transformClass} ${zClass} ${transitionClass}`}
              >
                {banner.href ? (
                  <Link href={banner.href} className="block w-full h-full" tabIndex={isCurrent ? 0 : -1}>
                    {content}
                  </Link>
                ) : (
                  content
                )}
              </div>
            );
          })}

          {count > 1 && (
            <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 rounded-full bg-black/35 backdrop-blur-sm px-2.5 py-1">
              {banners.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  aria-label={`Show ad banner ${idx + 1}`}
                  onClick={() => {
                    if (idx === safeCurrent) return;
                    setPrev(safeCurrent);
                    setCurrent(idx);
                  }}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === safeCurrent ? "w-5 bg-white" : "w-2 bg-white/55 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
    </section>
  );
};
