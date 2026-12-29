"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight, CheckCircle } from "lucide-react";
import { SectionLeafBackdrop } from "@/components/motion/SectionLeafBackdrop";

const BG_LEAVES = [
  {
    src: "/images/drbeepys/hero-leaf-single.png",
    className: "left-[6%] top-3 w-10 sm:w-12 -rotate-[24deg] opacity-40 hero-card-float-0",
  },
  {
    src: "/images/drbeepys/hero-leaves-cluster.png",
    className: "left-[38%] -bottom-2 w-14 sm:w-16 rotate-[14deg] opacity-35 hero-card-float-2",
  },
  {
    src: "/images/drbeepys/hero-leaf-single.png",
    className: "right-[30%] top-2 w-9 sm:w-11 rotate-[32deg] scale-x-[-1] opacity-40 hero-card-float-1",
  },
  {
    src: "/images/drbeepys/hero-leaves-cluster.png",
    className: "right-[4%] bottom-2 w-12 sm:w-14 -rotate-[18deg] opacity-35 hero-card-float-3",
  },
];

export const CommunityBanner: React.FC = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const [feedbackMsg, setFeedbackMsg] = useState("Thank you for joining!");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    try {
      const res = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "community_banner" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus("success");
        setFeedbackMsg(
          data.isDuplicate
            ? "You are already subscribed to updates!"
            : "Thank you for joining our journal & updates!"
        );
        setEmail("");
        setTimeout(() => setStatus("idle"), 5000);
      } else {
        setStatus("idle");
      }
    } catch {
      setStatus("idle");
    }
  };

  return (
    <section className="relative w-full overflow-hidden border-t border-[#9AC44B] py-8 sm:py-10 bg-gradient-to-r from-[#DCEEA2] via-[#C3E171] to-[#A9D14C]">
      <SectionLeafBackdrop variant="light" side="left" />

      {/* Subtle sunlit bottom warmth matching the Home Hero backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#6EA232]/30 to-transparent z-0"
      />

      {/* Animated floating leaves in the background */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        {BG_LEAVES.map((leaf, idx) => (
          <div key={idx} className={`absolute ${leaf.className}`}>
            <Image
              src={leaf.src}
              alt=""
              width={80}
              height={80}
              className="w-full h-auto object-contain"
            />
          </div>
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-7">
          {/* Left: Home Hero typography & subtitle pill */}
          <div className="text-center md:text-left max-w-2xl">
            <div className="inline-flex items-center gap-1.5 mb-1.5">
              <svg aria-hidden="true" viewBox="0 0 28 36" className="w-3.5 h-5 shrink-0">
                <path
                  d="M23 9 C18 6, 12 4, 9 6 C13 9, 18 11, 23 9 Z M21 18 C14 16, 7 17, 4 19 C9 21, 15 21, 21 18 Z M23 27 C17 28, 12 31, 10 33 C15 33, 20 30, 23 27 Z"
                  fill="#3E8E20"
                />
              </svg>
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-[#1D5E16]">
                STAY CONNECTED
              </span>
              <svg aria-hidden="true" viewBox="0 0 28 36" className="w-3.5 h-5 shrink-0">
                <path
                  d="M5 9 C10 6, 16 4, 19 6 C15 9, 10 11, 5 9 Z M7 18 C14 16, 21 17, 24 19 C19 21, 13 21, 7 18 Z M5 27 C11 28, 16 31, 18 33 C13 33, 8 30, 5 27 Z"
                  fill="#3E8E20"
                />
              </svg>
            </div>

            <h2 className="font-hero-display font-bold text-2xl sm:text-3xl lg:text-[34px] leading-[1.15] tracking-[-0.015em]">
              <span className="hero-text-outline text-[#1D5E16]">
                Join the Dr Beppy&apos;s{" "}
              </span>
              <span className="hero-text-outline text-[#7D380C]">
                Journal &amp; Offers List
              </span>
            </h2>

            <div className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-[#FAF5DF]/95 border-[1.5px] border-[#5E8D38] px-3.5 sm:px-4 py-1.5 shadow-[0_4px_12px_rgba(25,52,18,0.08)]">
              <span className="font-hero-display font-semibold text-[11.5px] sm:text-[13px] text-[#1A4314] tracking-[0.01em]">
                Updates on new category launches, care guides, and introductory offers.
              </span>
              <Image
                src="/images/drbeepys/hero-leaves-cluster.png"
                alt=""
                width={20}
                height={20}
                aria-hidden="true"
                className="w-4 h-4 object-contain shrink-0 hidden sm:block"
              />
            </div>
          </div>

          {/* Right: Floating animated Subscribe card matching Home Hero cards */}
          <div className="w-full md:w-auto md:min-w-[360px] max-w-md hero-card-float-1">
            <div className="relative bg-[#FDFBF4] rounded-2xl border border-[#7EB042] shadow-[0_18px_36px_rgba(25,52,18,0.18)] p-3 sm:p-3.5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_44px_rgba(25,52,18,0.24)]">
              <form onSubmit={handleSubmit}>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="email"
                    required
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full min-w-0 px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1916] placeholder-[#66584E] bg-[#FAF6EE] border border-[#E6DEC6] rounded-full focus:outline-none focus:border-[#237818] transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="btn-shine shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#2A721E] via-[#1B5114] to-[#11370C] hover:from-[#236219] hover:to-[#0C2908] active:scale-[0.98] text-white font-bold text-xs sm:text-sm pl-4 pr-1.5 py-1.5 border-2 border-[#D9B64E] shadow-[0_8px_18px_rgba(25,71,21,0.3)] transition-[transform,background-color] duration-fast cursor-pointer disabled:opacity-70 group"
                  >
                    <span>
                      {status === "loading" ? "Joining…" : status === "success" ? "Joined" : "Subscribe"}
                    </span>
                    <span className="w-6 h-6 rounded-full bg-white text-[#194715] flex items-center justify-center transition-transform duration-fast group-hover:translate-x-0.5">
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.6]" aria-hidden="true" />
                    </span>
                  </button>
                </div>

                {status === "success" && (
                  <div
                    role="status"
                    className="mt-2 text-center md:text-left text-xs font-semibold text-[#1C4A19] flex items-center justify-center md:justify-start gap-1"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-[#237818]" />
                    <span>{feedbackMsg}</span>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
