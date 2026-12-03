"use client";

import React, { useEffect, useRef, useState } from "react";
import { HelpCircle } from "lucide-react";
import { HOMEPAGE_FAQS } from "@/lib/seoData";

/**
 * Renders the Homepage FAQ section:
 * - First 4 FAQ cards remain normally visible on the page.
 * - Final 3 FAQ cards live inside an isolated scrollable container whose wheel
 *   interactions stay contained without scrolling the outer document.
 * All 7 FAQ items remain present in DOM & JSON-LD for full accessibility and SEO.
 */
export const HomepageFaqSection: React.FC = () => {
  const primaryFaqs = HOMEPAGE_FAQS.slice(0, 4);
  const scrollableFaqs = HOMEPAGE_FAQS.slice(4);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(true);

  const syncScrollIndicators = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollUp(el.scrollTop > 4);
    setCanScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  };

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    syncScrollIndicators();

    // Register non-passive wheel listener so scrolling inside the final 3 FAQs
    // never chains to or moves window.scrollY while the pointer rests inside it.
    const onNativeWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      if (el.scrollHeight <= el.clientHeight) return;

      e.preventDefault();
      e.stopPropagation();

      let deltaY = e.deltaY;
      if (e.deltaMode === 1) deltaY *= 32;
      else if (e.deltaMode === 2) deltaY *= el.clientHeight;

      el.scrollTop += deltaY;
    };

    el.addEventListener("wheel", onNativeWheel, { passive: false });
    window.addEventListener("resize", syncScrollIndicators);
    return () => {
      el.removeEventListener("wheel", onNativeWheel);
      window.removeEventListener("resize", syncScrollIndicators);
    };
  }, []);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOMEPAGE_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <section id="faq" className="mt-16 sm:mt-24 py-16 border-t border-slate-200 scroll-mt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200/80 text-orange-700 text-xs font-bold mb-4">
          <HelpCircle className="w-3.5 h-3.5 text-orange-600" />
          <span>Got Questions?</span>
        </div>
        <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Frequently Asked Questions
        </h2>
        <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
          Everything you need to know about PDFKarlo, our free in-browser PDF utilities, document privacy, and 100 MB per-file limits.
        </p>
      </div>

      <div className="max-w-5xl 2xl:max-w-6xl mx-auto space-y-4">
        {/* First 4 FAQs displayed normally */}
        {primaryFaqs.map((faq, idx) => (
          <div
            key={idx}
            className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-orange-200 transition-all"
          >
            <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2 flex items-start gap-3">
              <span className="text-orange-600 font-extrabold">Q.</span>
              <span>{faq.question}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-6">
              {faq.answer}
            </p>
          </div>
        ))}

        {/* Final 3 FAQs inside an independently scrollable container */}
        {scrollableFaqs.length > 0 && (
          <div className="relative pt-1">
            {canScrollUp && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1 h-6 bg-gradient-to-b from-white/90 to-transparent z-10 rounded-t-2xl"
              />
            )}

            <div
              ref={scrollContainerRef}
              id="faq-more-scroll"
              role="region"
              tabIndex={0}
              aria-label="Additional Frequently Asked Questions"
              onScroll={syncScrollIndicators}
              className="pdfkarlo-faq-scroll max-h-[250px] sm:max-h-[268px] overflow-y-auto space-y-4 pr-1.5 sm:pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/70 rounded-2xl"
            >
              {scrollableFaqs.map((faq, idx) => (
                <div
                  key={idx + 4}
                  className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-orange-200 transition-all"
                >
                  <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2 flex items-start gap-3">
                    <span className="text-orange-600 font-extrabold">Q.</span>
                    <span>{faq.question}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-6">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>

            {canScrollDown && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white/95 via-white/50 to-transparent z-10 rounded-b-2xl"
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
};
