import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compress PDF Online Free — Shrink PDF Size Locally",
  description:
    "Reduce PDF file size online for free in your browser without server uploads. Recompresses embedded images, compacts PDF object streams, and keeps searchable text and links intact.",
  keywords: [
    "Compress PDF",
    "Compress PDF online free",
    "reduce PDF file size",
    "shrink PDF in browser",
    "private PDF compressor without upload",
    "PDF size kam kaise kare",
    "PDFKarlo Compress PDF",
  ],
  alternates: {
    canonical: "https://pdfkarlo.pages.dev/compress/",
  },
  openGraph: {
    title: "Compress PDF Online Free — Shrink PDF Size Locally | PDFKarlo",
    description:
      "Shrink PDF files directly in browser memory using image optimization and PDF stream compaction while preserving searchable text and hyperlinks.",
    url: "https://pdfkarlo.pages.dev/compress/",
    siteName: "PDFKarlo",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Compress PDF Online Free with PDFKarlo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Compress PDF Online Free — Shrink PDF Size Locally | PDFKarlo",
    description:
      "Compress PDF files locally in your browser with Low, Recommended, and High presets. Zero server uploads.",
    images: ["/og-image.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "PDFKarlo Compress PDF",
      url: "https://pdfkarlo.pages.dev/compress/",
      description:
        "Free browser-local tool to compress PDF documents via embedded image recompression, downsampling, metadata pruning, and PDF object stream compaction.",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any (Web Browser)",
      browserRequirements: "Requires HTML5 Canvas and WebAssembly capable browser",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Pre-compression document structure and image analysis",
        "Low Compression, Recommended, and High Compression presets",
        "Preserves searchable text, vectors, hyperlinks, and annotations",
        "Honest original vs compressed size reporting",
        "Zero server uploads - 100% browser-local execution",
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
          name: "Compress PDF",
          item: "https://pdfkarlo.pages.dev/compress/",
        },
      ],
    },
  ],
};

export default function CompressPdfLayout({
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
