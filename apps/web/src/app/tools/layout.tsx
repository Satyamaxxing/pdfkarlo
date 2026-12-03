import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "All Free PDF Tools | Organize, Convert & Optimize PDFs",
  description:
    "Explore all 10 browser-local PDFKarlo tools in one place: Merge, Split, Rotate, Reorder, Remove PDF Pages, PDF to Word, Word to PDF, JPG to PDF, PDF to JPG, and Compress PDF. 100% free with zero uploads.",
  alternates: {
    canonical: "https://pdfkarlo.pages.dev/tools/",
  },
  openGraph: {
    title: "All Free PDF Tools | PDFKarlo",
    description:
      "Browse every privacy-first browser PDF and document tool offered by PDFKarlo. Zero server uploads and up to 100 MB per file.",
    url: "https://pdfkarlo.pages.dev/tools/",
    siteName: "PDFKarlo",
    type: "website",
  },
};

export default function ToolsDirectoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
