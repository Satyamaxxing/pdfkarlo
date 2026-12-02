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
