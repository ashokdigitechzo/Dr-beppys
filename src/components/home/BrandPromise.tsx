import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/common/ScrollReveal";
import { SectionLeafBackdrop } from "@/components/motion/SectionLeafBackdrop";

interface BrandPromiseProps {
  imageSrc?: string;
}

export const BrandPromise: React.FC<BrandPromiseProps> = ({ imageSrc }) => {
  const bannerImage = imageSrc || "/images/drbeepys/brand-story-banner.jpg";

  return (
    <section className="relative w-full overflow-hidden bg-[#FAF6EE] border-b border-[#E8E1D3] font-featured-sans min-h-[380px] sm:min-h-[430px] lg:min-h-[480px] flex flex-col lg:flex-row lg:items-center">
      <SectionLeafBackdrop side="right" />

      {/* Full-bleed Right-side bright craftsmanship photograph with clean left edge-feather */}
      <div className="relative h-64 sm:h-80 lg:h-full lg:absolute lg:inset-y-0 lg:right-0 lg:w-[58%] order-2 overflow-hidden lg:[mask-image:linear-gradient(to_right,transparent_0%,black_22%,black_100%)] lg:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_22%,black_100%)]">
        <Image
          src={bannerImage}
          alt="Dr Beppy's Natural Materials & Intentional Craftsmanship"
          fill
          className="object-cover object-center brightness-[1.06] contrast-[1.05] saturate-[1.08]"
          sizes="(min-width: 1024px) 58vw, 100vw"
        />
        <div
          aria-hidden="true"
          className="lg:hidden absolute inset-0 bg-gradient-to-b from-[#FAF6EE] via-transparent to-transparent"
        />
      </div>

      {/* Left-side editorial copy aligned to container while section spans full page width */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-20 order-1">
        <div className="w-full lg:w-[46%] flex flex-col justify-center items-center text-center lg:items-start lg:text-left">
          <ScrollReveal>
            <div className="inline-flex items-center justify-center lg:justify-start gap-2.5 mb-3">
              <span className="w-7 h-[1.5px] bg-[#9A742B]" aria-hidden="true" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#9A742B]">
                OUR CRAFTSMANSHIP
              </span>
            </div>

            <h2 className="font-featured-serif text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#164A18] tracking-[-0.02em] leading-[1.13] mb-4">
              Natural Materials. Intentional Craft.
            </h2>
          </ScrollReveal>

          <p className="text-sm sm:text-base text-[#2C241E] leading-relaxed max-w-lg mx-auto lg:mx-0 mb-7">
            Made with carefully selected natural materials like Neem wood, Bamboo and other
            eco-friendly resources.
          </p>

          <div>
            <Link
              href="/about"
              className="btn-shine inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#B81D24] hover:bg-[#96141A] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-[transform,background-color] duration-fast ease-standard shadow-[0_6px_18px_rgba(184,29,36,0.28)] group"
            >
              <span>Know More</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-fast ease-standard [@media(hover:hover)]:group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
