"use client";

import React from "react";
import Image from "next/image";

interface SectionLeafBackdropProps {
  variant?: "light" | "dark";
  side?: "left" | "right";
}

/**
 * Single swaying side leaf branch placed in either the top-left or top-right corner
 * of a section so consecutive sections alternate cleanly.
 */
export const SectionLeafBackdrop: React.FC<SectionLeafBackdropProps> = ({
  variant = "light",
  side = "right",
}) => {
  const isDark = variant === "dark";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-[1]"
    >
      {side === "left" ? (
        <div
          className={`hidden sm:block absolute top-2 -left-4 sm:-left-2 w-24 sm:w-32 lg:w-40 hero-branch-sway-left ${
            isDark ? "opacity-55" : "opacity-85"
          }`}
        >
          <Image
            src="/images/drbeepys/hero-branch-left.png"
            alt=""
            width={380}
            height={250}
            className="w-full h-auto drop-shadow-[0_6px_12px_rgba(20,60,15,0.16)]"
          />
        </div>
      ) : (
        <div
          className={`hidden sm:block absolute top-2 -right-3 sm:-right-2 w-24 sm:w-32 lg:w-40 hero-branch-sway-right ${
            isDark ? "opacity-55" : "opacity-85"
          }`}
        >
          <Image
            src="/images/drbeepys/hero-leaves-cluster.png"
            alt=""
            width={320}
            height={260}
            className="w-full h-auto drop-shadow-[0_6px_12px_rgba(20,60,15,0.16)]"
          />
        </div>
      )}
    </div>
  );
};

const CONTINUOUS_LEAVES = [
  { className: "section-fall-leaf-0", size: 22 },
  { className: "section-fall-leaf-1", size: 18 },
  { className: "section-fall-leaf-2", size: 24 },
  { className: "section-fall-leaf-3", size: 19 },
  { className: "section-fall-leaf-4", size: 21 },
  { className: "section-fall-leaf-5", size: 17 },
  { className: "section-fall-leaf-6", size: 22 },
  { className: "section-fall-leaf-7", size: 18 },
  { className: "section-fall-leaf-8", size: 20 },
  { className: "section-fall-leaf-9", size: 19 },
];

/**
 * Continuous falling-leaf layer spanning from the first non-hero section all the way
 * to the last section without resetting at section borders.
 */
export const ContinuousFallingLeaves: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="sticky top-0 h-screen -mb-[100vh] w-full pointer-events-none select-none overflow-hidden z-[1]"
    >
      {CONTINUOUS_LEAVES.map((leaf, idx) => (
        <span key={idx} className={`section-fall-leaf ${leaf.className}`}>
          <Image
            src="/images/drbeepys/hero-leaf-single.png"
            alt=""
            width={leaf.size}
            height={leaf.size}
            className="w-full h-auto drop-shadow-[0_3px_6px_rgba(18,52,16,0.18)]"
          />
        </span>
      ))}
    </div>
  );
};
