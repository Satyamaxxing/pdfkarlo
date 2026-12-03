export interface ContactChannel {
  id: string;
  platform: string;
  handle: string;
  description: string;
  href: string;
  iconSrc: string;
  iconAlt: string;
  ariaLabel: string;
}

/**
 * Verified administrator/project contact destinations sourced from the repository.
 * Only channels with verified real URLs in the project are enabled here.
 */
export const VERIFIED_CONTACT_CHANNELS: ContactChannel[] = [
  {
    id: "github-issues",
    platform: "GitHub Issues",
    handle: "Satyamaxxing/pdfkarlo",
    description: "Report a bug, broken PDF, or feature suggestion directly",
    href: "https://github.com/Satyamaxxing/pdfkarlo/issues",
    iconSrc: "/icons/social/github.svg",
    iconAlt: "GitHub official logo",
    ariaLabel: "Open PDFKarlo GitHub Issues to report a bug or suggest a feature (opens in new tab)",
  },
  {
    id: "github-profile",
    platform: "GitHub Profile",
    handle: "@Satyamaxxing",
    description: "View developer profile, repositories, and activity",
    href: "https://github.com/Satyamaxxing",
    iconSrc: "/icons/social/github.svg",
    iconAlt: "GitHub official logo",
    ariaLabel: "Visit Satyamaxxing on GitHub (opens in new tab)",
  },
];
