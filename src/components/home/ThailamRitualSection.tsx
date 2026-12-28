"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Droplet, Leaf, Sparkles } from "lucide-react";
import { SectionLeafBackdrop } from "@/components/motion/SectionLeafBackdrop";

const THAILAM_FRAMES = [
  "/images/drbeepys/ritual-thailam-1.jpg",
  "/images/drbeepys/ritual-thailam-2.jpg",
  "/images/drbeepys/ritual-thailam-3.jpg",
  "/images/drbeepys/ritual-thailam-4.jpg",
];

const THAILAM_FEATURES = [
  {
    title: "8 Herbal Blend",
    icon: Leaf,
    threshold: 0.08,
  },
  {
    title: "Temple Massage Ritual",
    icon: Droplet,
    threshold: 0.36,
  },
  {
    title: "Calming Aroma",
    icon: Sparkles,
    threshold: 0.66,
  },
];

function spawnLeavesFromFeature(container: HTMLDivElement) {
  const count = 5;
  for (let i = 0; i < count; i++) {
    const leaf = document.createElement("span");
    leaf.className = "ritual-text-leaf";

    const startX = 12 + Math.random() * 76;
    const startY = 18 + Math.random() * 54;
    const dx = (Math.random() - 0.35) * 90;
    const lift = -(14 + Math.random() * 20);
    const dy = 48 + Math.random() * 64;
    const rot0 = (Math.random() - 0.5) * 55;
    const rot1 = rot0 + (Math.random() > 0.5 ? 1 : -1) * (50 + Math.random() * 85);
    const sc = 0.78 + Math.random() * 0.38;
    const dur = 1450 + Math.round(Math.random() * 650);
    const delay = i * 75;

    leaf.style.left = `${startX.toFixed(1)}%`;
    leaf.style.top = `${startY.toFixed(1)}%`;
    leaf.style.animationDelay = `${delay}ms`;
    leaf.style.setProperty("--dx", `${dx.toFixed(1)}px`);
    leaf.style.setProperty("--lift", `${lift.toFixed(1)}px`);
    leaf.style.setProperty("--dy", `${dy.toFixed(1)}px`);
    leaf.style.setProperty("--rot0", `${rot0.toFixed(1)}deg`);
    leaf.style.setProperty("--rot1", `${rot1.toFixed(1)}deg`);
    leaf.style.setProperty("--sc", sc.toFixed(2));
    leaf.style.setProperty("--dur", `${dur}ms`);

    const img = document.createElement("img");
    img.src =
      i % 3 === 1
        ? "/images/drbeepys/hero-leaves-cluster.png"
        : "/images/drbeepys/hero-leaf-single.png";
    img.alt = "";
    img.width = i % 3 === 1 ? 26 : 22;
    img.height = 20;
    img.style.display = "block";
    img.style.width = i % 3 === 1 ? "26px" : "22px";
    img.style.height = "auto";
    img.style.filter = "drop-shadow(0 2px 4px rgba(15, 50, 18, 0.28))";
    leaf.appendChild(img);

    container.appendChild(leaf);

    const cleanup = () => leaf.remove();
    leaf.addEventListener("animationend", cleanup, { once: true });
    window.setTimeout(cleanup, dur + delay + 200);
  }
}

export const ThailamRitualSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const leafLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prevRevealedRef = useRef<boolean[]>([false, false, false]);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMq = () => setReducedMotion(mq.matches);
    updateMq();
    mq.addEventListener("change", updateMq);

    let raf = 0;
    const measure = () => {
      raf = 0;
      const el = sectionRef.current;
      const stickyEl = stickyRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const stickyOffset =
        window.innerWidth >= 1024 ? 98 : window.innerWidth >= 640 ? 94 : 84;
      const fallbackHeight =
        window.innerWidth >= 1024
          ? Math.max(560, Math.min(820, window.innerHeight - stickyOffset))
          : Math.max(500, window.innerHeight - stickyOffset);
      const stickyHeight = stickyEl?.offsetHeight || fallbackHeight;
      const totalScrollable = Math.max(1, el.offsetHeight - stickyHeight);
      const raw = (stickyOffset - rect.top) / totalScrollable;
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      mq.removeEventListener("change", updateMq);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const revealedMask = THAILAM_FEATURES.reduce(
    (mask, b, idx) => (reducedMotion || progress >= b.threshold ? mask | (1 << idx) : mask),
    0
  );

  useEffect(() => {
    if (reducedMotion) return;
    THAILAM_FEATURES.forEach((_, idx) => {
      const isShown = Boolean(revealedMask & (1 << idx));
      if (isShown && !prevRevealedRef.current[idx]) {
        const layer = leafLayerRefs.current[idx];
        if (layer) spawnLeavesFromFeature(layer);
      }
      prevRevealedRef.current[idx] = isShown;
    });
  }, [revealedMask, reducedMotion]);

  const effectiveProgress = reducedMotion ? 0.65 : progress;
  const activeFrame = Math.min(
    THAILAM_FRAMES.length - 1,
    Math.max(0, Math.floor(effectiveProgress * THAILAM_FRAMES.length))
  );

  return (
    <section
      ref={sectionRef}
      aria-label="8 Herbs Thailam Head & Temple Ritual"
      className="relative w-full bg-[#FAF6EE] border-b border-[#E8E1D3] h-[210vh] lg:h-[165vh] font-featured-sans"
    >
      <div
        ref={stickyRef}
        className="sticky top-[84px] sm:top-[94px] lg:top-[98px] z-[5] h-[calc(100dvh-84px)] sm:h-[calc(100dvh-94px)] lg:h-[calc(100vh-98px)] lg:min-h-[560px] lg:max-h-[820px] w-full flex flex-col lg:flex-row lg:items-center overflow-hidden"
      >
        <SectionLeafBackdrop side="left" />

        {/* Mobile-Only Centered Section Header */}
        <div className="lg:hidden w-full text-center px-4 pt-2.5 pb-1.5 flex flex-col items-center shrink-0">
          <div className="inline-flex items-center gap-2 mb-0.5">
            <span className="w-6 h-[1.5px] bg-[#9A742B]" aria-hidden="true" />
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A742B]">
              SIGNATURE BOTANICAL RITUAL
            </span>
            <span className="w-6 h-[1.5px] bg-[#9A742B]" aria-hidden="true" />
          </div>
          <h2 className="font-featured-serif text-[26px] sm:text-4xl font-bold text-[#164A18] tracking-[-0.02em] leading-[1.08]">
            8 HERBS THAILAM
          </h2>
        </div>

        <div className="w-full flex flex-col lg:contents flex-1 min-h-0">
          {/* Left-Side Portrait Sequence (edge-feathered seamlessly on the right into cream background) */}
          <div className="relative w-full flex-1 min-h-[280px] sm:min-h-[340px] lg:flex-none lg:min-h-0 lg:h-full lg:w-[50%] lg:absolute lg:inset-y-0 lg:left-0 order-1 select-none pointer-events-none lg:[mask-image:linear-gradient(to_left,transparent_0%,black_20%,black_100%)] lg:[-webkit-mask-image:linear-gradient(to_left,transparent_0%,black_20%,black_100%)]">
            {THAILAM_FRAMES.map((src, i) => {
              const isVisible = i === 0 || i <= activeFrame;
              const isActive = i === activeFrame;
              return (
                <Image
                  key={src}
                  src={src}
                  alt={
                    i === 0
                      ? "Woman applying 8 Herbs Thailam gently to her forehead and temples"
                      : ""
                  }
                  fill
                  priority
                  aria-hidden={!isActive}
                  className="object-cover object-top saturate-[0.9] contrast-[0.97] brightness-[0.99] transition-opacity duration-200 ease-out"
                  style={{ opacity: isVisible ? 1 : 0, zIndex: i + 1 }}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                />
              );
            })}

            {/* Soft edge feathers so portrait blends naturally without any box */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#FAF6EE]/80 to-transparent"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#FAF6EE]/85 to-transparent"
            />
            <div
              aria-hidden="true"
              className="lg:hidden absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#FAF6EE] via-[#FAF6EE]/70 to-transparent"
            />
          </div>

          {/* Right-Center Content + Far-Right Animated Thailam Bottle Container */}
          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-8 pt-1.5 pb-16 sm:pb-6 lg:py-0 shrink-0 order-2">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-5">
            <div className="w-full lg:w-[37%] lg:ml-[42%] flex flex-col justify-center items-center text-center lg:items-start lg:text-left">
              <div className="hidden lg:inline-flex items-center gap-2.5 mb-2">
                <span className="w-7 h-[1.5px] bg-[#9A742B]" aria-hidden="true" />
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#9A742B]">
                  SIGNATURE BOTANICAL RITUAL
                </span>
              </div>

              <h2 className="hidden lg:block font-featured-serif text-4xl sm:text-5xl lg:text-[42px] xl:text-[46px] font-bold text-[#164A18] tracking-[-0.02em] leading-[1.08] mb-2">
                8 HERBS THAILAM
              </h2>

              <p className="font-featured-sans font-bold text-sm sm:text-lg text-[#1E1916] mb-1.5 sm:mb-2">
                Soothing Herbal Care for Head &amp; Temples
              </p>

              <p className="text-xs sm:text-[15px] text-[#3D352E] leading-relaxed mb-4 sm:mb-6 max-w-md">
                Crafted with 8 traditional herbs in a calm botanical blend. Ideal for gentle
                forehead and temple massage rituals.
              </p>

              {/* 3 Circular Feature Badges with scroll reveal & leaf shedding */}
              <div className="grid grid-cols-3 gap-3 sm:gap-5 w-full max-w-md mb-4 sm:mb-7">
                {THAILAM_FEATURES.map((feat, idx) => {
                  const isShown = Boolean(revealedMask & (1 << idx));
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      className={`relative flex flex-col items-center text-center gap-1.5 sm:gap-2 transition-all duration-500 ease-out ${
                        isShown ? "opacity-100 translate-y-0" : "opacity-20 translate-y-2"
                      }`}
                    >
                      <div
                        ref={(node) => {
                          leafLayerRefs.current[idx] = node;
                        }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 overflow-visible z-20"
                      />

                      <span className="relative w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center shrink-0">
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
                            opacity="0.85"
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
                        <Icon className="relative z-10 w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#1C4A19]" aria-hidden="true" />
                      </span>
                      <span className="text-[11px] sm:text-[13px] font-semibold text-[#1E1916] leading-snug">
                        {feat.title}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-center lg:justify-start gap-4">
                <Link
                  href="/product/dhivyam-8-herbs-thailam"
                  className="btn-shine inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#B81D24] hover:bg-[#96141A] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold shadow-[0_6px_18px_rgba(184,29,36,0.28)] transition-[transform,background-color] duration-fast ease-standard group"
                >
                  <span>Shop 8 Herbs Thailam</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-fast ease-standard [@media(hover:hover)]:group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            {/* Far-Right: Transparent Thailam Bottle PNG + Continuous Golden-Herbal Oil Swirl & Orbiting Leaves (desktop) */}
            <div className="hidden lg:flex relative w-full lg:w-[21%] items-center justify-center">
              <div
                className="relative w-[225px] xl:w-[245px] h-[400px] flex items-center justify-center"
                style={{
                  transform: reducedMotion
                    ? undefined
                    : `translate3d(0, ${(28 - effectiveProgress * 48).toFixed(1)}px, 0)`,
                  transition: "transform 140ms ease-out",
                }}
              >
                {/* Soft golden-amber & herbal aura behind bottle */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(197,155,39,0.28)_0%,rgba(76,175,80,0.14)_52%,transparent_76%)] blur-xl"
                />

                {/* BACK layer (z-[5]) of golden-herbal oil ribbons passing BEHIND bottle */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 240 360"
                  className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-[5] comb-liquid-back"
                >
                  <defs>
                    <linearGradient id="thailam-oil-back-grad" x1="0%" y1="50%" x2="100%" y2="50%">
                      <stop offset="0%" stopColor="#9E7B1B" stopOpacity="0" />
                      <stop offset="30%" stopColor="#C59B27" stopOpacity="0.62" />
                      <stop offset="68%" stopColor="#6BA32D" stopOpacity="0.48" />
                      <stop offset="100%" stopColor="#9E7B1B" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M28,284 C74,250 150,244 210,202 C162,218 82,224 28,284 Z"
                    fill="url(#thailam-oil-back-grad)"
                  />
                  <path
                    d="M30,164 C78,130 152,126 208,86 C160,104 82,108 30,164 Z"
                    fill="url(#thailam-oil-back-grad)"
                  />
                </svg>

                {/* Transparent Thailam Bottle PNG (z-[10]) */}
                <div className="relative z-[10] w-[124px] xl:w-[138px] aspect-[652/1495] comb-product-spin">
                  <Image
                    src="/images/drbeepys/thailam-bottle-hero.png"
                    alt="Dr Beppy's 8 Herbs Thailam"
                    fill
                    className="object-contain drop-shadow-[0_20px_30px_rgba(30,25,22,0.24)]"
                    sizes="(min-width: 1280px) 138px, 124px"
                  />
                </div>

                {/* FRONT layer (z-[20]) of glossy golden-herbal oil essence & droplets flowing IN FRONT of bottle */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 240 360"
                  className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-[20] comb-liquid-front drop-shadow-[0_4px_12px_rgba(197,155,39,0.45)]"
                >
                  <defs>
                    <linearGradient id="thailam-oil-front-grad" x1="100%" y1="50%" x2="0%" y2="50%">
                      <stop offset="0%" stopColor="#9E7B1B" stopOpacity="0" />
                      <stop offset="22%" stopColor="#C59B27" stopOpacity="0.88" />
                      <stop offset="52%" stopColor="#F3DC8A" stopOpacity="0.94" />
                      <stop offset="78%" stopColor="#82A83B" stopOpacity="0.78" />
                      <stop offset="100%" stopColor="#2E6B34" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="thailam-oil-sheen" x1="100%" y1="50%" x2="0%" y2="50%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                      <stop offset="50%" stopColor="#FFF8DC" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                    </linearGradient>
                    <radialGradient id="thailam-droplet-grad" cx="35%" cy="30%" r="65%">
                      <stop offset="0%" stopColor="#FFFBE6" />
                      <stop offset="45%" stopColor="#E6BE4A" />
                      <stop offset="100%" stopColor="#8A6612" />
                    </radialGradient>
                  </defs>

                  <path
                    d="M212,324 C172,306 94,306 28,284 C76,320 158,320 212,324 Z"
                    fill="url(#thailam-oil-front-grad)"
                  />
                  <path
                    d="M196,318 C152,308 92,308 44,290"
                    fill="none"
                    stroke="url(#thailam-oil-sheen)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />

                  <path
                    d="M210,202 C166,184 92,186 30,164 C78,200 158,198 210,202 Z"
                    fill="url(#thailam-oil-front-grad)"
                  />
                  <path
                    d="M194,196 C148,186 94,188 46,170"
                    fill="none"
                    stroke="url(#thailam-oil-sheen)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />

                  <path
                    d="M208,86 C168,66 102,64 44,36 C88,76 156,78 208,86 Z"
                    fill="url(#thailam-oil-front-grad)"
                  />
                  <path
                    d="M192,80 C152,68 104,66 58,44"
                    fill="none"
                    stroke="url(#thailam-oil-sheen)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />

                  {/* Golden herbal oil droplets */}
                  <circle cx="52" cy="272" r="3.5" fill="url(#thailam-droplet-grad)" opacity="0.92" />
                  <circle cx="188" cy="222" r="2.8" fill="url(#thailam-droplet-grad)" opacity="0.88" />
                  <circle cx="48" cy="148" r="3.2" fill="url(#thailam-droplet-grad)" opacity="0.9" />
                  <circle cx="184" cy="102" r="2.8" fill="url(#thailam-droplet-grad)" opacity="0.88" />
                </svg>

                {/* Continuous orbiting real herbal leaves passing IN FRONT and BEHIND the bottle */}
                {!reducedMotion && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <span
                        key={idx}
                        className={`comb-orbit-leaf comb-orbit-leaf-${idx}`}
                      >
                        <Image
                          src={
                            idx % 2 === 0
                              ? "/images/drbeepys/hero-leaves-cluster.png"
                              : "/images/drbeepys/hero-leaf-single.png"
                          }
                          alt=""
                          width={idx % 2 === 0 ? 36 : 26}
                          height={idx % 2 === 0 ? 30 : 22}
                          className="h-auto drop-shadow-[0_4px_8px_rgba(14,59,22,0.34)]"
                        />
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
