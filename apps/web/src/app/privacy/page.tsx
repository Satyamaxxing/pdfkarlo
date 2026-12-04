import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ShieldCheck, Globe, HardDrive, Mail } from "lucide-react";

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

const privacyJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      name: "Privacy Policy — PDFKarlo",
      url: "https://pdfkarlo.pages.dev/privacy/",
      description:
        "Privacy Policy for PDFKarlo detailing local client-side document processing, zero document server uploads, static asset delivery, and user-initiated downloads.",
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
          name: "Privacy Policy",
          item: "https://pdfkarlo.pages.dev/privacy/",
        },
      ],
    },
  ],
};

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
            Last updated: December 4, 2026 &mdash; Plain-language explanation of how PDFKarlo handles documents, browser memory, downloads, and standard web requests.
          </p>
        </div>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <ShieldCheck className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              1. Document Processing &amp; Zero File Server Uploads
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            PDFKarlo provides 10 browser-based document tools (Merge, Split, Rotate, Reorder, Remove PDF Pages, PDF to Word, Word to PDF, PDF to JPG, JPG to PDF, and Compress PDF). Every supported workflow executes locally inside your browser using JavaScript, WebAssembly, and isolated Web Worker threads.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your PDF, Microsoft Word (<code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">.docx</code>), and <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">.jpg/.jpeg</code> file contents are <strong className="text-slate-900">never uploaded to a PDFKarlo processing server</strong>, stored in a remote database, or inspected by the site maintainer. Document bytes stay in temporary browser memory (<code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">ArrayBuffer</code>) during your active tab session and are cleared by the browser when you reset the workspace or close the tab.
          </p>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <HardDrive className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              2. Browser Memory &amp; User Downloads to Local Disk
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            PDFKarlo does not write your uploaded files to browser <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">localStorage</code> or <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">IndexedDB</code>. When you click Download on any completed conversion or edit, your browser creates a local download from in-memory blob data and saves the output file to your own device&apos;s downloads folder at your request.
          </p>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Globe className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              3. Standard Website Network Requests &amp; Hosting
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            While your documents are never uploaded, loading PDFKarlo as a web application still performs normal browser network requests:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
            <li>
              <strong className="text-slate-900">Static Application Delivery:</strong> Pre-rendered HTML, CSS, JavaScript bundles, Web Worker scripts (<code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">pdf.worker.min.mjs</code>), and UI icons are served via Cloudflare Pages (<code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">pdfkarlo.pages.dev</code>). Standard CDN edge access logs may be processed by Cloudflare for security and delivery reliability.
            </li>
            <li>
              <strong className="text-slate-900">Typography Delivery:</strong> Web fonts (<code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">Outfit</code> and <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">Plus Jakarta Sans</code>) are fetched directly by your browser from Google Fonts (<code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">fonts.googleapis.com</code> / <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-800">fonts.gstatic.com</code>).
            </li>
            <li>
              <strong className="text-slate-900">No Accounts or Tracking Cookies:</strong> PDFKarlo requires no user accounts, login credentials, or third-party tracking scripts inside the application code.
            </li>
            <li>
              <strong className="text-slate-900">External Contact Links:</strong> Clicking optional links inside the &ldquo;Get My Socials&rdquo; dialog (Gmail compose, GitHub, X, Instagram, LinkedIn, or the developer portfolio) opens third-party platforms governed by their own privacy policies.
            </li>
          </ul>
        </section>

        <section className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Mail className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              4. Questions &amp; Contact
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            If you spot a bug, privacy concern, or incorrect behavior, contact the project maintainer <strong className="text-slate-900">Satyam Kumar (Satyamaxxing)</strong> at{" "}
            <a href="mailto:satyamggacc@gmail.com" className="text-orange-600 font-semibold hover:underline">
              satyamggacc@gmail.com
            </a>{" "}
            or open an issue on{" "}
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
