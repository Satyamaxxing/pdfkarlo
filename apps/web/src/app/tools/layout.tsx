import type { Metadata } from "next";
import { getLiveTools } from "@/lib/toolsRegistry";
import { getToolsDirectoryJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "All Free Online PDF Tools Directory (10 Tools)",
  description:
    "Browse all 10 free PDFKarlo browser tools: merge, split, compress, rotate, reorder, delete pages, and convert PDF, Word & JPG locally with zero server uploads.",
  alternates: {
    canonical: "https://pdfkarlo.pages.dev/tools/",
  },
  openGraph: {
    title: "All Free Online PDF Tools Directory (10 Tools) | PDFKarlo",
    description:
      "Explore every privacy-first browser PDF and document tool offered by PDFKarlo. Zero server uploads and up to 100 MB per file.",
    url: "https://pdfkarlo.pages.dev/tools/",
    siteName: "PDFKarlo",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "PDFKarlo All 10 Free Online PDF Tools Directory",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "All Free Online PDF Tools Directory (10 Tools) | PDFKarlo",
    description:
      "Merge, split, compress, rotate, reorder, delete pages, and convert PDF, Word & JPG locally in your browser. Zero uploads.",
    images: ["/og-image.png"],
  },
};

const toolsDirectoryJsonLd = getToolsDirectoryJsonLd(getLiveTools());

export default function ToolsDirectoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolsDirectoryJsonLd) }}
      />
      {children}
    </>
  );
}
