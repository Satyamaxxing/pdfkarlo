import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, FileText, AlertCircle, Scale } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Use — Free Client-Side PDF Utilities",
  description:
    "Review PDFKarlo's terms of use covering free browser-local PDF utilities, supported 100 MB/500-page client limits, formatting expectations, and user responsibility.",
  alternates: {
    canonical: "https://pdfkarlo.pages.dev/terms/",
  },
  openGraph: {
    title: "Terms of Use — Free Client-Side PDF Utilities | PDFKarlo",
    description:
      "Clear terms for using PDFKarlo's free client-side PDF, Word, and JPG tools, including technical limits and conversion expectations.",
    url: "https://pdfkarlo.pages.dev/terms/",
    siteName: "PDFKarlo",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "PDFKarlo Terms of Use",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Use — Free Client-Side PDF Utilities | PDFKarlo",
    description:
      "Terms governing use of PDFKarlo browser-local PDF, Word, and JPG utilities.",
    images: ["/og-image.png"],
  },
};

const termsJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      name: "Terms of Use — PDFKarlo",
      url: "https://pdfkarlo.pages.dev/terms/",
      description:
        "Terms of Use for PDFKarlo free client-side document utilities, practical browser memory limits, and warranty disclaimers.",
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
          name: "Terms of Use",
          item: "https://pdfkarlo.pages.dev/terms/",
        },
      ],
    },
  ],
};

export default function TermsOfUsePage() {
  return (
    <div className="pdfkarlo-container py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(termsJsonLd) }}
      />

      <div className="max-w-4xl mx-auto space-y-8">
        <div className="pb-6 border-b border-slate-200">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-orange-600 transition-colors mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Terms of Use
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Last updated: December 4, 2026 &mdash; Straightforward terms for using PDFKarlo&apos;s free client-side utilities.
          </p>
        </div>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <FileText className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              1. Service Scope &amp; Free Usage
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            PDFKarlo (<a href="https://pdfkarlo.pages.dev/" className="text-orange-600 font-semibold hover:underline">pdfkarlo.pages.dev</a>) is a free browser-based suite of PDF, Word (<code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">.docx</code>), and JPG/JPEG utilities built and maintained by Satyam Kumar (Satyamaxxing). You may use the tools free of charge for personal, academic, or workplace document tasks without creating an account.
          </p>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              2. Technical Limits &amp; Output Expectations
            </h2>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
            <li>
              <strong className="text-slate-900">Browser Execution Limits:</strong> Individual files are capped at 100 MB (200 MB combined for Merge PDF and JPG to PDF) and up to 500 pages to protect browser tab stability. Actual speed depends on your device CPU and memory.
            </li>
            <li>
              <strong className="text-slate-900">Conversion &amp; Compression Accuracy:</strong> Client-side PDF to Word, Word to PDF, and PDF Compression work within browser-local engine capabilities documented on each tool page. Complex desktop layouts, scanned-only OCR, or exact target byte sizes cannot be guaranteed, and lossy compression on embedded raster images may trade image detail for smaller file size.
            </li>
            <li>
              <strong className="text-slate-900">Review Before Submission:</strong> Always keep backups of important source files and inspect exported documents visually before submitting them to official portals, clients, or employers.
            </li>
          </ul>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Scale className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              3. Acceptable Use &amp; As-Is Availability
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            You retain full ownership and responsibility for any files you process in your browser. PDFKarlo is provided &ldquo;as is&rdquo; without warranties of uninterrupted availability or suitability for high-risk automated pipelines. We may update tool engines, limits, or UI features over time to improve reliability.
          </p>
          <div className="pt-2 flex flex-wrap gap-4 text-xs font-bold">
            <Link href="/privacy/" className="text-orange-600 hover:underline">
              Privacy Policy &rarr;
            </Link>
            <Link href="/about/" className="text-slate-700 hover:text-orange-600 hover:underline">
              About PDFKarlo &rarr;
            </Link>
            <Link href="/tools/" className="text-slate-700 hover:text-orange-600 hover:underline">
              Explore All 10 Tools &rarr;
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
