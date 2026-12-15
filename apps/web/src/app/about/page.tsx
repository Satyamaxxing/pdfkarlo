// About page describing PDFKarlo's mission and local-first design.
import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Cpu, Layers, UserCheck, ExternalLink, Ban } from "lucide-react";
import { VERIFIED_CONTACT_CHANNELS } from "@/lib/contactChannels";
import { getAboutPageJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "About PDFKarlo — Architecture, Creator & Open Stack",
  description:
    "Meet PDFKarlo, the free browser-local PDF suite built by Satyam Kumar (Satyamaxxing) using pdf-lib, pdfjs-dist, docx, and JSZip with zero file server uploads.",
  alternates: {
    canonical: "https://pdfkarlo.pages.dev/about/",
  },
  openGraph: {
    title: "About PDFKarlo — Architecture, Creator & Open Stack | PDFKarlo",
    description:
      "Learn how PDFKarlo processes PDF, Word (.docx), and JPG documents inside local browser memory and connect directly with creator Satyam Kumar (Satyamaxxing).",
    url: "https://pdfkarlo.pages.dev/about/",
    siteName: "PDFKarlo",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "About PDFKarlo and Creator Satyam Kumar (Satyamaxxing)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About PDFKarlo — Architecture, Creator & Open Stack | PDFKarlo",
    description:
      "Free browser-local PDF utilities built with permissive open-source engines by Satyam Kumar (Satyamaxxing).",
    images: ["/og-image.png"],
  },
};

const aboutJsonLd = getAboutPageJsonLd();

export default function AboutPage() {
  return (
    <div className="pdfkarlo-container py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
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
            About PDFKarlo
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            PDFKarlo (also searched as &ldquo;PDF Karlo&rdquo;) is a fast, free, browser-local PDF utility suite created by an independent developer so everyday document workflows run directly inside your browser without accounts, upload queues, or watermarks.
          </p>
        </div>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Layers className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              What PDFKarlo Provides Today
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Ten focused document tools run live directly inside your browser: Merge PDF, Split PDF, Rotate PDF, Reorder Pages, Remove PDF Pages, PDF to Word (.docx), Word (.docx) to PDF, PDF to JPG, JPG to PDF, and Compress PDF. Supported workflows accept up to 100 MB per file (200 MB combined for Merge and JPG to PDF) and up to 500 pages or images, depending on your device&apos;s available browser memory.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Many online PDF editors upload your contracts, exam forms, invoices, or bank statements to remote cloud servers and restrict free exports after one or two tasks. PDFKarlo flips that model: static site assets load from Cloudflare Pages, and all supported document inspection and editing runs on your own CPU inside browser memory.
          </p>
          <div className="pt-1 flex flex-wrap gap-3 text-xs font-bold">
            <Link href="/tools/" className="text-orange-600 hover:underline">
              Browse All 10 Tools &rarr;
            </Link>
            <Link href="/security/" className="text-slate-700 hover:text-orange-600 hover:underline">
              Why In-Browser Architecture &rarr;
            </Link>
          </div>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Ban className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              What PDFKarlo Deliberately Does Not Do
            </h2>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
            <li>
              <strong className="text-slate-900">No document upload backend:</strong> Supported tools do not send your PDFs, Word documents, or images to a remote server for processing or storage.
            </li>
            <li>
              <strong className="text-slate-900">No accounts or telemetry cookies:</strong> There is no login wall, user tracking database, or paid subscription tier gating exports.
            </li>
            <li>
              <strong className="text-slate-900">No cloud OCR or password bypassing:</strong> Password-protected PDFs and encrypted/legacy Word files are rejected cleanly rather than cracked, and scanned PDFs exported to Word retain page images rather than running server-side OCR.
            </li>
          </ul>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Cpu className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              Client-Side Open-Source Foundation
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            PDFKarlo is built with Next.js static export, TypeScript, and permissive open-source document libraries running locally in your browser:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-600">
            <li className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <strong className="text-slate-900 block">pdf-lib (MIT) &amp; Web Workers</strong>
              <span>Client-side vector page merging, range splitting, permanent rotation metadata, page removal, reordering, and stream compaction.</span>
            </li>
            <li className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <strong className="text-slate-900 block">Mozilla pdfjs-dist (Apache-2.0)</strong>
              <span>Local page thumbnail rendering via <code className="px-1 py-0.5 bg-white rounded">pdf.worker.min.mjs</code>, text-coordinate extraction for PDF to Word, and high-DPI JPG export.</span>
            </li>
            <li className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <strong className="text-slate-900 block">docx, docx-preview &amp; modern-screenshot</strong>
              <span>Local OOXML Word (<code className="px-1 py-0.5 bg-white rounded">.docx</code>) assembly (MIT) and browser-local Word layout rendering and raster page capture (Apache-2.0 / MIT).</span>
            </li>
            <li className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <strong className="text-slate-900 block">JSZip (MIT Option) &amp; Cloudflare Pages</strong>
              <span>Local multi-file ZIP archive creation for Split PDF and PDF to JPG outputs, with static assets served via Cloudflare Pages.</span>
            </li>
          </ul>
          <p className="text-xs text-slate-500 leading-relaxed">
            Source repository:{" "}
            <a
              href="https://github.com/Satyamaxxing/pdfkarlo"
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-600 font-semibold hover:underline"
            >
              github.com/Satyamaxxing/pdfkarlo
            </a>
            .
          </p>
        </section>

        <section className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5 text-slate-900">
            <UserCheck className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              Creator &amp; Verified Social Channels
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            PDFKarlo is created and maintained by <strong className="text-slate-900">Satyam Kumar (Satyamaxxing)</strong>, a full-stack developer. Reach out directly through any verified channel below for bug reports, feature requests, or technical feedback:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {VERIFIED_CONTACT_CHANNELS.map((channel) => (
              <a
                key={channel.id}
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-orange-400 transition-colors"
              >
                <img
                  src={channel.iconSrc}
                  alt={channel.iconAlt}
                  width={32}
                  height={32}
                  className={`w-8 h-8 flex-shrink-0 rounded-lg ${
                    channel.iconStyle === "full" ? "object-cover" : "object-contain p-0.5"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-slate-900 group-hover:text-orange-600 truncate">
                      {channel.platform}
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-400 flex-shrink-0" />
                  </div>
                  <div className="text-[11px] font-semibold text-orange-600 truncate">
                    {channel.handle}
                  </div>
                </div>
              </a>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap gap-4 text-xs font-bold">
            <Link href="/privacy/" className="text-orange-600 hover:underline">
              Privacy Policy &rarr;
            </Link>
            <Link href="/terms/" className="text-slate-700 hover:text-orange-600 hover:underline">
              Terms of Use &rarr;
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
