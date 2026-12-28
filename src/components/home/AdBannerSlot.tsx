"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { isGifMedia, isVideoMedia, type AdBannerItem } from "@/lib/ad-banners";

interface AdBannerSlotProps {
  banners: AdBannerItem[];
}

/**
 * Renders promotional ad banner(s) matching the 1460x290 ratio on both mobile and desktop.
 * - Static images advance every 3 seconds (sliding right-to-left over 1 second).
 * - Silent autoplay videos & GIFs play 2 full times before sliding to the next ad banner.
 */
export const AdBannerSlot: React.FC<AdBannerSlotProps> = ({ banners }) => {
  const [current, setCurrent] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [videoPlaysCompleted, setVideoPlaysCompleted] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const count = banners.length;
  const safeCurrent = count > 0 ? current % count : 0;
  const activeBanner = count > 0 ? banners[safeCurrent] : null;
  const activeIsVideo = Boolean(activeBanner && isVideoMedia(activeBanner.image));
  const activeIsGif = Boolean(activeBanner && isGifMedia(activeBanner.image));

  const advanceSlide = useCallback(() => {
    if (count <= 1) return;
    setVideoPlaysCompleted(0);
    setCurrent((curr) => {
      const currIdx = curr % count;
      setPrev(currIdx);
      return (currIdx + 1) % count;
    });
  }, [count]);

  // Timer for static images (3s) and GIFs (2 full loops)
  useEffect(() => {
    if (count <= 1 || paused || !activeBanner || activeIsVideo) return;
    const waitMs = activeIsGif ? (activeBanner.gifDurationMs || 3000) * 2 : 3000;
    const timer = window.setTimeout(advanceSlide, waitMs);
    return () => window.clearTimeout(timer);
  }, [count, paused, activeBanner, activeIsVideo, activeIsGif, safeCurrent, advanceSlide]);

  // Ensure active silent video starts from 0 and plays without prompt
  useEffect(() => {
    if (!activeIsVideo) return;
    const vid = videoRefs.current[safeCurrent];
    if (!vid) return;
    vid.muted = true;
    vid.currentTime = 0;
    vid.play().catch(() => {});
  }, [safeCurrent, activeIsVideo]);

  if (count === 0) return null;

  return (
    <section
      aria-label="Promotional Advertisement"
      className="relative z-10 w-full border-b border-[#E8E1D3] bg-[#FAF6EE]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative max-w-[1460px] mx-auto w-full aspect-[1460/290] overflow-hidden bg-[#FAF6EE]">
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
          const bannerIsVideo = isVideoMedia(banner.image);
          const bannerIsGif = isGifMedia(banner.image);

          const content = (
            <div className="relative w-full h-full">
              {bannerIsVideo ? (
                <video
                  ref={(el) => {
                    videoRefs.current[idx] = el;
                  }}
                  src={banner.image}
                  autoPlay
                  muted
                  playsInline
                  loop={count === 1}
                  preload="auto"
                  aria-label={banner.title}
                  onEnded={(e) => {
                    if (count <= 1 || !isCurrent) return;
                    if (videoPlaysCompleted < 1) {
                      setVideoPlaysCompleted(1);
                      const vid = e.currentTarget;
                      vid.currentTime = 0;
                      vid.play().catch(() => {});
                    } else {
                      advanceSlide();
                    }
                  }}
                  className={`w-full h-full ${fitClass}`}
                  style={posStyle}
                />
              ) : banner.mobileImage ? (
                <>
                  <Image
                    src={banner.mobileImage}
                    alt={banner.title}
                    fill
                    unoptimized={isGifMedia(banner.mobileImage)}
                    className={`${fitClass} sm:hidden`}
                    style={posStyle}
                    sizes="100vw"
                  />
                  <Image
                    src={banner.image}
                    alt={banner.title}
                    fill
                    unoptimized={bannerIsGif}
                    className={`hidden sm:block ${fitClass}`}
                    style={posStyle}
                    sizes="(min-width: 1460px) 1460px, 100vw"
                  />
                </>
              ) : (
                <Image
                  src={banner.image}
                  alt={banner.title}
                  fill
                  unoptimized={bannerIsGif}
                  className={fitClass}
                  style={posStyle}
                  sizes="(min-width: 1460px) 1460px, 100vw"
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
      </div>
    </section>
  );
};
