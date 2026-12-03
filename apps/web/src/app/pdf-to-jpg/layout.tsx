import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF to JPG Online Free — Convert PDF Pages to High-Res JPG",
  description:
    "Convert PDF pages into crisp JPG images online for free. Choose individual pages or all pages, pick resolution presets, download single JPGs or a ZIP archive with zero server uploads.",
  keywords: [
    "PDF to JPG",
    "PDF to JPG online free",
    "convert PDF to JPEG",
    "PDF to image in browser",
    "extract images from PDF pages",
    "private PDF to JPG converter",
    "PDF ko JPG me convert kare",
    "PDFKarlo PDF to JPG",
  ],
  alternates: {
    canonical: "https://pdfkarlo.pages.dev/pdf-to-jpg/",
  },
  openGraph: {
    title: "PDF to JPG Online Free — Convert PDF Pages to High-Res JPG | PDFKarlo",
    description:
      "Render PDF pages to high-resolution JPG images directly in your browser. Supports single-page JPG and bulk ZIP download with zero uploads.",
    url: "https://pdfkarlo.pages.dev/pdf-to-jpg/",
    siteName: "PDFKarlo",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Convert PDF to JPG Online Free with PDFKarlo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PDF to JPG Online Free — Convert PDF Pages to High-Res JPG | PDFKarlo",
    description:
      "Convert PDF pages to high-resolution JPG images locally inside your browser. 100% free, zero uploads.",
    images: ["/og-image.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "PDFKarlo PDF to JPG",
      url: "https://pdfkarlo.pages.dev/pdf-to-jpg/",
      description:
        "Free browser-based tool to convert PDF pages into high-resolution JPG images locally with zero server uploads.",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (Web Browser)",
      browserRequirements: "Requires HTML5 Canvas and WebAssembly capable browser",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Convert all pages or selected pages to JPG images",
        "Standard (108 DPI), High (144 DPI), and Ultra Crisp (216 DPI) presets",
        "Download individual JPG files or a single ZIP archive",
        "Preserves page rotation and exact aspect ratio",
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
          name: "PDF to JPG",
          item: "https://pdfkarlo.pages.dev/pdf-to-jpg/",
        },
      ],
    },
  ],
};

export default function PdfToJpgLayout({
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
