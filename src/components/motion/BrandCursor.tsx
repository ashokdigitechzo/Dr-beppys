"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Botanical cursor effects for desktop storefronts:
 * - Medium-sized, high-contrast dark green 3-leaf neem/bamboo sprig cursor surrounded by a crisp circle ring.
 * - Moving the mouse sheds lively green leaves that flutter on a breeze.
 * - Hovering tagged photos/sliders shows "View" / "Drag", and clicking releases a burst of neem leaves.
 */
const INTERACTIVE = 'a, button, [role="button"], [role="tab"], label, select, summary';
const TEXT_INPUT = 'input, textarea, select, [contenteditable="true"]';
const GREEN_LEAF_COLORS = ["#144D1E", "#1B5E26", "#236E2D", "#2E7D32", "#388E3C"];
const SVG_NS = "http://www.w3.org/2000/svg";

type Mode = "idle" | "hover" | "view" | "drag";

function createBreezeLeafNode(x: number, y: number, vx: number, vy: number): HTMLSpanElement {
  const el = document.createElement("span");
  el.className = "leaf-shed-particle";

  const dx = Math.max(-44, Math.min(44, -vx * 0.55 + (Math.random() - 0.5) * 36));
  const lift = -(6 + Math.random() * 11);
  const dy = Math.max(-8, Math.min(36, -vy * 0.2 + 14 + Math.random() * 18));
  const rot0 = (Math.random() - 0.5) * 50;
  const rot1 = rot0 + (Math.random() > 0.5 ? 1 : -1) * (65 + Math.random() * 85);
  const scale = 0.85 + Math.random() * 0.45;
  const dur = 780 + Math.round(Math.random() * 340);
  const color = GREEN_LEAF_COLORS[Math.floor(Math.random() * GREEN_LEAF_COLORS.length)];

  el.style.left = `${x + 10 + (Math.random() - 0.5) * 10}px`;
  el.style.top = `${y + 10 + (Math.random() - 0.5) * 10}px`;
  el.style.setProperty("--dx", `${dx.toFixed(1)}px`);
  el.style.setProperty("--lift", `${lift.toFixed(1)}px`);
  el.style.setProperty("--dy", `${dy.toFixed(1)}px`);
  el.style.setProperty("--rot0", `${rot0.toFixed(1)}deg`);
  el.style.setProperty("--rot1", `${rot1.toFixed(1)}deg`);
  el.style.setProperty("--sc", scale.toFixed(2));
  el.style.setProperty("--dur", `${dur}ms`);

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 14 22");
  svg.setAttribute("width", "13");
  svg.setAttribute("height", "20");

  const body = document.createElementNS(SVG_NS, "path");
  body.setAttribute("d", "M7 0.5C12 5 12.8 13.5 7 21C1.2 13.5 2 5 7 0.5Z");
  body.setAttribute("fill", color);
  body.setAttribute("stroke", "#FAF8F4");
  body.setAttribute("stroke-width", "0.7");

  const vein = document.createElementNS(SVG_NS, "path");
  vein.setAttribute("d", "M7 3V18.5");
  vein.setAttribute("stroke", "#C8E6C9");
  vein.setAttribute("stroke-width", "0.85");
  vein.setAttribute("stroke-linecap", "round");
  vein.setAttribute("opacity", "0.8");

  svg.appendChild(body);
  svg.appendChild(vein);
  el.appendChild(svg);

  const cleanup = () => el.remove();
  el.addEventListener("animationend", cleanup, { once: true });
  window.setTimeout(cleanup, dur + 120);

  return el;
}

export function BrandCursor() {
  const pathname = usePathname();
  const pointerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const leafGlyphRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>("idle");
  const [visible, setVisible] = useState(false);
  const [onTextInput, setOnTextInput] = useState(false);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(fine.matches && !reduce.matches);
    update();
    fine.addEventListener("change", update);
    reduce.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!enabled || isAdmin) {
      root.classList.remove("has-leaf-cursor");
      return;
    }

    root.classList.add("has-leaf-cursor");
    let x = -100;
    let y = -100;
    let rx = -100;
    let ry = -100;
    let lastX = -100;
    let lastY = -100;
    let lastShedX = -100;
    let lastShedY = -100;
    let lastShedTime = 0;
    let raf = 0;

    const tick = () => {
      rx += (x - rx) * 0.24;
      ry += (y - ry) * 0.24;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx + 14}px, ${ry + 14}px, 0)`;
      }
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.2 ? requestAnimationFrame(tick) : 0;
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      const vx = lastX < 0 ? 0 : x - lastX;
      const vy = lastY < 0 ? 0 : y - lastY;
      lastX = x;
      lastY = y;

      if (pointerRef.current) {
        pointerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      if (leafGlyphRef.current) {
        const tilt = Math.max(-14, Math.min(14, vx * 0.6));
        leafGlyphRef.current.style.transform = `rotate(${tilt.toFixed(1)}deg)`;
      }

      setVisible(true);
      kick();

      const now = performance.now();
      const dist = Math.hypot(x - lastShedX, y - lastShedY);
      if (dist >= 26 && now - lastShedTime >= 45 && trailRef.current) {
        lastShedX = x;
        lastShedY = y;
        lastShedTime = now;
        while (trailRef.current.childElementCount >= 16) {
          trailRef.current.firstElementChild?.remove();
        }
        trailRef.current.appendChild(createBreezeLeafNode(x, y, vx, vy));
      }
    };

    const onOver = (e: PointerEvent) => {
      const t = e.target as Element | null;
      const isText = Boolean(t?.closest?.(TEXT_INPUT));
      setOnTextInput(isText);
      if (isText) {
        setMode("idle");
        return;
      }
      const tagged = t?.closest?.("[data-cursor]")?.getAttribute("data-cursor");
      if (tagged === "view" || tagged === "drag") setMode(tagged);
      else setMode(t?.closest?.(INTERACTIVE) ? "hover" : "idle");
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      const id = performance.now();
      setBursts((b) => [...b.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => setBursts((b) => b.filter((p) => p.id !== id)), 900);
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    const trailContainer = trailRef.current;
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-leaf-cursor");
      if (trailContainer) trailContainer.innerHTML = "";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, isAdmin]);

  if (!enabled || isAdmin) return null;

  const showLeafPointer = visible && !onTextInput;
  const mainFill = mode === "hover" ? "#1B5E26" : "#0F3D18";
  const sideFillLeft = mode === "hover" ? "#267332" : "#154E20";
  const sideFillRight = mode === "hover" ? "#2E853B" : "#1D6129";

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999]">
      {/* Shedding green leaves trail on cursor movement */}
      <div ref={trailRef} className="absolute inset-0 overflow-hidden" />

      {/* Smooth round circle surrounding the cursor */}
      <div
        ref={ringRef}
        className="absolute left-0 top-0"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      >
        <div className={`leaf-cursor-ring mode-${mode} ${showLeafPointer ? "is-visible" : ""}`} />
      </div>

      {/* Instant-tracking medium dark green 3-leaf joined neem/bamboo cursor */}
      <div
        ref={pointerRef}
        className="absolute left-0 top-0"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      >
        <div
          ref={leafGlyphRef}
          className={`leaf-cursor-pointer mode-${mode} ${showLeafPointer ? "is-visible" : ""}`}
        >
          <svg viewBox="0 0 38 38" width="38" height="38" className="leaf-cursor-svg">
            {/* Left joined leaf */}
            <path
              d="M4 17C10.5 14.5 17.5 17 21 23.5C14.2 24.8 7.5 22.2 4 17Z"
              fill={sideFillLeft}
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Right/upper joined leaf */}
            <path
              d="M17.5 4C22.2 8.2 24 15.5 21.5 23C16 18.5 14.8 10.8 17.5 4Z"
              fill={sideFillRight}
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Center primary pointer leaf (tip at 2.5, 2.5) */}
            <path
              d="M2.5 2.5C11.5 3.4 20 11 21.5 23.2C12.8 19.8 5.5 12.5 2.5 2.5Z"
              fill={mainFill}
              stroke="#FFFFFF"
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            {/* Joined stem & bright contrast veins */}
            <path
              d="M4.8 4.8C11.5 11.5 17 17.5 21.5 23.2L28 29.8"
              stroke="#E8F5E9"
              strokeWidth="1.35"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M6.8 18C12 19.2 16.8 21.2 21 23.2M18 6.8C19 12.5 20.2 17.8 21.4 22.8"
              stroke="#C8E6C9"
              strokeWidth="1.05"
              strokeLinecap="round"
              fill="none"
              opacity="0.92"
            />
          </svg>
          {(mode === "view" || mode === "drag") && (
            <span className="leaf-cursor-badge">{mode === "view" ? "View" : "Drag"}</span>
          )}
        </div>
      </div>

      {/* Click green-leaf burst */}
      {bursts.map((b) => (
        <span key={b.id} className="brand-cursor-burst" style={{ left: b.x, top: b.y }}>
          {Array.from({ length: 6 }, (_, i) => (
            <span
              key={i}
              className="leaf-burst-leaf"
              style={{ ["--a" as string]: `${i * 60 + 15}deg`, ["--d" as string]: "24px" }}
            >
              <svg viewBox="0 0 10 16" width="8" height="12">
                <path d="M5 0C9 4 9 11 5 16C1 11 1 4 5 0Z" fill={i % 2 ? "#144D1E" : "#2E7D32"} />
              </svg>
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}
