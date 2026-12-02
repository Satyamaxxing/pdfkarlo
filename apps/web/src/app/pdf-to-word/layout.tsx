import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF to Word Online Free — Convert PDF to Editable DOCX",
  description:
    "Convert PDF files to editable Microsoft Word (.docx) documents online for free. Preserves text, headings, tables, and images locally in your browser with zero server uploads.",
  keywords: [
    "PDF to Word",
    "PDF to Word online free",
    "convert PDF to DOCX",
    "PDF to DOCX in browser",
    "PDF to Word converter without uploading",
    "free private PDF to Word",
    "PDF ko Word me kaise convert kare",
    "PDF Karlo PDF to Word",
  ],
  alternates: {
    canonical: "https://pdfkarlo.pages.dev/pdf-to-word/",
  },
  openGraph: {
    title: "PDF to Word Online Free — Convert PDF to Editable DOCX | PDFKarlo",
    description:
      "Convert PDF documents to editable .docx files locally inside your browser. Extracts text, tables, headings, and embedded images with zero server uploads.",
    url: "https://pdfkarlo.pages.dev/pdf-to-word/",
    siteName: "PDFKarlo",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Convert PDF to Word Online Free with PDFKarlo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PDF to Word Online Free — Convert PDF to Editable DOCX | PDFKarlo",
    description:
      "Convert PDF files to .docx privately in your browser. Zero server uploads, zero signups, and 100% free.",
    images: ["/og-image.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "PDFKarlo PDF to Word",
      url: "https://pdfkarlo.pages.dev/pdf-to-word/",
      description:
        "Free browser-based utility to convert PDF files into editable Microsoft Word (.docx) documents locally with zero server uploads.",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any (Web Browser)",
      browserRequirements: "Requires HTML5 and WebAssembly capable browser",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Convert PDF to editable .docx format locally",
        "Extracts text runs, bold/italic styles, headings, and lists",
        "Detects bordered and columnar tables",
        "Preserves embedded raster images (PNG/JPEG)",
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
          name: "PDF to Word",
          item: "https://pdfkarlo.pages.dev/pdf-to-word/",
        },
      ],
    },
  ],
};

export default function PdfToWordLayout({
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
