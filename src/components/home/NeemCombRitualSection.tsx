"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Droplet, Leaf, Sparkles } from "lucide-react";
import { SectionLeafBackdrop } from "@/components/motion/SectionLeafBackdrop";

const COMB_FRAMES = [
  "/images/drbeepys/ritual-comb-1.jpg",
  "/images/drbeepys/ritual-comb-2.jpg",
  "/images/drbeepys/ritual-comb-3.jpg",
  "/images/drbeepys/ritual-comb-4.jpg",
];

const BENEFITS = [
  {
    title: "Exquisite Bamboo",
    icon: Leaf,
    threshold: 0.08,
  },
  {
    title: "Deep Combing",
    icon: Sparkles,
    threshold: 0.36,
  },
  {
    title: "Coconut Oil Friendly",
    icon: Droplet,
    threshold: 0.66,
  },
];

function spawnLeavesFromText(container: HTMLDivElement) {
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

export const NeemCombRitualSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const leafLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prevRevealedRef = useRef<boolean[]>([false, false, false, false]);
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

  const revealedMask = BENEFITS.reduce(
    (mask, b, idx) => (reducedMotion || progress >= b.threshold ? mask | (1 << idx) : mask),
    0
  );

  // Trigger realistic leaf shedding directly from each benefit text row the moment it reveals
  useEffect(() => {
    if (reducedMotion) return;
    BENEFITS.forEach((_, idx) => {
      const isShown = Boolean(revealedMask & (1 << idx));
      if (isShown && !prevRevealedRef.current[idx]) {
        const layer = leafLayerRefs.current[idx];
        if (layer) spawnLeavesFromText(layer);
      }
      prevRevealedRef.current[idx] = isShown;
    });
  }, [revealedMask, reducedMotion]);

  const effectiveProgress = reducedMotion ? 0.65 : progress;
  const activeFrame = Math.min(
    COMB_FRAMES.length - 1,
    Math.max(0, Math.floor(effectiveProgress * COMB_FRAMES.length))
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Neem Wood Comb Hair Care Ritual"
      className="relative w-full bg-[#FAF6EE] border-b border-[#E8E1D3] h-[210vh] lg:h-[165vh] font-featured-sans"
    >
      {/* Shared SVG gradients for realistic neem leaves */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <linearGradient id="ritual-leaf-grad-a" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1B5E20" />
            <stop offset="55%" stopColor="#2E7D32" />
            <stop offset="100%" stopColor="#0E3B16" />
          </linearGradient>
          <linearGradient id="ritual-leaf-grad-b" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#256E2A" />
            <stop offset="55%" stopColor="#439441" />
            <stop offset="100%" stopColor="#144D1E" />
          </linearGradient>
        </defs>
      </svg>

      <div
        ref={stickyRef}
        className="sticky top-[84px] sm:top-[94px] lg:top-[98px] z-[5] h-[calc(100dvh-84px)] sm:h-[calc(100dvh-94px)] lg:h-[calc(100vh-98px)] lg:min-h-[560px] lg:max-h-[820px] w-full flex flex-col lg:flex-row lg:items-center overflow-hidden"
      >
        <SectionLeafBackdrop side="right" />
        {/* Mobile-Only Centered Section Header */}
        <div className="lg:hidden w-full text-center px-4 pt-2.5 pb-1.5 flex flex-col items-center shrink-0">
          <div className="inline-flex items-center gap-2 mb-0.5">
            <span className="w-6 h-[1.5px] bg-[#9A742B]" aria-hidden="true" />
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A742B]">
              SIGNATURE CRAFTSMANSHIP
            </span>
            <span className="w-6 h-[1.5px] bg-[#9A742B]" aria-hidden="true" />
          </div>
          <h2 className="font-featured-serif text-[26px] sm:text-4xl font-bold text-[#164A18] tracking-[-0.02em] leading-[1.08]">
            NEEM WOOD COMB
          </h2>
        </div>

        <div className="w-full flex flex-col lg:contents flex-1 min-h-0">
        {/* Right-Side Natural-Tone Portrait Sequence (right below title on mobile; right-side edge-feathered on desktop) */}
        <div className="relative w-full flex-1 min-h-[280px] sm:min-h-[340px] lg:flex-none lg:min-h-0 lg:h-full lg:w-[54%] lg:absolute lg:inset-y-0 lg:right-0 order-1 lg:order-3 select-none pointer-events-none lg:[mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_100%)] lg:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_100%)]">
          {COMB_FRAMES.map((src, i) => {
            const isActive = i === activeFrame;
            return (
              <Image
                key={src}
                src={src}
                alt={i === 0 ? "Woman joyfully combing her long hair from top to bottom with a pure neem wood comb" : ""}
                fill
                priority
                aria-hidden={!isActive}
                className="object-cover object-top saturate-[0.86] contrast-[0.96] brightness-[0.99] sepia-[0.04]"
                style={{ opacity: isActive ? 1 : 0, zIndex: isActive ? 2 : 1 }}
                sizes="(min-width: 1024px) 54vw, 100vw"
              />
            );
          })}

          {/* Soft vertical edge feather only at top/bottom so face & kurti stay 100% vivid */}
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
            className="lg:hidden absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#FAF6EE] via-[#FAF6EE]/70 to-transparent"
          />
        </div>

        {/* Left & Center Content Container (below girl animation on mobile; left/center on desktop) */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-8 pt-1.5 pb-16 sm:pb-6 lg:py-0 shrink-0 order-2">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-5">
            {/* Far-Left: Rotating Straight Comb PNG + Front/Back 3D Green Wave & Orbiting Neem Leaves (desktop only) */}
            <div className="hidden lg:flex relative w-full lg:w-[21%] items-center justify-center py-4 lg:py-0 order-2 lg:order-1">
              <div
                className="relative w-[220px] sm:w-[240px] lg:w-[225px] xl:w-[245px] h-[330px] sm:h-[370px] lg:h-[420px] flex items-center justify-center"
                style={{
                  transform: reducedMotion
                    ? undefined
                    : `translate3d(0, ${(32 - effectiveProgress * 54).toFixed(1)}px, 0)`,
                  transition: "transform 140ms ease-out",
                }}
              >
                {/* Soft botanical green radial aura behind comb */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(76,175,80,0.26)_0%,rgba(46,107,52,0.10)_52%,transparent_76%)] blur-xl"
                />

                {/* BACK layer (z-[5]) of the flowing green liquid wrapping BEHIND the comb */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 240 360"
                  className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-[5] comb-liquid-back"
                >
                  <defs>
                    <linearGradient id="comb-liquid-back-grad" x1="0%" y1="50%" x2="100%" y2="50%">
                      <stop offset="0%" stopColor="#1B5E20" stopOpacity="0" />
                      <stop offset="28%" stopColor="#256D29" stopOpacity="0.62" />
                      <stop offset="65%" stopColor="#4CAF50" stopOpacity="0.56" />
                      <stop offset="100%" stopColor="#1B5E20" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {/* Smooth organic fluid ribbons passing behind comb */}
                  <path
                    d="M26,282 C72,248 148,244 212,202 C164,218 82,222 26,282 Z"
                    fill="url(#comb-liquid-back-grad)"
                  />
                  <path
                    d="M28,162 C76,128 152,126 210,84 C162,102 80,106 28,162 Z"
                    fill="url(#comb-liquid-back-grad)"
                  />
                </svg>

                {/* Transparent Straight Full-Handle Neem Wood Comb PNG (z-[10]) */}
                <div className="relative z-[10] w-[124px] sm:w-[136px] lg:w-[128px] xl:w-[140px] aspect-[474/1584] comb-product-spin">
                  <Image
                    src="/images/drbeepys/neem-comb-hero.png"
                    alt="Dr Beppy's Pure Neem Wood Comb"
                    fill
                    className="object-contain drop-shadow-[0_18px_28px_rgba(30,25,22,0.22)]"
                    sizes="(min-width: 1280px) 140px, 128px"
                  />
                </div>

                {/* FRONT layer (z-[20]) of the glossy green liquid essence flowing IN FRONT of the comb */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 240 360"
                  className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-[20] comb-liquid-front drop-shadow-[0_4px_12px_rgba(46,125,50,0.42)]"
                >
                  <defs>
                    <linearGradient id="comb-liquid-front-grad" x1="100%" y1="50%" x2="0%" y2="50%">
                      <stop offset="0%" stopColor="#1B5E20" stopOpacity="0" />
                      <stop offset="22%" stopColor="#2E7D32" stopOpacity="0.86" />
                      <stop offset="50%" stopColor="#66BB6A" stopOpacity="0.92" />
                      <stop offset="76%" stopColor="#43A047" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#1B5E20" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="comb-liquid-sheen" x1="100%" y1="50%" x2="0%" y2="50%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                      <stop offset="48%" stopColor="#E8F5E9" stopOpacity="0.88" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                    </linearGradient>
                    <radialGradient id="comb-droplet-grad" cx="35%" cy="30%" r="65%">
                      <stop offset="0%" stopColor="#E8F5E9" />
                      <stop offset="45%" stopColor="#66BB6A" />
                      <stop offset="100%" stopColor="#1B5E20" />
                    </radialGradient>
                  </defs>

                  {/* Organic liquid stream 1 (lower) + specular highlight */}
                  <path
                    d="M214,324 C174,306 94,306 26,282 C76,320 158,320 214,324 Z"
                    fill="url(#comb-liquid-front-grad)"
                  />
                  <path
                    d="M198,318 C152,308 92,308 42,289"
                    fill="none"
                    stroke="url(#comb-liquid-sheen)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />

                  {/* Organic liquid stream 2 (middle) + specular highlight */}
                  <path
                    d="M212,202 C168,184 92,186 28,162 C78,200 158,198 212,202 Z"
                    fill="url(#comb-liquid-front-grad)"
                  />
                  <path
                    d="M196,196 C150,186 94,188 44,169"
                    fill="none"
                    stroke="url(#comb-liquid-sheen)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />

                  {/* Organic liquid stream 3 (upper) + specular highlight */}
                  <path
                    d="M210,84 C170,64 102,62 42,34 C88,76 156,78 210,84 Z"
                    fill="url(#comb-liquid-front-grad)"
                  />
                  <path
                    d="M194,78 C152,66 104,64 56,42"
                    fill="none"
                    stroke="url(#comb-liquid-sheen)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />

                  {/* Glossy liquid droplets along the swirling stream */}
                  <circle cx="52" cy="272" r="3.4" fill="url(#comb-droplet-grad)" opacity="0.9" />
                  <circle cx="188" cy="222" r="2.6" fill="url(#comb-droplet-grad)" opacity="0.85" />
                  <circle cx="48" cy="148" r="3" fill="url(#comb-droplet-grad)" opacity="0.88" />
                  <circle cx="184" cy="102" r="2.8" fill="url(#comb-droplet-grad)" opacity="0.85" />
                </svg>

                {/* Orbiting & rising real photographic leaf elements passing IN FRONT (z-25) and BEHIND (z-5) the comb */}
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
                          width={idx % 2 === 0 ? 38 : 28}
                          height={idx % 2 === 0 ? 32 : 24}
                          className="h-auto drop-shadow-[0_4px_8px_rgba(14,59,22,0.34)]"
                        />
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Middle-Left Column: Signature Craftsmanship Content + 3 Feature Badges + CTA */}
            <div className="w-full lg:w-[37%] flex flex-col justify-center items-center text-center lg:items-start lg:text-left order-1 lg:order-2">
              <div className="hidden lg:inline-flex items-center gap-2.5 mb-2">
                <span className="w-7 h-[1.5px] bg-[#9A742B]" aria-hidden="true" />
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#9A742B]">
                  SIGNATURE CRAFTSMANSHIP
                </span>
              </div>

              <h2 className="hidden lg:block font-featured-serif text-4xl sm:text-5xl lg:text-[42px] xl:text-[46px] font-bold text-[#164A18] tracking-[-0.02em] leading-[1.08] mb-2">
                NEEM WOOD COMB
              </h2>

              <p className="font-featured-sans font-bold text-sm sm:text-lg text-[#1E1916] mb-1.5 sm:mb-2">
                Nature&apos;s Care for Your Hair
              </p>

              <p className="text-xs sm:text-[15px] text-[#3D352E] leading-relaxed mb-4 sm:mb-6 max-w-md">
                Made of Pure Neem wood. Preferred for both detangling and normal comb use.
              </p>

              {/* 3 Feature Badges with scroll-triggered reveal & leaf shedding */}
              <div className="grid grid-cols-3 gap-3 sm:gap-5 w-full max-w-md mb-4 sm:mb-7">
                {BENEFITS.map((benefit, idx) => {
                  const isShown = Boolean(revealedMask & (1 << idx));
                  const Icon = benefit.icon;
                  return (
                    <div
                      key={benefit.title}
                      className={`relative flex flex-col items-center text-center gap-1.5 sm:gap-2 transition-all duration-500 ease-out ${
                        isShown ? "opacity-100 translate-y-0" : "opacity-20 translate-y-2"
                      }`}
                    >
                      {/* Leaf shedding layer anchored directly to this feature item */}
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
                        {benefit.title}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-center lg:justify-start gap-4">
                <Link
                  href="/product/dual-tooth-comb"
                  className="btn-shine inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#B81D24] hover:bg-[#96141A] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold shadow-[0_6px_18px_rgba(184,29,36,0.28)] transition-[transform,background-color] duration-fast ease-standard group"
                >
                  <span>Shop Neem Wood Comb</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-fast ease-standard [@media(hover:hover)]:group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
};
