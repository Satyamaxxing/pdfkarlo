import type { Metadata } from "next";
import { buildToolPageJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "Rotate PDF Pages Online Free — Fix Orientation",
  description:
    "Rotate individual or all PDF pages by 90°, 180°, or 270° permanently online for free. Preview full resolution locally in your browser with zero uploads.",
  keywords: [
    "rotate PDF online",
    "rotate PDF pages",
    "rotate individual PDF pages",
    "change PDF page orientation",
    "permanent PDF rotation",
    "rotate PDF 90 degrees",
    "PDF rotate kaise kare",
    "PDF Karlo rotate",
  ],
  alternates: {
    canonical: "https://pdfkarlo.pages.dev/rotate/",
  },
  openGraph: {
    title: "Rotate PDF Pages Online Free — Fix Orientation | PDFKarlo",
    description:
      "Rotate document pages by 90, 180, or 270 degrees with persistent orientation preservation. 100% local client-side processing with zero server uploads.",
    url: "https://pdfkarlo.pages.dev/rotate/",
    siteName: "PDFKarlo",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Rotate PDF Pages Online with PDFKarlo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rotate PDF Pages Online Free — Fix Orientation | PDFKarlo",
    description:
      "Rotate PDF pages individually or in bulk locally in your browser with zero server uploads.",
    images: ["/og-image.png"],
  },
};

const jsonLd = buildToolPageJsonLd({
  slug: "rotate",
  name: "PDFKarlo Rotate PDF",
  breadcrumbName: "Rotate PDF",
  description:
    "Free browser-based utility to rotate individual or all PDF pages by 90, 180, or 270 degrees with permanent orientation preservation.",
  applicationCategory: "BusinessApplication",
  featureList: [
    "Rotate individual pages or all pages at once",
    "Bidirectional rotation (CW +90°, CCW -90°, 180° flip)",
    "Instant visual preview with high-resolution page modal",
    "Zero server uploads - 100% client-side execution",
    "Supports files up to 100 MB",
  ],
});

export default function RotateLayout({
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
