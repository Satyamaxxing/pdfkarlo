import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WorkspaceUIProvider } from "@/components/WorkspaceUIContext";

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
    "PDF karo",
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
    google: "4hQ2uYZnWEouMs7JNYwRKdUxcIMJrXQDgVW9dvwhY0w",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "PDFKarlo",
  alternateName: ["PDF Karlo", "PDFkaro", "PDF karo", "PDFKarlo Tools"],
  url: "https://pdfkarlo.pages.dev/",
  description:
    "Free browser-based PDF tools to merge, split, compress, rotate, reorder, delete pages, and convert between PDF, Word (.docx), and JPG locally with zero server uploads.",
  inLanguage: "en",
  publisher: {
    "@type": "Organization",
    name: "PDFKarlo",
    url: "https://pdfkarlo.pages.dev/",
    logo: "https://pdfkarlo.pages.dev/logo.png",
    sameAs: [
      "https://github.com/Satyamaxxing",
      "https://x.com/Satyamaxxing",
      "https://www.instagram.com/satyamaxxing/",
      "https://www.linkedin.com/in/satyamaxxing/",
      "https://www.satyamaxxing.in/",
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col bg-white text-slate-900 font-sans">
        <WorkspaceUIProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </WorkspaceUIProvider>
      </body>
    </html>
  );
}
