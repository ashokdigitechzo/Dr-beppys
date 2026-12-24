"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const COMB_FRAMES = [
  "/images/drbeepys/ritual-comb-1.jpg",
  "/images/drbeepys/ritual-comb-2.jpg",
  "/images/drbeepys/ritual-comb-3.jpg",
  "/images/drbeepys/ritual-comb-4.jpg",
];

const BENEFITS = [
  {
    title: "Pure Neem Wood Craft",
    shortLines: "Rounded, snag-free neem teeth gentle on every strand.",
    lines:
      "Carved from genuine neem wood with rounded, snag-free teeth. Gentle on every strand without harsh plastic edges.",
    threshold: 0.04,
  },
  {
    title: "Smooth Top-to-Tip Detangling",
    shortLines: "Glides from crown to ends with less tugging.",
    lines:
      "Glides effortlessly from crown to ends to separate everyday tangles. Helps keep hair neat with less tugging and pulling.",
    threshold: 0.28,
  },
  {
    title: "Coconut Oil & Scalp Friendly",
    shortLines: "Distributes daily hair oils evenly with a calm feel.",
    lines:
      "Natural wooden teeth pair comfortably with daily oiling rituals. Distributes oils evenly while offering a calming combing feel.",
    threshold: 0.54,
  },
  {
    title: "Timeless Daily Eco Essential",
    shortLines: "Handcrafted, durable wooden care for everyday use.",
    lines:
      "Handcrafted, durable, and naturally finished for everyday routines. A mindful wooden essential built for long-lasting care.",
    threshold: 0.78,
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
        className="sticky top-[84px] sm:top-[94px] lg:top-[98px] h-[calc(100dvh-84px)] sm:h-[calc(100dvh-94px)] lg:h-[calc(100vh-98px)] lg:min-h-[560px] lg:max-h-[820px] w-full flex flex-col lg:flex-row lg:items-center overflow-hidden"
      >
        {/* Mobile-Only Centered Section Header */}
        <div className="lg:hidden w-full text-center px-4 pt-2.5 pb-1.5 flex flex-col items-center shrink-0">
          <div className="inline-flex items-center gap-2 mb-0.5">
            <span className="w-6 h-[1.5px] bg-[#B81D24]" aria-hidden="true" />
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#B81D24]">
              PURE NEEM RITUAL
            </span>
            <span className="w-6 h-[1.5px] bg-[#B81D24]" aria-hidden="true" />
          </div>
          <h2 className="font-featured-serif text-[26px] sm:text-4xl font-extrabold text-[#B81D24] tracking-[-0.02em] leading-[1.08]">
            Neem Wood Comb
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
                      <stop offset="35%" stopColor="#2E7D32" stopOpacity="0.52" />
                      <stop offset="65%" stopColor="#43A047" stopOpacity="0.48" />
                      <stop offset="100%" stopColor="#1B5E20" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {/* Tapered fluid arcs passing behind comb */}
                  <path
                    d="M32,272 C78,242 152,232 206,204 C156,220 82,230 32,272 Z"
                    fill="url(#comb-liquid-back-grad)"
                  />
                  <path
                    d="M34,154 C80,126 154,116 204,88 C156,104 82,114 34,154 Z"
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

                {/* FRONT layer (z-[20]) of the thin glossy green liquid flowing IN FRONT of the comb */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 240 360"
                  className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-[20] comb-liquid-front drop-shadow-[0_0_8px_rgba(76,175,80,0.4)]"
                >
                  <defs>
                    <linearGradient id="comb-liquid-front-grad" x1="100%" y1="50%" x2="0%" y2="50%">
                      <stop offset="0%" stopColor="#2E7D32" stopOpacity="0" />
                      <stop offset="28%" stopColor="#43A047" stopOpacity="0.82" />
                      <stop offset="52%" stopColor="#81C784" stopOpacity="0.9" />
                      <stop offset="78%" stopColor="#388E3C" stopOpacity="0.72" />
                      <stop offset="100%" stopColor="#1B5E20" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="comb-liquid-sheen" x1="100%" y1="50%" x2="0%" y2="50%">
                      <stop offset="0%" stopColor="#E8F5E9" stopOpacity="0" />
                      <stop offset="50%" stopColor="#E8F5E9" stopOpacity="0.75" />
                      <stop offset="100%" stopColor="#E8F5E9" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {/* Tapered liquid ribbon 1 (lower) + thin specular crest */}
                  <path
                    d="M206,320 C168,298 86,294 32,272 C84,306 164,310 206,320 Z"
                    fill="url(#comb-liquid-front-grad)"
                  />
                  <path
                    d="M192,314 C150,300 92,296 46,279"
                    fill="none"
                    stroke="url(#comb-liquid-sheen)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />

                  {/* Tapered liquid ribbon 2 (middle) + thin specular crest */}
                  <path
                    d="M206,204 C166,182 86,178 34,154 C84,190 162,194 206,204 Z"
                    fill="url(#comb-liquid-front-grad)"
                  />
                  <path
                    d="M190,198 C148,184 92,180 48,161"
                    fill="none"
                    stroke="url(#comb-liquid-sheen)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />

                  {/* Tapered liquid ribbon 3 (upper) + thin specular crest */}
                  <path
                    d="M204,88 C168,66 96,60 44,36 C92,72 162,78 204,88 Z"
                    fill="url(#comb-liquid-front-grad)"
                  />
                  <path
                    d="M188,82 C150,68 100,62 56,43"
                    fill="none"
                    stroke="url(#comb-liquid-sheen)"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Orbiting & rising realistic 3-leaf joined neem sprigs passing IN FRONT (z-25) and BEHIND (z-5) the comb */}
                {!reducedMotion && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <span
                        key={idx}
                        className={`comb-orbit-leaf comb-orbit-leaf-${idx}`}
                      >
                        <svg viewBox="0 0 50 54" width="40" height="44" className="drop-shadow-[0_3px_6px_rgba(14,59,22,0.34)]">
                          {/* Branchlet stem */}
                          <path
                            d="M25 22 Q24.5 36 25 51"
                            fill="none"
                            stroke="#124219"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                          {/* Center-top serrated neem leaflet */}
                          <path
                            d="M25 2 C27.2 6.5, 29.5 10, 29.2 13.5 L28 14.2 L29.6 17.5 L28.2 18.2 L29.2 21.8 L27.2 22.5 C26.2 24.8, 25.5 26, 25 26.8 C24.4 25.8, 23.6 24.5, 22.8 22.2 L21 21.5 L22 18 L20.5 17.3 L22.2 13.8 L21 13.2 C21.5 9.6, 23.2 6, 25 2 Z"
                            fill={idx % 2 === 0 ? "url(#ritual-leaf-grad-a)" : "url(#ritual-leaf-grad-b)"}
                            stroke="#0A2A10"
                            strokeWidth="0.55"
                            strokeLinejoin="round"
                          />
                          {/* Left joined serrated neem leaflet */}
                          <path
                            d="M4 17 C8.5 16.2, 13.5 17.2, 17 19.2 L16.2 20.5 L20.2 22.2 L19.2 23.5 L23.8 27.5 C20.5 29, 16.5 29.2, 13 27.6 L13.8 26.3 L9.6 24.5 L10.5 23.2 L6.6 20.6 L7.5 19.5 Z"
                            fill={idx % 2 === 0 ? "url(#ritual-leaf-grad-b)" : "url(#ritual-leaf-grad-a)"}
                            stroke="#0A2A10"
                            strokeWidth="0.55"
                            strokeLinejoin="round"
                          />
                          {/* Right joined serrated neem leaflet */}
                          <path
                            d="M46 16 C41.5 15.5, 36.5 16.8, 33 19 L33.8 20.2 L29.8 22.2 L30.8 23.4 L26 27.5 C29.5 29, 33.5 29, 37 27.4 L36.2 26 L40.2 24.2 L39.2 22.8 L43.2 20 L42.2 18.8 Z"
                            fill="url(#ritual-leaf-grad-a)"
                            stroke="#0A2A10"
                            strokeWidth="0.55"
                            strokeLinejoin="round"
                          />
                          {/* Realistic midribs & lateral veins */}
                          <path
                            d="M25 3.8 V26 M6.2 18.4 Q15 22.8 23.6 27.3 M43.8 17.5 Q35 22.4 26.2 27.3"
                            stroke="#B9E3B2"
                            strokeWidth="0.7"
                            strokeLinecap="round"
                            fill="none"
                            opacity="0.78"
                          />
                        </svg>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Middle-Left Column: Red Serif Title (desktop) + Scroll-Revealing Benefits */}
            <div className="w-full lg:w-[37%] flex flex-col justify-center order-1 lg:order-2">
              <div className="hidden lg:inline-flex items-center gap-2.5 mb-2.5">
                <span className="w-7 h-[1.5px] bg-[#B81D24]" aria-hidden="true" />
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#B81D24]">
                  PURE NEEM RITUAL
                </span>
              </div>

              <h2 className="hidden lg:block font-featured-serif text-4xl sm:text-5xl lg:text-[46px] xl:text-[50px] font-extrabold text-[#B81D24] tracking-[-0.02em] leading-[1.08] mb-2.5">
                Neem Wood Comb
              </h2>

              <p className="hidden lg:block text-sm sm:text-base font-semibold text-[#1E1916] mb-5 max-w-md">
                Gentle, natural combing from crown to tip — crafted for calm everyday hair care.
              </p>

              {/* Progressive 2-line Benefits with text-anchored real neem leaf shedding */}
              <div className="space-y-1.5 lg:space-y-3.5 mb-2.5 lg:mb-6">
                {BENEFITS.map((benefit, idx) => {
                  const isShown = Boolean(revealedMask & (1 << idx));
                  return (
                    <div
                      key={benefit.title}
                      className={`relative rounded-xl bg-white/95 border shadow-[0_4px_14px_rgba(30,25,22,0.06)] px-3 py-1.5 text-center lg:rounded-none lg:bg-transparent lg:shadow-none lg:border-0 lg:border-l-2 lg:p-0 lg:pl-4 lg:text-left transition-all duration-500 ease-out ${
                        isShown
                          ? "opacity-100 translate-y-0 border-[#B81D24]/35 lg:border-[#B81D24]"
                          : "opacity-15 translate-y-3 border-[#E8E1D3] lg:border-[#D8CEBA]"
                      }`}
                    >
                      {/* Leaf shedding layer anchored directly to this benefit text */}
                      <div
                        ref={(node) => {
                          leafLayerRefs.current[idx] = node;
                        }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 overflow-visible z-20"
                      />

                      <h3 className="font-featured-serif text-[13.5px] sm:text-base lg:text-lg font-bold text-[#1E1916] leading-snug">
                        {benefit.title}
                      </h3>
                      <p className="lg:hidden text-[11px] text-[#3D352E] leading-tight mt-0.5">
                        {benefit.shortLines}
                      </p>
                      <p className="hidden lg:block text-[13.5px] text-[#3D352E] leading-relaxed mt-0.5 line-clamp-2 max-w-md">
                        {benefit.lines}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-center lg:justify-start gap-4">
                <Link
                  href="/product/dual-tooth-comb"
                  className="btn-shine inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#B81D24] hover:bg-[#96141A] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold shadow-[0_6px_18px_rgba(184,29,36,0.28)] transition-[transform,background-color] duration-fast ease-standard group"
                >
                  <span>Explore Neem Wood Comb</span>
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
