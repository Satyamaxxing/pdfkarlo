import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ShieldCheck, Globe, HardDrive, Mail } from "lucide-react";
import { buildWebPageJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "Privacy Policy — Browser-Local Document Handling",
  description:
    "Read PDFKarlo's privacy policy. Your PDF, Word, and JPG files process locally in browser memory and are not uploaded to a processing server. Learn what network requests occur.",
  alternates: {
    canonical: "https://pdfkarlo.pages.dev/privacy/",
  },
  openGraph: {
    title: "Privacy Policy — Browser-Local Document Handling | PDFKarlo",
    description:
      "Clear explanation of how PDFKarlo processes documents in local browser memory without server uploads, plus transparent disclosures on static asset delivery and downloads.",
    url: "https://pdfkarlo.pages.dev/privacy/",
    siteName: "PDFKarlo",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "PDFKarlo Privacy Policy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy — Browser-Local Document Handling | PDFKarlo",
    description:
      "Honest explanation of PDFKarlo's browser-local PDF processing, ephemeral memory usage, static hosting requests, and user downloads.",
    images: ["/og-image.png"],
  },
};

const privacyJsonLd = buildWebPageJsonLd({
  path: "/privacy/",
  name: "Privacy Policy — PDFKarlo",
  description:
    "Privacy Policy for PDFKarlo detailing local client-side document processing, zero document server uploads, static asset delivery, and user-initiated downloads.",
  breadcrumbName: "Privacy Policy",
});

export default function PrivacyPolicyPage() {
  return (
    <div className="pdfkarlo-container py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(privacyJsonLd) }}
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
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Last updated: December 4, 2026 &mdash; Plain-language explanation of how PDFKarlo handles your documents locally, manages browser memory and downloads, and performs ordinary website requests.
          </p>
        </div>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <ShieldCheck className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              1. What Is Processed Locally (Zero Document Server Uploads)
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            PDFKarlo provides 10 browser-based document utilities: Merge PDF, Split PDF, Rotate PDF, Reorder Pages, Remove PDF Pages, PDF to Word (<code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">.docx</code>), Word to PDF, PDF to JPG, JPG to PDF, and Compress PDF. All supported document operations run locally inside your browser using JavaScript, HTML5 Canvas, and isolated background Web Worker threads.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Specifically, binary file validation, page thumbnail generation, image decoding/JPEG compression, text and table layout extraction, Word-to-PDF rendering, and output file assembly all execute on your device. Your source PDF, Word, and JPG contents are <strong className="text-slate-900">never uploaded to a PDFKarlo processing server</strong>, transmitted to third-party conversion APIs, or persisted in a remote database.
          </p>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <HardDrive className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              2. Browser Memory, HTTP Caching &amp; Local Disk Downloads
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            During an active tool workflow, selected files are read into temporary browser RAM (<code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">ArrayBuffer</code>), and preview thumbnails use a small in-memory cache (capped at 150 rendered pages) that clears when you reset the workspace or close the browser tab. PDFKarlo does not write document data to browser <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">localStorage</code>, <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">sessionStorage</code>, <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">IndexedDB</code>, or tracking cookies.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            However, two normal browser disk behaviors still apply outside remote servers:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600 leading-relaxed">
            <li>
              <strong className="text-slate-900">User-initiated downloads touch local disk:</strong> When you click Download on a processed PDF, JPG, <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">.docx</code>, or ZIP file, your browser generates a local blob URL and writes that exported file onto your own device&apos;s storage (for example, your Downloads folder).
            </li>
            <li>
              <strong className="text-slate-900">Browser HTTP asset cache:</strong> Your web browser may cache public application scripts, styles, and font files on local disk per normal browser caching behavior.
            </li>
          </ul>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Globe className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              3. Website Network Requests vs. Document Processing
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            &ldquo;Zero server uploads&rdquo; means your document files never leave your machine. Loading the PDFKarlo website itself still performs ordinary HTTP requests required to deliver the application to your browser:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
            <li>
              <strong className="text-slate-900">Cloudflare Pages Hosting (<code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">pdfkarlo.pages.dev</code>):</strong> Serves static HTML pages, Tailwind CSS stylesheets, Next.js JavaScript bundles, UI images/icons, and the local PDF worker script (<code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">/pdf.worker.min.mjs</code>). As our hosting provider, Cloudflare automatically processes standard edge connection metadata (such as IP address, timestamp, and requested URL) for CDN routing and DDoS/security protection.
            </li>
            <li>
              <strong className="text-slate-900">Google Fonts (<code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">fonts.googleapis.com</code> / <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">fonts.gstatic.com</code>):</strong> Fetches the <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">Outfit</code> and <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">Plus Jakarta Sans</code> typography stylesheets and font files directly from Google servers when rendering pages.
            </li>
            <li>
              <strong className="text-slate-900">Zero Analytics Trackers or Document APIs:</strong> PDFKarlo does not embed third-party analytics SDKs, ad networks, or user accounts, and makes zero Fetch/XHR API calls containing file names, file sizes, or document bytes. You can verify this anytime in Browser DevTools &rarr; Network &rarr; Fetch/XHR.
            </li>
            <li>
              <strong className="text-slate-900">Outbound Creator Contact Links:</strong> Clicking optional links inside &ldquo;Get My Socials&rdquo; or on the About page opens external services (Gmail web compose, GitHub, X, Instagram, LinkedIn, or <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">satyamaxxing.in</code>), which operate under their own privacy policies.
            </li>
          </ul>
        </section>

        <section className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Mail className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              4. Questions &amp; Maintainer Contact
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            If you have privacy questions, notice an unexpected network request, or want to report a defect, contact project creator <strong className="text-slate-900">Satyam Kumar (Satyamaxxing)</strong> via email at{" "}
            <a href="mailto:satyamggacc@gmail.com" className="text-orange-600 font-semibold hover:underline">
              satyamggacc@gmail.com
            </a>{" "}
            or open an issue at{" "}
            <a
              href="https://github.com/Satyamaxxing/pdfkarlo/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-600 font-semibold hover:underline"
            >
              github.com/Satyamaxxing/pdfkarlo/issues
            </a>
            .
          </p>
          <div className="pt-2 flex flex-wrap gap-4 text-xs font-bold">
            <Link href="/security/" className="text-orange-600 hover:underline">
              Technical Security Architecture &rarr;
            </Link>
            <Link href="/terms/" className="text-slate-700 hover:text-orange-600 hover:underline">
              Terms of Use &rarr;
            </Link>
            <Link href="/about/" className="text-slate-700 hover:text-orange-600 hover:underline">
              About PDFKarlo &rarr;
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
