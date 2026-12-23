import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/common/ScrollReveal";

interface BrandPromiseProps {
  imageSrc?: string;
}

export const BrandPromise: React.FC<BrandPromiseProps> = ({ imageSrc }) => {
  const bannerImage = imageSrc || "/images/drbeepys/brand-story-banner.jpg";

  return (
    <section className="relative z-10 w-full bg-[#FAF6EE] py-12 sm:py-16 border-b border-[#E8E1D3] font-featured-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#FAF4E8] border border-[#E6DDD0] shadow-[0_6px_26px_rgba(30,25,22,0.06)] flex flex-col lg:flex-row items-stretch min-h-[360px] sm:min-h-[410px] lg:min-h-[440px]">
          {/* Right-side craftsmanship photograph blending smoothly into the left cream panel */}
          <div className="relative h-64 sm:h-72 lg:h-auto lg:absolute lg:inset-y-0 lg:right-0 lg:w-[56%] order-2 overflow-hidden">
            <Image
              src={bannerImage}
              alt="Dr Beppy's Natural Materials & Intentional Craftsmanship"
              fill
              className="object-cover object-center"
              sizes="(min-width: 1024px) 56vw, 100vw"
            />
            {/* Smooth horizontal blend on desktop, top blend on mobile */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#FAF4E8] via-[#FAF4E8]/85 via-30% to-transparent"
            />
            <div
              aria-hidden="true"
              className="lg:hidden absolute inset-0 bg-gradient-to-b from-[#FAF4E8] via-transparent to-transparent"
            />
          </div>

          {/* Left-side editorial copy */}
          <div className="relative z-10 w-full lg:w-[56%] order-1 flex flex-col justify-center px-7 sm:px-10 lg:px-14 py-10 sm:py-12 lg:py-16">
            <ScrollReveal>
              <div className="inline-flex items-center gap-2.5 mb-3">
                <span className="w-7 h-[1.5px] bg-[#B81D24]" aria-hidden="true" />
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#B81D24]">
                  OUR CRAFTSMANSHIP
                </span>
              </div>

              <h2 className="font-featured-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#1E1916] tracking-[-0.02em] leading-[1.13] mb-4">
                Natural Materials. Intentional Craft.
              </h2>
            </ScrollReveal>

            <p className="text-sm sm:text-base text-[#3D352E] leading-relaxed max-w-lg mb-7">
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
      </div>
    </section>
  );
};
