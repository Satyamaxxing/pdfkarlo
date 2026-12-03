"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { MessageSquare, ExternalLink, X, ArrowRight } from "lucide-react";
import { VERIFIED_CONTACT_CHANNELS } from "@/lib/contactChannels";

/**
 * Feedback & Contact section placed immediately below the Homepage FAQ section.
 * Clicking "Get in Touch" reveals an animated selector of verified channels
 * without blocking page interaction, supporting Escape and outside-click dismissal.
 */
export const FeedbackContactSection: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const selectorWrapperRef = useRef<HTMLDivElement | null>(null);
  const ctaButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        ctaButtonRef.current?.focus();
      }
    };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (selectorWrapperRef.current && target && !selectorWrapperRef.current.contains(target)) {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [isOpen]);

  return (
    <section
      id="feedback"
      aria-labelledby="feedback-heading"
      className="mt-2 sm:mt-4 mb-10 sm:mb-14 scroll-mt-20"
    >
      <div className="rounded-3xl bg-white border border-slate-200/90 shadow-sm p-8 sm:p-12 lg:p-14 text-center relative overflow-hidden">
        {/* Subtle decorative orange glow aligned with PDFKarlo aesthetic */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[380px] sm:w-[540px] h-48 bg-orange-400/10 rounded-full blur-3xl"
        />

        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200/80 text-orange-700 text-xs font-bold mb-4">
            <MessageSquare className="w-3.5 h-3.5 text-orange-600" />
            <span>Feedback &amp; Support</span>
          </div>

          <h2
            id="feedback-heading"
            className="font-heading text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight"
          >
            Found something that needs fixing?
          </h2>

          <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
            Spotted a bug, run into trouble with a document, or thought of a feature that would make PDFKarlo more useful? Let us know&mdash;every report goes straight into improving the toolkit.
          </p>

          {/* Interactive CTA & Animated Channel Selector Wrapper */}
          <div ref={selectorWrapperRef} className="mt-7 sm:mt-8 flex flex-col items-center">
            <button
              ref={ctaButtonRef}
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-expanded={isOpen}
              aria-controls="contact-channel-selector"
              className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 active:scale-[0.97] text-white font-bold text-sm sm:text-base shadow-lg shadow-orange-600/20 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 cursor-pointer"
            >
              <span>Get in Touch</span>
              <ArrowRight
                className={`w-4 h-4 transition-transform duration-200 ${
                  isOpen ? "rotate-90" : "group-hover:translate-x-1"
                }`}
              />
            </button>

            {isOpen && (
              <div
                id="contact-channel-selector"
                role="region"
                aria-label="Available contact channels"
                className="animate-contact-panel mt-5 w-full max-w-xl rounded-2xl bg-slate-50/90 border border-slate-200 shadow-lg p-4 sm:p-5 text-left"
              >
                <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-slate-200/80">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Choose how you&apos;d like to connect
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      ctaButtonRef.current?.focus();
                    }}
                    aria-label="Close contact options"
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div
                  role="list"
                  className={`grid grid-cols-1 ${
                    VERIFIED_CONTACT_CHANNELS.length > 1 ? "sm:grid-cols-2" : ""
                  } gap-3`}
                >
                  {VERIFIED_CONTACT_CHANNELS.map((channel, index) => (
                    <a
                      key={channel.id}
                      role="listitem"
                      href={channel.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={channel.ariaLabel}
                      style={{ animationDelay: `${index * 70}ms` }}
                      className="animate-contact-item group flex items-center gap-3.5 p-3.5 rounded-xl bg-white border border-slate-200 hover:border-orange-400 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                    >
                      <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center flex-shrink-0 group-hover:bg-orange-50 group-hover:border-orange-200 group-hover:scale-105 transition-all duration-200">
                        <Image
                          src={channel.iconSrc}
                          alt={channel.iconAlt}
                          width={22}
                          height={22}
                          className="w-5 h-5 object-contain"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-sm font-bold text-slate-900 group-hover:text-orange-700 transition-colors truncate">
                            {channel.platform}
                          </span>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-orange-600 flex-shrink-0 transition-colors" />
                        </div>
                        <div className="text-xs font-semibold text-orange-600 truncate">
                          {channel.handle}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                          {channel.description}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
