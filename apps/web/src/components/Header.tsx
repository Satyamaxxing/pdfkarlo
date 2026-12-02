"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";

const SecurityShieldIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg
    viewBox="-8 -2 116 126"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <clipPath id="hdrShieldInnerClip">
        <path d="M29.2 11.8 Q50 9.0 70.8 11.8 C71.8 21.5 78.5 28.0 91.0 31.4 C91.2 58.0 90.0 75.5 81.2 89.0 C73.5 101.0 62.5 108.5 50.0 113.1 C37.5 108.5 26.5 101.0 18.8 89.0 C10.0 75.5 8.8 58.0 9.0 31.4 C21.5 28.0 28.2 21.5 29.2 11.8 Z" />
      </clipPath>
      <clipPath id="hdrShieldOuterClip">
        <path d="M22.3 2.2 Q50 -0.5 77.7 2.2 C79.0 13.0 84.5 21.8 99.6 24.3 C99.9 56.0 99.6 74.0 90.0 91.5 C82.0 105.5 67.5 114.8 50.0 121.5 C32.5 114.8 18.0 105.5 10.0 91.5 C0.4 74.0 0.1 56.0 0.4 24.3 C15.5 21.8 21.0 13.0 22.3 2.2 Z" />
      </clipPath>
      <linearGradient id="hdrShieldFrame" x1="10" y1="6" x2="88" y2="114" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E2E8F0" />
        <stop offset="28%" stopColor="#FFFFFF" />
        <stop offset="56%" stopColor="#CBD5E1" />
        <stop offset="82%" stopColor="#94A3B8" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
      <linearGradient id="hdrShieldFrameShadow" x1="55" y1="55" x2="96" y2="118" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#475569" stopOpacity="0" />
        <stop offset="45%" stopColor="#334155" stopOpacity="0.65" />
        <stop offset="100%" stopColor="#0F172A" stopOpacity="0.92" />
      </linearGradient>
      <linearGradient id="hdrShieldInnerBevel" x1="25" y1="12" x2="78" y2="112" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#94A3B8" />
        <stop offset="45%" stopColor="#CBD5E1" />
        <stop offset="80%" stopColor="#F8FAFC" />
        <stop offset="100%" stopColor="#FEF3C7" />
      </linearGradient>
      <linearGradient id="hdrShieldFire" x1="16" y1="16" x2="82" y2="108" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E59842" />
        <stop offset="32%" stopColor="#DF7A27" />
        <stop offset="68%" stopColor="#D1401F" />
        <stop offset="100%" stopColor="#BD151A" />
      </linearGradient>
      <linearGradient id="hdrShieldGlossTop" x1="25" y1="10" x2="62" y2="82" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0.40" />
        <stop offset="65%" stopColor="#FFEDD5" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#FED7AA" stopOpacity="0.06" />
      </linearGradient>
      <linearGradient id="hdrShieldGlossLeft" x1="12" y1="18" x2="40" y2="105" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#FDBA74" stopOpacity="0.06" />
      </linearGradient>
    </defs>

    {/* Metallic Chrome Shield Outer Frame */}
    <path
      d="M22.3 2.2 Q50 -0.5 77.7 2.2 C79.0 13.0 84.5 21.8 99.6 24.3 C99.9 56.0 99.6 74.0 90.0 91.5 C82.0 105.5 67.5 114.8 50.0 121.5 C32.5 114.8 18.0 105.5 10.0 91.5 C0.4 74.0 0.1 56.0 0.4 24.3 C15.5 21.8 21.0 13.0 22.3 2.2 Z"
      fill="url(#hdrShieldFrame)"
      stroke="#64748B"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />

    {/* Specular Lower-Right Metallic Shadow & Lower-Left Chrome Flash */}
    <g clipPath="url(#hdrShieldOuterClip)">
      <path
        d="M50 122 L99 122 L102 52 C92 66 78 88 50 116 Z"
        fill="url(#hdrShieldFrameShadow)"
      />
      <path
        d="M0 78 C5 92 14 106 32 117 L28 106 C17 97 10 86 7 72 Z"
        fill="#FFFFFF"
        fillOpacity="0.72"
      />
      <path
        d="M18 1 L82 1 L82 12 C62 8 38 8 18 12 Z"
        fill="#FFFFFF"
        fillOpacity="0.6"
      />
    </g>

    {/* Inner Beveled Chrome Lip */}
    <path
      d="M29.2 11.8 Q50 9.0 70.8 11.8 C71.8 21.5 78.5 28.0 91.0 31.4 C91.2 58.0 90.0 75.5 81.2 89.0 C73.5 101.0 62.5 108.5 50.0 113.1 C37.5 108.5 26.5 101.0 18.8 89.0 C10.0 75.5 8.8 58.0 9.0 31.4 C21.5 28.0 28.2 21.5 29.2 11.8 Z"
      fill="url(#hdrShieldFire)"
      stroke="url(#hdrShieldInnerBevel)"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />

    {/* Glossy Translucent Waves Inside Orange-Red Core */}
    <g clipPath="url(#hdrShieldInnerClip)">
      <path
        d="M6 68 C22 50 56 32 95 33 L95 8 L6 8 Z"
        fill="url(#hdrShieldGlossTop)"
      />
      <path
        d="M36 16 C40 27 36 33 21 43 C17 65 24 85 45 107 C24 92 12 72 13 38 C23 32 32 25 36 16 Z"
        fill="url(#hdrShieldGlossLeft)"
      />
      <path
        d="M64 17 C76 28 84 42 82 58 C78 76 64 90 46 101 C61 82 68 65 69 47 C70 34 67 24 64 17 Z"
        fill="#FDBA74"
        fillOpacity="0.16"
      />
    </g>
  </svg>
);

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu on Escape key press for accessibility
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    if (mobileMenuOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [mobileMenuOpen]);

  return (
    <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-[1560px] mx-auto px-4 sm:px-8 lg:px-12 h-16 sm:h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center group py-1" aria-label="PDFKarlo Home">
          <Image
            src="/logo.png"
            alt="PDFKarlo"
            width={200}
            height={48}
            priority
            className="h-10 sm:h-12 w-auto object-contain group-hover:opacity-90 transition-opacity"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-2 text-sm font-semibold text-slate-600">
          <Link
            href="/#tools"
            className="px-3.5 py-1.5 rounded-lg hover:text-orange-600 hover:bg-orange-50 transition-colors"
          >
            All Tools
          </Link>
          <Link
            href="/security"
            className="px-3.5 py-1.5 rounded-lg hover:text-orange-600 hover:bg-orange-50 transition-colors"
          >
            Privacy & Security
          </Link>
        </nav>

        {/* Right side items: Professional Privacy Seal + Mobile Hamburger */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/security"
            className="flex items-center gap-2.5 sm:gap-3 pl-3 sm:pl-5 sm:border-l sm:border-slate-200 group transition-all"
            title="All PDF processing happens locally in your browser with zero server uploads"
          >
            <SecurityShieldIcon className="w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0 drop-shadow-sm group-hover:scale-105 transition-transform" />
            <div className="flex flex-col text-left">
              <span className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 group-hover:text-orange-600 transition-colors leading-tight">
                100% In-Browser Privacy
              </span>
              <span className="text-[11px] sm:text-xs text-slate-500 font-semibold tracking-tight hidden sm:inline mt-0.5">
                Zero Server Uploads &bull; Local Execution
              </span>
            </div>
          </Link>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden p-2 rounded-xl text-slate-700 hover:text-orange-600 hover:bg-orange-50 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Accessible Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-slate-200 bg-white text-slate-800 px-4 py-3 space-y-1 shadow-lg animate-in slide-in-from-top-2 duration-150"
        >
          <Link
            href="/#tools"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:text-orange-600 hover:bg-orange-50 transition-colors"
          >
            All Tools
          </Link>
          <Link
            href="/security"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:text-orange-600 hover:bg-orange-50 transition-colors"
          >
            Privacy & Security
          </Link>
        </nav>
      )}
    </header>
  );
};
