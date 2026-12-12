// Feedback and contact section for user bug reports and ideas.
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, X, ArrowUpRight } from "lucide-react";
import { VERIFIED_CONTACT_CHANNELS } from "@/lib/contactChannels";

/**
 * Feedback & Contact section placed immediately below the Homepage FAQ section.
 * Clicking "Get My Socials" opens a centered popup dialog displaying all verified
 * social & contact destinations with staggered pop-in animation, Escape/backdrop dismissal,
 * and clean focus restoration.
 */
export const FeedbackContactSection: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const ctaButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const closePopup = useCallback(() => {
    setIsOpen(false);
    requestAnimationFrame(() => {
      ctaButtonRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closePopup();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closePopup]);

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
          <h2
            id="feedback-heading"
            className="font-heading text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight"
          >
            Found something that needs fixing?
          </h2>

          <p className="mt-3 sm:mt-4 text-base sm:text-lg font-medium text-slate-600 leading-relaxed">
            Kuch scene hogya? Ya dimag mein koi cool idea? Jo bhi ho sab bindaas drop kardo, We are all ears!
          </p>

          <div className="mt-7 sm:mt-8 flex justify-center">
            <button
              ref={ctaButtonRef}
              type="button"
              onClick={() => setIsOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={isOpen}
              aria-controls="contact-channel-selector"
              className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 active:scale-[0.97] text-white font-bold text-sm sm:text-base shadow-lg shadow-orange-600/20 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 cursor-pointer"
            >
              <span>Get My Socials</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) closePopup();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/45 backdrop-blur-xs"
        >
          <div
            id="contact-channel-selector"
            role="dialog"
            aria-modal="true"
            aria-labelledby="socials-modal-title"
            className="animate-contact-panel w-full max-w-2xl lg:max-w-4xl max-h-[88vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl p-5 sm:p-7 text-left"
          >
            <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-slate-100">
              <div>
                <h3
                  id="socials-modal-title"
                  className="font-heading text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight"
                >
                  Connect with Satyam
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Pick any platform below to reach out, report bugs, or explore my work.
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closePopup}
                aria-label="Close socials popup"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              role="list"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5"
            >
              {VERIFIED_CONTACT_CHANNELS.map((channel, index) => (
                <a
                  key={channel.id}
                  role="listitem"
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={channel.ariaLabel}
                  style={{ animationDelay: `${index * 45}ms` }}
                  className="animate-contact-item group flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50/60 hover:bg-white border border-slate-200 hover:border-orange-400 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                >
                  {channel.iconStyle === "full" ? (
                    <div className="w-11 h-11 rounded-xl overflow-hidden flex-shrink-0 ring-1 ring-slate-200/80 group-hover:scale-105 transition-transform duration-200">
                      <img
                        src={channel.iconSrc}
                        alt={channel.iconAlt}
                        width={44}
                        height={44}
                        loading="eager"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-white border border-slate-200/90 p-2 flex items-center justify-center flex-shrink-0 group-hover:bg-orange-50/70 group-hover:border-orange-200 group-hover:scale-105 transition-all duration-200">
                      <img
                        src={channel.iconSrc}
                        alt={channel.iconAlt}
                        width={28}
                        height={28}
                        loading="eager"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}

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
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug line-clamp-2">
                      {channel.description}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
