import type { Metadata, Viewport } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WorkspaceUIProvider } from "@/components/WorkspaceUIContext";
import { PwaInstallPrompt } from "@/components/PwaInstallPrompt";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { getGlobalSiteJsonLd } from "@/lib/structuredData";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pdfkarlo.pages.dev"),
  title: {
    default: "PDFKarlo – Free Online PDF Tools | Merge, Compress & Convert",
    template: "%s | PDFKarlo",
  },
  description:
    "Free browser-based PDF tools: merge, split, compress, rotate, reorder, delete pages, and convert PDF, Word & JPG with zero uploads and no signup.",
  keywords: [
    "PDFKarlo",
    "PDF Karlo",
    "PDF Karlo",
    "free PDF tools",
    "free online PDF editor",
    "PDF tools online",
    "merge PDF online free",
    "split PDF online",
    "rotate PDF online",
    "reorder PDF pages",
    "remove PDF pages",
    "PDF to Word online free",
    "Word to PDF online free",
    "PDF to JPG online free",
    "JPG to PDF online free",
    "Compress PDF online free",
    "convert PDF to DOCX in browser",
    "convert DOCX to PDF without uploading",
    "PDF tools without signup",
    "private in-browser PDF editor",
    "PDF ka kaam online karo free mein",
  ],
  authors: [{ name: "Satyam Kumar (Satyamaxxing)", url: "https://www.satyamaxxing.in/" }],
  creator: "Satyam Kumar (Satyamaxxing)",
  publisher: "PDFKarlo",
  applicationName: "PDFKarlo",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "PDFKarlo",
    statusBarStyle: "default",
  },
  openGraph: {
    title: "PDFKarlo – Free Online PDF Tools | Merge, Compress & Convert",
    description:
      "Merge, split, compress, rotate, and convert PDF, Word & JPG files locally inside your browser. Zero server uploads, no signup, and free.",
    url: "https://pdfkarlo.pages.dev/",
    siteName: "PDFKarlo",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "PDFKarlo – Free Online PDF Tools Processed Privately in Browser",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PDFKarlo – Free Online PDF Tools | Merge, Compress & Convert",
    description:
      "Merge, split, compress, rotate, and convert PDF, Word & JPG files directly in your browser with zero server uploads and no signup.",
    images: ["/og-image.png"],
  },
  verification: {
    google: [
      "4hQ2uYZnWEouMs7JNYwRKdUxcIMJrXQDgVW9dvwhY0w",
      "h550btjzqrUZ7aCgFw5RkfICkdl_V9QV__y-u-u8nX8",
    ],
  },
};

const websiteJsonLd = getGlobalSiteJsonLd();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ea580c",
};

const PWA_EARLY_CAPTURE_SCRIPT = `(function(){try{var s=window.__pdfkarloPwa=window.__pdfkarloPwa||{deferredPrompt:null,installed:false};var m=function(){var u=navigator.userAgent||"";var t=navigator.maxTouchPoints||0;var ios=/iphone|ipad|ipod/i.test(u)||(/macintosh/i.test(u)&&t>1);var mob=ios||/android|mobile|tablet|silk|kindle/i.test(u);var w=window.innerWidth||0;return mob?w<1024:w<768;};var st=function(){return navigator.standalone===true||(window.matchMedia&&(window.matchMedia("(display-mode: standalone)").matches||window.matchMedia("(display-mode: minimal-ui)").matches||window.matchMedia("(display-mode: fullscreen)").matches));};window.addEventListener("beforeinstallprompt",function(e){if(!st()&&m()){e.preventDefault();s.deferredPrompt=e;}});window.addEventListener("appinstalled",function(){s.deferredPrompt=null;s.installed=true;});}catch(_){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${outfit.variable} ${plusJakartaSans.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script dangerouslySetInnerHTML={{ __html: PWA_EARLY_CAPTURE_SCRIPT }} />
      </head>
      <body className="antialiased min-h-screen flex flex-col bg-white text-slate-900 font-sans">
        <WorkspaceUIProvider>
          <Header />
          <main className="flex-1 pb-16 md:pb-0">{children}</main>
          <Footer />
          <PwaInstallPrompt />
          <MobileBottomNav />
        </WorkspaceUIProvider>
      </body>
    </html>
  );
}
