import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Word to PDF Online Free — Convert DOCX to PDF in Browser",
  description:
    "Convert Microsoft Word (.docx) files to PDF online for free. Preserves tables, headings, lists, and embedded images locally in your browser with zero server uploads.",
  keywords: [
    "Word to PDF",
    "DOCX to PDF",
    "convert Word to PDF online free",
    "convert DOCX to PDF without uploading",
    "Word to PDF converter in browser",
    "free private Word to PDF",
    "Word ko PDF me kaise convert kare",
    "PDF Karlo Word to PDF",
  ],
  alternates: {
    canonical: "https://pdfkarlo.pages.dev/word-to-pdf/",
  },
  openGraph: {
    title: "Word to PDF Online Free — Convert DOCX to PDF | PDFKarlo",
    description:
      "Convert .docx Word documents into clean multi-page PDFs locally inside your browser. Zero server uploads, zero watermarks, and 100% free.",
    url: "https://pdfkarlo.pages.dev/word-to-pdf/",
    siteName: "PDFKarlo",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Convert Word to PDF Online Free with PDFKarlo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Word to PDF Online Free — Convert DOCX to PDF | PDFKarlo",
    description:
      "Convert .docx files to PDF privately in your browser. Zero server uploads, zero signups, and 100% free.",
    images: ["/og-image.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "PDFKarlo Word to PDF",
      url: "https://pdfkarlo.pages.dev/word-to-pdf/",
      description:
        "Free browser-based utility to convert Microsoft Word (.docx) documents into portable PDF files locally with zero server uploads.",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any (Web Browser)",
      browserRequirements: "Requires HTML5 and WebAssembly capable browser",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Convert .docx documents to multi-page PDFs locally",
        "Preserves headings, text styles, tables, lists, and images",
        "Live local page previews before exporting",
        "Optional invisible searchable text layer",
        "Zero server uploads - 100% in-browser processing",
        "Supports files up to 100 MB",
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
          name: "Word to PDF",
          item: "https://pdfkarlo.pages.dev/word-to-pdf/",
        },
      ],
    },
  ],
};

export default function WordToPdfLayout({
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
