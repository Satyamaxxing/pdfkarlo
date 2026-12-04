import type { Metadata } from "next";
import { buildToolPageJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "Reorder PDF Pages Online — Rearrange PDF Free",
  description:
    "Drag and drop to reorder or reverse PDF pages online for free. Preview every sheet locally in your browser and export your arranged PDF with zero uploads.",
  keywords: [
    "reorder PDF pages",
    "rearrange PDF pages",
    "change PDF page order",
    "organize PDF pages",
    "arrange PDF pages online",
    "drag and drop PDF pages",
    "PDF page sequence change",
    "PDF Karlo reorder",
  ],
  alternates: {
    canonical: "https://pdfkarlo.pages.dev/reorder/",
  },
  openGraph: {
    title: "Reorder PDF Pages Online — Rearrange PDF Free | PDFKarlo",
    description:
      "Visually resequence document pages via client-side preview and drag-and-drop orchestration. 100% local processing with zero server uploads.",
    url: "https://pdfkarlo.pages.dev/reorder/",
    siteName: "PDFKarlo",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Reorder PDF Pages Online with PDFKarlo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Reorder PDF Pages Online — Rearrange PDF Free | PDFKarlo",
    description:
      "Rearrange PDF page sequence visually with drag and drop locally in your browser with zero uploads.",
    images: ["/og-image.png"],
  },
};

const jsonLd = buildToolPageJsonLd({
  slug: "reorder",
  name: "PDFKarlo Reorder PDF Pages",
  breadcrumbName: "Reorder Pages",
  description:
    "Free browser-based utility to rearrange, sort, or reverse the page order of any PDF document visually via drag and drop.",
  applicationCategory: "BusinessApplication",
  featureList: [
    "Drag-and-drop visual page reordering",
    "Quick position buttons (Move to Start, Left, Right, End)",
    "One-click Reverse Order and Reset to Original",
    "Instant live page thumbnail previews",
    "Zero server uploads - 100% browser-local processing",
    "Supports files up to 100 MB",
  ],
});

export default function ReorderLayout({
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
