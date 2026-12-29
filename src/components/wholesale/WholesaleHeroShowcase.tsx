"use client";

import React, { useCallback, useState } from "react";
import Image from "next/image";

export interface WholesaleHeroImages {
  center?: string;
  card1?: string;
  card2?: string;
  card3?: string;
  card4?: string;
}

interface ShowcaseCard {
  id: keyof Pick<WholesaleHeroImages, "card1" | "card2" | "card3" | "card4">;
  label: string;
  tag: string;
  defaultImage: string;
  positionClass: string;
  floatClass: string;
  depthZ: number;
}

const FLOATING_CARDS: ShowcaseCard[] = [
  {
    id: "card1",
    label: "Bamboo Crafts",
    tag: "Eco Lifestyle",
    defaultImage: "/images/drbeepys/cat-bamboo-crafts.jpg",
    positionClass: "top-2 left-0 sm:-left-3",
    floatClass: "wholesale-float-a",
    depthZ: 44,
  },
  {
    id: "card2",
    label: "8 Herbs Thailam",
    tag: "Herbal Care",
    defaultImage: "/images/drbeepys/cat-8-herbs-thailam.jpg",
    positionClass: "top-5 right-0 sm:-right-3",
    floatClass: "wholesale-float-b",
    depthZ: 56,
  },
  {
    id: "card3",
    label: "Wooden Crafts",
    tag: "Handcrafted",
    defaultImage: "/images/drbeepys/cat-wooden-crafts.jpg",
    positionClass: "bottom-5 left-1 sm:-left-2",
    floatClass: "wholesale-float-c",
    depthZ: 52,
  },
  {
    id: "card4",
    label: "Divine & Incense",
    tag: "Export Ready",
    defaultImage: "/images/drbeepys/cat-home-incense.jpg",
    positionClass: "bottom-3 right-1 sm:-right-2",
    floatClass: "wholesale-float-d",
    depthZ: 38,
  },
];

/**
 * Interactive 3D product composition for the Wholesale & Export hero.
 * Combines smooth 3D rotation, floating levitation, golden rim glow, and pointer parallax.
 */
export const WholesaleHeroShowcase: React.FC<{ images?: WholesaleHeroImages }> = ({ images }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const centerImg = images?.center || "/images/drbeepys/cat-daily-eco-essentials.jpg";

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Number((-ny * 14).toFixed(2)),
      y: Number((nx * 18).toFixed(2)),
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
  }, []);

  return (
    <div
      className="relative w-full max-w-[340px] sm:max-w-[420px] h-[340px] sm:h-[400px] mx-auto select-none"
      style={{ perspective: "1200px" }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Dr. Beppy's wholesale product range: Neem, Bamboo, Wooden Crafts, and Herbal Care"
    >
      {/* Ambient dark-gold radial glow */}
      <div
        aria-hidden="true"
        className="wholesale-glow-pulse pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(232,211,153,0.28)_0%,rgba(197,155,39,0.12)_42%,transparent_72%)] blur-2xl"
      />

      {/* 3D parallax stage */}
      <div
        className="relative w-full h-full transition-transform duration-300 ease-out"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        {/* Tilted 3D orbital gold rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 sm:inset-8 rounded-full border border-[#E8D399]/25"
          style={{ transform: "rotateX(66deg) rotateZ(-12deg) translateZ(-20px)" }}
        />
        <div
          aria-hidden="true"
          className="wholesale-ring-spin pointer-events-none absolute inset-2 sm:inset-3 rounded-full border border-dashed border-[#E8D399]/20"
          style={{ transform: "rotateX(68deg) rotateZ(18deg) translateZ(-28px)" }}
        />

        {/* Center 3D rotating showcase pedestal */}
        <div
          className="wholesale-center-3d absolute left-1/2 top-1/2 w-[190px] sm:w-[230px] h-[220px] sm:h-[260px] -ml-[95px] sm:-ml-[115px] -mt-[110px] sm:-mt-[130px] rounded-[28px] bg-gradient-to-br from-[#332720] via-[#241C17] to-[#17120F] border border-[#E8D399]/40 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.85),0_0_40px_-10px_rgba(232,211,153,0.22)] p-3 flex flex-col justify-between"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Inner product visual */}
          <div className="relative w-full h-[145px] sm:h-[175px] rounded-2xl overflow-hidden border border-[#E8D399]/20 bg-[#1B1512]">
            <Image
              src={centerImg}
              alt="Dr. Beppy's Daily Eco Essentials"
              fill
              className="object-cover brightness-95"
              sizes="230px"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#17120F]/90 via-transparent to-[#E8D399]/10" />
          </div>

          {/* Gold caption strip */}
          <div className="flex items-center justify-between px-1 pt-2">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#E8D399]/80 font-semibold">
                Neem &amp; Eco Range
              </p>
              <p className="text-xs sm:text-sm font-serif font-semibold text-[#FAF8F4]">
                Export Collection
              </p>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#E8D399]/15 border border-[#E8D399]/35 text-[10px] font-semibold text-[#E8D399]">
              100% Natural
            </span>
          </div>
        </div>

        {/* 4 Floating 3D Product Cards with Z-depth */}
        {FLOATING_CARDS.map((card) => (
          <div
            key={card.id}
            className={`absolute ${card.positionClass} ${card.floatClass} w-[112px] sm:w-[132px] rounded-2xl bg-[#271F1A]/90 backdrop-blur-md border border-[#E8D399]/35 p-1.5 shadow-[0_18px_38px_-10px_rgba(0,0,0,0.8),0_0_20px_-6px_rgba(232,211,153,0.18)]`}
            style={{
              transformStyle: "preserve-3d",
              transform: `translateZ(${card.depthZ}px)`,
            }}
          >
            <div className="relative w-full h-[64px] sm:h-[76px] rounded-xl overflow-hidden bg-[#191411]">
              <Image
                src={images?.[card.id] || card.defaultImage}
                alt={card.label}
                fill
                className="object-cover"
                sizes="132px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#191411]/75 via-transparent to-transparent" />
            </div>
            <div className="px-1 pt-1.5 pb-0.5">
              <p className="text-[9px] uppercase tracking-wider text-[#E8D399]/80 font-semibold leading-none">
                {card.tag}
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-[#FAF8F4] truncate">
                {card.label}
              </p>
            </div>
          </div>
        ))}

        {/* Floating neem leaf accents */}
        <div
          aria-hidden="true"
          className="wholesale-leaf-float pointer-events-none absolute -top-1 left-1/2 -ml-4 w-9 h-9 opacity-85 drop-shadow-[0_8px_12px_rgba(0,0,0,0.6)]"
          style={{ transform: "translateZ(68px)" }}
        >
          <Image
            src="/images/drbeepys/hero-leaf-single.png"
            alt=""
            fill
            className="object-contain"
            sizes="36px"
          />
        </div>
      </div>
    </div>
  );
};
