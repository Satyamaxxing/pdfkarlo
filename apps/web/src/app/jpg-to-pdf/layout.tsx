import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JPG to PDF Online Free — Convert JPEG Images to PDF",
  description:
    "Convert multiple JPG/JPEG images into a single clean PDF online for free. Drag to reorder images, pick page sizes (Fit to Image, A4, US Letter), and convert locally with zero uploads.",
  keywords: [
    "JPG to PDF",
    "JPEG to PDF online free",
    "convert images to PDF",
    "combine JPG to PDF in browser",
    "private JPG to PDF converter",
    "JPG ko PDF me kaise badle",
    "PDFKarlo JPG to PDF",
  ],
  alternates: {
    canonical: "https://pdfkarlo.pages.dev/jpg-to-pdf/",
  },
  openGraph: {
    title: "JPG to PDF Online Free — Convert JPEG Images to PDF | PDFKarlo",
    description:
      "Turn JPG and JPEG images into a multi-page PDF locally inside your browser. Reorder photos, preserve aspect ratios, and download instantly.",
    url: "https://pdfkarlo.pages.dev/jpg-to-pdf/",
    siteName: "PDFKarlo",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Convert JPG to PDF Online Free with PDFKarlo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "JPG to PDF Online Free — Convert JPEG Images to PDF | PDFKarlo",
    description:
      "Convert JPG images into PDF privately in your browser. Zero uploads, zero signups, and up to 100 MB per image.",
    images: ["/og-image.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "PDFKarlo JPG to PDF",
      url: "https://pdfkarlo.pages.dev/jpg-to-pdf/",
      description:
        "Free browser-based tool to convert multiple JPG/JPEG images into one PDF document locally with zero server uploads.",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (Web Browser)",
      browserRequirements: "Requires HTML5 and Web Worker capable browser",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Combine multiple JPG/JPEG images into one PDF",
        "Visual image previews, drag-and-drop reordering, and removal",
        "Preserves aspect ratio with Fit to Image, A4, or US Letter sizing",
        "Auto-handles rotated smartphone EXIF photos",
        "Zero server uploads - 100% Web Worker execution",
        "Supports up to 100 MB per image (200 MB combined)",
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://pdfkarlo.pages.dev/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "JPG to PDF",
          item: "https://pdfkarlo.pages.dev/jpg-to-pdf/",
        },
      ],
    },
  ],
};

export default function JpgToPdfLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
