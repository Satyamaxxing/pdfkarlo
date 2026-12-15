// Terms of use page for PDFKarlo.
import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, FileText, AlertCircle, ShieldAlert, Scale } from "lucide-react";
import { buildWebPageJsonLd } from "@/lib/structuredData";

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
      "Clear terms for using PDFKarlo's free client-side PDF, Word, and JPG tools, including verified technical limits and conversion expectations.",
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

const termsJsonLd = buildWebPageJsonLd({
  path: "/terms/",
  name: "Terms of Use — PDFKarlo",
  description:
    "Terms of Use for PDFKarlo free client-side document utilities, practical browser memory limits, and warranty disclaimers.",
  breadcrumbName: "Terms of Use",
});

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
            Last updated: December 4, 2026 &mdash; Clear, plain-language terms and technical expectations for using PDFKarlo.
          </p>
        </div>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <FileText className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              1. Service Scope &amp; Appropriate Use
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            PDFKarlo (<a href="https://pdfkarlo.pages.dev/" className="text-orange-600 font-semibold hover:underline">pdfkarlo.pages.dev</a>) is a free suite of browser-local PDF, Word (<code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">.docx</code>), and JPG/JPEG utilities created and maintained by independent developer Satyam Kumar (Satyamaxxing). By using the site, you agree to use it only for lawful document processing where you own or hold permission to handle the files.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            PDFKarlo enforces magic-byte validation and does not attempt to bypass password protection, DRM, or document encryption. Please do not probe hosting infrastructure or misuse automated traffic against Cloudflare Pages static endpoints.
          </p>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              2. Verified Technical Limits &amp; Conversion Behavior
            </h2>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
            <li>
              <strong className="text-slate-900">Size, Page &amp; Canvas Safeguards:</strong> Individual inputs are capped at 100 MB (200 MB combined for Merge PDF and JPG to PDF), up to 500 pages (or 500 JPG images), and up to 16,000,000 pixels per rendered page canvas in PDF to JPG. Actual speed and memory headroom depend on your device hardware and browser tab memory, so lower-RAM mobile phones may hit limits earlier.
            </li>
            <li>
              <strong className="text-slate-900">Supported Formats:</strong> Word tools require modern <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">.docx</code> archives (legacy binary <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">.doc</code>, <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">.rtf</code>, and encrypted Word files are rejected). Password-protected PDFs are rejected across tools until unlocked elsewhere.
            </li>
            <li>
              <strong className="text-slate-900">PDF to Word &amp; Word to PDF Fidelity:</strong> Client-side PDF to Word extracts embedded text runs, tables, and images without running cloud or local OCR on scanned-image pages (scanned pages are embedded as images inside <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">.docx</code>). Word to PDF renders pages locally using available browser/system fonts and offers an optional searchable text layer for standard Latin characters.
            </li>
            <li>
              <strong className="text-slate-900">Compress PDF Trade-offs:</strong> Browser-local compression optimizes embedded JPEG images, trims metadata, and compacts PDF streams while keeping clean vector text and links intact. Exact output byte targets (such as 100 KB or 200 KB) cannot be guaranteed, already text-heavy PDFs may compress minimally, and stronger image compression reduces raster image clarity.
            </li>
          </ul>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <ShieldAlert className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              3. Backups &amp; Reviewing Outputs
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Because all operations run locally in temporary browser RAM without remote storage, closing or refreshing a tab clears unsaved work. Always keep backups of important source files and inspect exported PDFs, Word drafts, or JPG images carefully before submitting them to exam portals, clients, courts, or employers.
          </p>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Scale className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              4. As-Is Availability &amp; Updates
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            PDFKarlo is provided &ldquo;as is&rdquo; without warranties of uninterrupted uptime, error-free conversion on every third-party file, or suitability for automated enterprise SLAs. Tool engines, file limits, or features may be updated over time. Report bugs at{" "}
            <a href="mailto:satyamggacc@gmail.com" className="text-orange-600 font-semibold hover:underline">
              satyamggacc@gmail.com
            </a>{" "}
            or via{" "}
            <a
              href="https://github.com/Satyamaxxing/pdfkarlo/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-600 font-semibold hover:underline"
            >
              GitHub Issues
            </a>
            .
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
