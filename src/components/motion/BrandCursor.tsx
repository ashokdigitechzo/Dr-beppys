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

type Mode = "idle" | "hover" | "view" | "drag";

function createBreezeLeafNode(x: number, y: number, vx: number, vy: number): HTMLSpanElement {
  const el = document.createElement("span");
  el.className = "leaf-shed-particle";

  const dx = Math.max(-44, Math.min(44, -vx * 0.55 + (Math.random() - 0.5) * 36));
  const lift = -(6 + Math.random() * 11);
  const dy = Math.max(-8, Math.min(36, -vy * 0.2 + 14 + Math.random() * 18));
  const rot0 = (Math.random() - 0.5) * 60;
  const rot1 = rot0 + (Math.random() > 0.5 ? 1 : -1) * (65 + Math.random() * 85);
  const scale = 0.8 + Math.random() * 0.45;
  const dur = 820 + Math.round(Math.random() * 360);

  el.style.left = `${x + 12 + (Math.random() - 0.5) * 10}px`;
  el.style.top = `${y + 12 + (Math.random() - 0.5) * 10}px`;
  el.style.setProperty("--dx", `${dx.toFixed(1)}px`);
  el.style.setProperty("--lift", `${lift.toFixed(1)}px`);
  el.style.setProperty("--dy", `${dy.toFixed(1)}px`);
  el.style.setProperty("--rot0", `${rot0.toFixed(1)}deg`);
  el.style.setProperty("--rot1", `${rot1.toFixed(1)}deg`);
  el.style.setProperty("--sc", scale.toFixed(2));
  el.style.setProperty("--dur", `${dur}ms`);

  const img = document.createElement("img");
  img.src = "/images/drbeepys/hero-leaf-single.png";
  img.alt = "";
  img.width = 22;
  img.height = 16;
  img.style.display = "block";
  img.style.width = "22px";
  img.style.height = "auto";
  img.style.filter = "drop-shadow(0 2px 4px rgba(15, 50, 18, 0.28))";
  el.appendChild(img);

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

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999]">
      {/* Shedding real photographic leaves trail on cursor movement */}
      <div ref={trailRef} className="absolute inset-0 overflow-hidden" />

      {/* Smooth round circle surrounding the cursor */}
      <div
        ref={ringRef}
        className="absolute left-0 top-0"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      >
        <div className={`leaf-cursor-ring mode-${mode} ${showLeafPointer ? "is-visible" : ""}`} />
      </div>

      {/* Instant-tracking real photographic 3-leaf cluster cursor */}
      <div
        ref={pointerRef}
        className="absolute left-0 top-0"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      >
        <div
          ref={leafGlyphRef}
          className={`leaf-cursor-pointer mode-${mode} ${showLeafPointer ? "is-visible" : ""}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/drbeepys/hero-leaves-cluster.png"
            alt=""
            width={42}
            height={26}
            className="leaf-cursor-svg w-[42px] h-auto -rotate-[38deg] origin-top-left"
          />
          {(mode === "view" || mode === "drag") && (
            <span className="leaf-cursor-badge">{mode === "view" ? "View" : "Drag"}</span>
          )}
        </div>
      </div>

      {/* Click green-leaf burst using real leaf sprites */}
      {bursts.map((b) => (
        <span key={b.id} className="brand-cursor-burst" style={{ left: b.x, top: b.y }}>
          {Array.from({ length: 6 }, (_, i) => (
            <span
              key={i}
              className="leaf-burst-leaf"
              style={{ ["--a" as string]: `${i * 60 + 15}deg`, ["--d" as string]: "26px" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/drbeepys/hero-leaf-single.png" alt="" width={16} height={12} className="w-4 h-auto" />
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}
