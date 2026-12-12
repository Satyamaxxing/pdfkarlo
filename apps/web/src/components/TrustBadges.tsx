// Custom SVG trust badges highlighting local-only execution.
import React from "react";

export const ZeroServerUploadsShieldSvg: React.FC<{ className?: string }> = ({
  className = "w-9 h-9 sm:w-10 sm:h-10",
}) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="trustBrowserFrame" x1="4" y1="5" x2="31" y2="30" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="65%" stopColor="#F1F5F9" />
        <stop offset="100%" stopColor="#CBD5E1" />
      </linearGradient>
      <linearGradient id="trustBrowserBar" x1="4" y1="5" x2="30" y2="11" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
      <linearGradient id="trustShieldChrome" x1="18" y1="13" x2="36" y2="37" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F8FAFC" />
        <stop offset="45%" stopColor="#E2E8F0" />
        <stop offset="80%" stopColor="#94A3B8" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="trustShieldCore" x1="20" y1="15" x2="35" y2="35" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="40%" stopColor="#EA580C" />
        <stop offset="100%" stopColor="#B91C1C" />
      </linearGradient>
    </defs>

    {/* Local Browser Card */}
    <rect
      x="3.5"
      y="5.5"
      width="27"
      height="22"
      rx="4.5"
      fill="url(#trustBrowserFrame)"
      stroke="#64748B"
      strokeWidth="1.5"
    />
    {/* Navy Browser Header Bar */}
    <path
      d="M4.25 10C4.25 7.92893 5.92893 6.25 8 6.25H26C28.0711 6.25 29.75 7.92893 29.75 10V11.5H4.25V10Z"
      fill="url(#trustBrowserBar)"
    />
    <circle cx="8" cy="8.9" r="1.15" fill="#F97316" />
    <circle cx="11.5" cy="8.9" r="1.15" fill="#FBBF24" />
    <circle cx="15" cy="8.9" r="1.15" fill="#94A3B8" />

    {/* Browser Content Placeholders (Local Sandbox UI) */}
    <rect x="7.5" y="15" width="10" height="2.4" rx="1.2" fill="#CBD5E1" />
    <rect x="7.5" y="19.5" width="7.5" height="2.4" rx="1.2" fill="#E2E8F0" />

    {/* Overlapping Glossy Chrome + Orange Privacy Shield */}
    <path
      d="M27.5 13.5L18.5 16.8V23.4C18.5 29.1 22.3 34.3 27.5 36.2C32.7 34.3 36.5 29.1 36.5 23.4V16.8L27.5 13.5Z"
      fill="url(#trustShieldChrome)"
      stroke="#475569"
      strokeWidth="1.25"
      strokeLinejoin="round"
    />
    <path
      d="M27.5 15.6L20.4 18.2V23.4C20.4 27.9 23.4 32.1 27.5 33.7C31.6 32.1 34.6 27.9 34.6 23.4V18.2L27.5 15.6Z"
      fill="url(#trustShieldCore)"
      stroke="#E2E8F0"
      strokeWidth="0.85"
      strokeLinejoin="round"
    />
    {/* Gloss Highlight on Shield */}
    <path
      d="M20.9 24.5C23.5 22 28.5 19.6 34.1 19.6V18.4L27.5 16L20.9 18.4V24.5Z"
      fill="#FFF7ED"
      fillOpacity="0.32"
    />
    {/* Crisp Checkmark */}
    <path
      d="M24.2 24.4L26.5 26.7L31.1 21.8"
      stroke="#FFFFFF"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ClientSideWebWorkersChipSvg: React.FC<{ className?: string }> = ({
  className = "w-9 h-9 sm:w-10 sm:h-10",
}) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="trustChipPins" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#94A3B8" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="trustChipBezel" x1="8" y1="8" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="45%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="trustChipDie" x1="10" y1="10" x2="30" y2="30" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
      <linearGradient id="trustChipCoreGlow" x1="14" y1="14" x2="26" y2="26" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FB923C" />
        <stop offset="45%" stopColor="#EA580C" />
        <stop offset="100%" stopColor="#B91C1C" />
      </linearGradient>
    </defs>

    {/* Brushed Metallic Processor Pins */}
    <path
      d="M14 4V8M20 4V8M26 4V8M14 32V36M20 32V36M26 32V36M4 14H8M4 20H8M4 26H8M32 14H36M32 20H36M32 26H36"
      stroke="url(#trustChipPins)"
      strokeWidth="2.4"
      strokeLinecap="round"
    />

    {/* Outer Chrome Bezel */}
    <rect
      x="7.5"
      y="7.5"
      width="25"
      height="25"
      rx="6"
      fill="url(#trustChipBezel)"
      stroke="#64748B"
      strokeWidth="1.2"
    />

    {/* Deep Navy Silicon Substrate */}
    <rect x="10.2" y="10.2" width="19.6" height="19.6" rx="4" fill="url(#trustChipDie)" />

    {/* Subtle Corner Gold/Orange Bus Nodes */}
    <circle cx="13" cy="13" r="1" fill="#FB923C" />
    <circle cx="27" cy="13" r="1" fill="#FB923C" />
    <circle cx="13" cy="27" r="1" fill="#64748B" />
    <circle cx="27" cy="27" r="1" fill="#64748B" />

    {/* High-Contrast Glossy Orange Worker Core */}
    <rect
      x="14"
      y="14"
      width="12"
      height="12"
      rx="3"
      fill="url(#trustChipCoreGlow)"
      stroke="#FED7AA"
      strokeWidth="0.8"
    />
    {/* Subtle Diagonal Glass Shine */}
    <path
      d="M14.5 21.5C17 18.5 21 16.2 25.5 16.2V14.5H14.5V21.5Z"
      fill="#FFF7ED"
      fillOpacity="0.28"
    />
    {/* Crisp Multi-Thread Execution Bolt */}
    <path
      d="M20.8 16L17.4 20.5H20L19.2 24L22.6 19.5H20L20.8 16Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const ZeroTrackingVaultLockSvg: React.FC<{ className?: string }> = ({
  className = "w-9 h-9 sm:w-10 sm:h-10",
}) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="trustLockChromeShackle" x1="12" y1="4" x2="28" y2="18" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="45%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="trustLockOuterChrome" x1="8" y1="15" x2="32" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F8FAFC" />
        <stop offset="50%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="trustLockVaultFace" x1="10" y1="17" x2="30" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="42%" stopColor="#EA580C" />
        <stop offset="100%" stopColor="#B91C1C" />
      </linearGradient>
    </defs>

    {/* Brushed Chrome Outer Shackle Silhouette */}
    <path
      d="M13.5 16.5V11.5C13.5 7.9 16.4 5 20 5C23.6 5 26.5 7.9 26.5 11.5V16.5"
      stroke="#475569"
      strokeWidth="5.4"
      strokeLinecap="round"
    />
    <path
      d="M13.5 16.5V11.5C13.5 7.9 16.4 5 20 5C23.6 5 26.5 7.9 26.5 11.5V16.5"
      stroke="url(#trustLockChromeShackle)"
      strokeWidth="3.6"
      strokeLinecap="round"
    />

    {/* Vault Metallic Housing */}
    <rect
      x="7.5"
      y="15"
      width="25"
      height="20.5"
      rx="5.5"
      fill="url(#trustLockOuterChrome)"
      stroke="#64748B"
      strokeWidth="1.2"
    />
    {/* Glossy Orange-Crimson Vault Core Plate */}
    <rect
      x="9.8"
      y="17.2"
      width="20.4"
      height="16.1"
      rx="3.8"
      fill="url(#trustLockVaultFace)"
      stroke="#E2E8F0"
      strokeWidth="0.8"
    />
    {/* Diagonal Gloss Highlight */}
    <path
      d="M10.2 26.5C14 23 20.5 20.2 29.8 20.2V17.6H10.2V26.5Z"
      fill="#FFF7ED"
      fillOpacity="0.28"
    />

    {/* Dark Navy Keyhole Emblem with White Specular Center */}
    <circle cx="20" cy="23.8" r="3.4" fill="#0F172A" fillOpacity="0.25" />
    <circle cx="20" cy="23.5" r="2.3" fill="#FFFFFF" />
    <path d="M20 25.5V29.2" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export const WhyInBrowserEmblemSvg: React.FC<{ className?: string }> = ({
  className = "w-10 h-10 sm:w-12 sm:h-12",
}) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="whyBrowserFrame" x1="4" y1="7" x2="39" y2="37" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="60%" stopColor="#F1F5F9" />
        <stop offset="100%" stopColor="#CBD5E1" />
      </linearGradient>
      <linearGradient id="whyBrowserBar" x1="4" y1="7" x2="39" y2="15" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
      <linearGradient id="whyDocChromeRim" x1="21" y1="16" x2="43" y2="43" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="50%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="whyDocCore" x1="22" y1="17" x2="42" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FB923C" />
        <stop offset="45%" stopColor="#EA580C" />
        <stop offset="100%" stopColor="#B91C1C" />
      </linearGradient>
      <linearGradient id="whyDocFold" x1="34" y1="17" x2="41" y2="24" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FED7AA" />
        <stop offset="100%" stopColor="#F97316" />
      </linearGradient>
    </defs>

    {/* Metallic Chrome & White Browser Sandbox Frame */}
    <rect
      x="4"
      y="7"
      width="35"
      height="29"
      rx="5.5"
      fill="url(#whyBrowserFrame)"
      stroke="#64748B"
      strokeWidth="1.5"
    />

    {/* Dark Navy Browser Header Bar */}
    <path
      d="M4.75 12.5C4.75 9.87665 6.87665 7.75 9.5 7.75H33.5C36.1234 7.75 38.25 9.87665 38.25 12.5V15H4.75V12.5Z"
      fill="url(#whyBrowserBar)"
    />
    <circle cx="9.5" cy="11.4" r="1.4" fill="#F97316" />
    <circle cx="13.8" cy="11.4" r="1.4" fill="#FBBF24" />
    <circle cx="18.1" cy="11.4" r="1.4" fill="#94A3B8" />

    {/* Browser Workspace Subtle Guide Lines */}
    <rect x="8.5" y="19.5" width="12" height="2.6" rx="1.3" fill="#CBD5E1" />
    <rect x="8.5" y="24.5" width="9" height="2.6" rx="1.3" fill="#E2E8F0" />
    <rect x="8.5" y="29.5" width="10.5" height="2.6" rx="1.3" fill="#E2E8F0" />

    {/* Floating Local PDF Card with Chrome Rim & Orange-Crimson Gloss */}
    <path
      d="M22.5 16.5H35.2L42.5 23.8V38.5C42.5 40.433 40.933 42 39 42H22.5C20.567 42 19 40.433 19 38.5V20C19 18.067 20.567 16.5 22.5 16.5Z"
      fill="url(#whyDocChromeRim)"
      stroke="#475569"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <path
      d="M23.2 18.2H34.5L40.8 24.5V37.8C40.8 39.2 39.7 40.3 38.3 40.3H23.2C21.8 40.3 20.7 39.2 20.7 37.8V20.7C20.7 19.3 21.8 18.2 23.2 18.2Z"
      fill="url(#whyDocCore)"
    />
    {/* Diagonal Glass Gloss on Orange Document */}
    <path
      d="M21 31C25.5 26.8 31.8 24.2 40.5 24.5L34.5 18.4H23.2C21.9 18.4 21 19.4 21 20.7V31Z"
      fill="#FFF7ED"
      fillOpacity="0.28"
    />
    {/* Glossy Corner Highlight */}
    <path
      d="M34.5 18.2V22.8C34.5 23.7389 35.2611 24.5 36.2 24.5H40.8L34.5 18.2Z"
      fill="url(#whyDocFold)"
    />
    {/* Crisp Document Lines */}
    <rect x="24.5" y="27.2" width="12.2" height="2.2" rx="1.1" fill="#FFFFFF" fillOpacity="0.95" />
    <rect x="24.5" y="31.4" width="9.2" height="2.2" rx="1.1" fill="#FFFFFF" fillOpacity="0.82" />
    <rect x="24.5" y="35.6" width="6.5" height="2.2" rx="1.1" fill="#FED7AA" />
  </svg>
);

export const AllFreeChillBadgeSvg: React.FC<{ className?: string }> = ({
  className = "w-9 h-9 sm:w-10 sm:h-10",
}) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="trustFreeChrome" x1="5" y1="5" x2="35" y2="35" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="45%" stopColor="#CBD5E1" />
        <stop offset="82%" stopColor="#94A3B8" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="trustFreeNavy" x1="8" y1="8" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
      <linearGradient id="trustFreeCore" x1="9" y1="9" x2="31" y2="31" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FB923C" />
        <stop offset="45%" stopColor="#EA580C" />
        <stop offset="100%" stopColor="#B91C1C" />
      </linearGradient>
    </defs>

    {/* Outer Brushed Chrome Coin Ring */}
    <circle
      cx="20"
      cy="20"
      r="16.2"
      fill="url(#trustFreeChrome)"
      stroke="#64748B"
      strokeWidth="1.25"
    />

    {/* Dark Navy Precision Bezel */}
    <circle cx="20" cy="20" r="13.5" fill="url(#trustFreeNavy)" />

    {/* Glossy Orange-Crimson Center Medallion */}
    <circle
      cx="20"
      cy="20"
      r="11.6"
      fill="url(#trustFreeCore)"
      stroke="#E2E8F0"
      strokeWidth="0.7"
    />

    {/* Diagonal Glass Gloss on Top Half */}
    <path
      d="M9.4 22.8C12.2 18.8 18.2 15.8 30.8 16C28.8 11.4 24.7 8.8 20 8.8C13.8 8.8 8.8 13.8 8.8 20C8.8 21 9 21.9 9.4 22.8Z"
      fill="#FFF7ED"
      fillOpacity="0.26"
    />

    {/* Crisp Vector "₹0" (Sab Free Hai) */}
    <path
      d="M12.7 15.4H18.4M12.7 18.2H18.1M14.7 15.4C17.1 15.4 17.4 20.3 13.4 20.6L17.6 24.8"
      stroke="#FFFFFF"
      strokeWidth="2.0"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x="20.7"
      y="15.3"
      width="5.6"
      height="9.4"
      rx="2.8"
      stroke="#FFFFFF"
      strokeWidth="2.0"
    />
  </svg>
);

/**
 * Custom SVG 5: Magic-Byte Validation (Layered binary shield with verified check)
 */
export const MagicByteValidationSvg: React.FC<{ className?: string }> = ({
  className = "w-11 h-11",
}) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="mbvBg" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF7ED" />
        <stop offset="100%" stopColor="#FFEDD5" />
      </linearGradient>
      <linearGradient id="mbvShield" x1="12" y1="9" x2="36" y2="39" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FB923C" />
        <stop offset="55%" stopColor="#EA580C" />
        <stop offset="100%" stopColor="#C2410C" />
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="42" height="42" rx="12" fill="url(#mbvBg)" stroke="#FED7AA" strokeWidth="1.5" />
    <path
      d="M24 9.5L13 14.2V23.2C13 30.4 17.7 36.8 24 38.8C30.3 36.8 35 30.4 35 23.2V14.2L24 9.5Z"
      fill="url(#mbvShield)"
    />
    <path
      d="M24 12.2L15.6 15.8V23C15.6 28.7 19.2 33.9 24 35.7C28.8 33.9 32.4 28.7 32.4 23V15.8L24 12.2Z"
      stroke="#FFFFFF"
      strokeOpacity="0.35"
      strokeWidth="1.2"
    />
    <path
      d="M19.4 24.1L22.5 27.2L28.8 20.8"
      stroke="#FFFFFF"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Custom SVG 6: In-Browser Web Workers (Multi-pin processor with glowing orange core)
 */
export const InBrowserWorkersSvg: React.FC<{ className?: string }> = ({
  className = "w-11 h-11",
}) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="ibwBg" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF7ED" />
        <stop offset="100%" stopColor="#FFEDD5" />
      </linearGradient>
      <linearGradient id="ibwCore" x1="15" y1="15" x2="33" y2="33" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FB923C" />
        <stop offset="100%" stopColor="#EA580C" />
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="42" height="42" rx="12" fill="url(#ibwBg)" stroke="#FED7AA" strokeWidth="1.5" />
    <g stroke="#EA580C" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="9" x2="18" y2="12.5" />
      <line x1="24" y1="9" x2="24" y2="12.5" />
      <line x1="30" y1="9" x2="30" y2="12.5" />
      <line x1="18" y1="35.5" x2="18" y2="39" />
      <line x1="24" y1="35.5" x2="24" y2="39" />
      <line x1="30" y1="35.5" x2="30" y2="39" />
      <line x1="9" y1="18" x2="12.5" y2="18" />
      <line x1="9" y1="24" x2="12.5" y2="24" />
      <line x1="9" y1="30" x2="12.5" y2="30" />
      <line x1="35.5" y1="18" x2="39" y2="18" />
      <line x1="35.5" y1="24" x2="39" y2="24" />
      <line x1="35.5" y1="30" x2="39" y2="30" />
    </g>
    <rect x="13" y="13" width="22" height="22" rx="5" fill="#0F172A" />
    <rect x="17" y="17" width="14" height="14" rx="3" fill="url(#ibwCore)" />
    <circle cx="24" cy="24" r="2.6" fill="#FFFFFF" />
  </svg>
);

/**
 * Custom SVG 7: Permissive Open-Source Foundation (Layered code window with crisp brackets)
 */
export const OpenSourceFoundationSvg: React.FC<{ className?: string }> = ({
  className = "w-11 h-11",
}) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="osfBg" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF7ED" />
        <stop offset="100%" stopColor="#FFEDD5" />
      </linearGradient>
      <linearGradient id="osfBar" x1="11" y1="12" x2="37" y2="18" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FB923C" />
        <stop offset="100%" stopColor="#EA580C" />
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="42" height="42" rx="12" fill="url(#osfBg)" stroke="#FED7AA" strokeWidth="1.5" />
    <rect x="10.5" y="12" width="27" height="24" rx="4.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
    <path d="M10.5 16.5C10.5 14.0147 12.5147 12 15 12H33C35.4853 12 37.5 14.0147 37.5 16.5V18.5H10.5V16.5Z" fill="url(#osfBar)" />
    <circle cx="15" cy="15.3" r="1.1" fill="#FFFFFF" />
    <circle cx="18.5" cy="15.3" r="1.1" fill="#FFFFFF" />
    <path d="M19.5 23.5L15.8 27L19.5 30.5" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M28.5 23.5L32.2 27L28.5 30.5" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M25.4 22.5L22.6 31.5" stroke="#EA580C" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);
