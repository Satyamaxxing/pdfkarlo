// Contact and support channel definitions for PDFKarlo.
export interface ContactChannel {
  id: string;
  platform: string;
  handle: string;
  description: string;
  href: string;
  iconSrc: string;
  iconAlt: string;
  ariaLabel: string;
  iconStyle: "contained" | "full";
}

const GMAIL_COMPOSE_PARAMS = new URLSearchParams({
  view: "cm",
  fs: "1",
  to: "satyamggacc@gmail.com",
  su: "Hey Satyam! Feedback / Idea for PDFKarlo",
  body: "Hey Satyam,\n\nI was using PDFKarlo and wanted to share something with you:\n\n[Write your bug report, cool feature idea, or just say hi!]\n\nThanks!",
});

/**
 * Verified administrator/project social and contact destinations.
 */
export const VERIFIED_CONTACT_CHANNELS: ContactChannel[] = [
  {
    id: "gmail",
    platform: "Gmail",
    handle: "satyamggacc@gmail.com",
    description: "Email feedback, bugs, or ideas directly",
    href: `https://mail.google.com/mail/?${GMAIL_COMPOSE_PARAMS.toString().replace(/\+/g, "%20")}`,
    iconSrc: "/icons/social/google.png",
    iconAlt: "Google logo for Gmail",
    ariaLabel: "Compose a pre-filled email to satyamggacc@gmail.com in Gmail (opens in new tab)",
    iconStyle: "contained",
  },
  {
    id: "x",
    platform: "X",
    handle: "@Satyamaxxing",
    description: "Quick DMs, updates, and tech posts",
    href: "https://x.com/Satyamaxxing",
    iconSrc: "/icons/social/x.png",
    iconAlt: "X logo",
    ariaLabel: "Visit Satyam K. (@Satyamaxxing) on X (opens in new tab)",
    iconStyle: "full",
  },
  {
    id: "instagram",
    platform: "Instagram",
    handle: "@satyamaxxing",
    description: "Slide into DMs or say hi on IG",
    href: "https://www.instagram.com/satyamaxxing/",
    iconSrc: "/icons/social/instagram.png",
    iconAlt: "Instagram logo",
    ariaLabel: "Visit @satyamaxxing on Instagram (opens in new tab)",
    iconStyle: "full",
  },
  {
    id: "github",
    platform: "GitHub",
    handle: "@Satyamaxxing",
    description: "Explore source code & repositories",
    href: "https://github.com/Satyamaxxing",
    iconSrc: "/icons/social/github.png",
    iconAlt: "GitHub logo",
    ariaLabel: "Visit Satyamaxxing on GitHub (opens in new tab)",
    iconStyle: "contained",
  },
  {
    id: "satyamaxxing",
    platform: "Satyamaxxing",
    handle: "satyamaxxing.in",
    description: "Portfolio — Full-Stack Developer & AI",
    href: "https://www.satyamaxxing.in/",
    iconSrc: "/icons/social/satyamaxxing.webp",
    iconAlt: "Satyamaxxing logo",
    ariaLabel: "Visit Satyam Kumar (Satyamaxxing) portfolio website (opens in new tab)",
    iconStyle: "full",
  },
  {
    id: "linkedin",
    platform: "LinkedIn",
    handle: "in/satyamaxxing",
    description: "Connect & collaborate professionally",
    href: "https://www.linkedin.com/in/satyamaxxing/",
    iconSrc: "/icons/social/linkedin.png",
    iconAlt: "LinkedIn logo",
    ariaLabel: "Visit Satyam K. on LinkedIn (opens in new tab)",
    iconStyle: "full",
  },
];
