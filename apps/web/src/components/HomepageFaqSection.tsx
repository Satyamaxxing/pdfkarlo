"use client";

import React, { useEffect, useRef, useState } from "react";
import { HelpCircle } from "lucide-react";
import { HOMEPAGE_FAQS } from "@/lib/seoData";

/**
 * Renders the Homepage FAQ section inside a clean bordered card container.
 * Roughly 3–4 FAQ items remain visible at a time inside an internal scrollable
 * list; placing the cursor inside the FAQ items area and scrolling moves only the
 * internal FAQ list until its top/bottom endpoint (then hands off to the main page),
 * while scrolling over the header or outer padding scrolls the main page directly.
 * All 7 FAQs remain in DOM & JSON-LD.
 */
export const HomepageFaqSection: React.FC = () => {
  const faqBoxRef = useRef<HTMLDivElement | null>(null);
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
    const boxEl = faqBoxRef.current;
    const scrollEl = scrollContainerRef.current;
    if (!boxEl || !scrollEl) return;

    syncScrollIndicators();

    let rafId: number | null = null;
    let targetScrollTop = scrollEl.scrollTop;
    let currentScrollTop = scrollEl.scrollTop;
    let isAnimating = false;
    let lastTime = 0;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const animateScroll = (now: number) => {
      if (!lastTime) lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const diff = targetScrollTop - currentScrollTop;
      if (Math.abs(diff) < 0.35) {
        currentScrollTop = targetScrollTop;
        scrollEl.scrollTop = targetScrollTop;
        syncScrollIndicators();
        isAnimating = false;
        lastTime = 0;
        rafId = null;
        return;
      }

      // Frame-rate independent exponential smoothing for 60Hz–144Hz displays
      const alpha = 1 - Math.exp(-15 * dt);
      currentScrollTop += diff * alpha;
      scrollEl.scrollTop = currentScrollTop;
      syncScrollIndicators();
      rafId = window.requestAnimationFrame(animateScroll);
    };

    const handleScrollSync = () => {
      if (!isAnimating) {
        currentScrollTop = scrollEl.scrollTop;
        targetScrollTop = scrollEl.scrollTop;
      }
      syncScrollIndicators();
    };

    // Attach non-passive listener on #faq-box so Chromium waits for main-thread hit
    // testing before compositor-scrolling the outer page, then act ONLY when the
    // pointer target is strictly inside #faq-scroll-list.
    const onNativeWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const target = e.target as Node | null;
      if (!target || !scrollEl.contains(target)) return;

      const maxScroll = scrollEl.scrollHeight - scrollEl.clientHeight;
      if (maxScroll <= 0) return;

      let deltaY = e.deltaY;
      if (e.deltaMode === 1) deltaY *= 32;
      else if (e.deltaMode === 2) deltaY *= scrollEl.clientHeight;

      if (deltaY === 0) return;

      const activePos = isAnimating ? currentScrollTop : scrollEl.scrollTop;
      const atTop = activePos <= 1 && scrollEl.scrollTop <= 1;
      const atBottom = activePos >= maxScroll - 1.5 && scrollEl.scrollTop >= maxScroll - 1.5;

      // Hand off smoothly to main webpage once user reaches top/bottom endpoint
      if ((deltaY < 0 && atTop) || (deltaY > 0 && atBottom)) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        isAnimating = false;
        lastTime = 0;
        const snappedEdge = deltaY < 0 ? 0 : maxScroll;
        currentScrollTop = snappedEdge;
        targetScrollTop = snappedEdge;
        scrollEl.scrollTop = snappedEdge;
        syncScrollIndicators();
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      if (!isAnimating) {
        currentScrollTop = scrollEl.scrollTop;
        targetScrollTop = scrollEl.scrollTop;
      }

      targetScrollTop = Math.max(0, Math.min(maxScroll, targetScrollTop + deltaY));

      if (prefersReducedMotion) {
        currentScrollTop = targetScrollTop;
        scrollEl.scrollTop = targetScrollTop;
        syncScrollIndicators();
        return;
      }

      if (!isAnimating) {
        isAnimating = true;
        lastTime = 0;
        rafId = window.requestAnimationFrame(animateScroll);
      }
    };

    boxEl.addEventListener("wheel", onNativeWheel, { passive: false });
    scrollEl.addEventListener("scroll", handleScrollSync, { passive: true });
    window.addEventListener("resize", syncScrollIndicators);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      boxEl.removeEventListener("wheel", onNativeWheel);
      scrollEl.removeEventListener("scroll", handleScrollSync);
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
    <section id="faq" className="mt-14 sm:mt-20 pt-14 pb-8 sm:pb-10 border-t border-slate-200 scroll-mt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Square-styled Framed FAQ Container */}
      <div
        ref={faqBoxRef}
        id="faq-box"
        className="max-w-5xl 2xl:max-w-6xl mx-auto rounded-xl sm:rounded-2xl border-2 border-slate-200 bg-white/95 shadow-sm p-5 sm:p-8"
      >
        {/* Fixed FAQ Header inside Box */}
        <div className="text-center max-w-3xl mx-auto pb-5 sm:pb-6 border-b border-slate-100">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-orange-700 text-xs font-bold mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-orange-600" />
            <span>Got Questions?</span>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="mt-2.5 text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
            PDFKarlo use kar rahe ho? Toh tools, features aur privacy se jude chhote-mote doubts bhi clear kar lo
          </p>
        </div>

        {/* Internally Scrollable FAQ Items (~3-4 cards visible cleanly) */}
        <div className="relative mt-5">
          {canScrollUp && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-white to-transparent z-10 rounded-t-xl"
            />
          )}

          <div
            ref={scrollContainerRef}
            id="faq-scroll-list"
            role="region"
            tabIndex={0}
            aria-label="Frequently Asked Questions (scroll inside to view all 7 questions)"
            onScroll={syncScrollIndicators}
            className="pdfkarlo-faq-scroll max-h-[385px] sm:max-h-[405px] overflow-y-auto space-y-3.5 pr-1.5 sm:pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/70 rounded-xl"
          >
            {HOMEPAGE_FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="p-5 sm:p-6 rounded-xl bg-white border border-slate-200 shadow-2xs hover:border-orange-200 transition-all"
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
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white via-white/60 to-transparent z-10 rounded-b-xl"
            />
          )}
        </div>
      </div>
    </section>
  );
};
