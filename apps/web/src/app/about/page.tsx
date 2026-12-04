import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Cpu, Layers, UserCheck, ExternalLink } from "lucide-react";
import { VERIFIED_CONTACT_CHANNELS } from "@/lib/contactChannels";

export const metadata: Metadata = {
  title: "About PDFKarlo — Architecture, Creator & Open Stack",
  description:
    "Meet PDFKarlo, the free browser-local PDF utility suite built by Satyam Kumar (Satyamaxxing) using pdf-lib, pdfjs-dist, docx, and JSZip with zero file server uploads.",
  alternates: {
    canonical: "https://pdfkarlo.pages.dev/about/",
  },
  openGraph: {
    title: "About PDFKarlo — Architecture, Creator & Open Stack | PDFKarlo",
    description:
      "Learn why PDFKarlo processes PDF, Word, and JPG documents inside local browser memory and connect directly with creator Satyam Kumar (Satyamaxxing).",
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

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      name: "About PDFKarlo",
      url: "https://pdfkarlo.pages.dev/about/",
      description:
        "Background on PDFKarlo's client-side architecture, supported 10-tool suite, open-source stack, and creator contact details.",
      mainEntity: {
        "@type": "Organization",
        name: "PDFKarlo",
        alternateName: ["PDF Karlo", "PDFkaro"],
        url: "https://pdfkarlo.pages.dev/",
        logo: "https://pdfkarlo.pages.dev/logo.png",
        founder: {
          "@type": "Person",
          name: "Satyam Kumar",
          alternateName: "Satyamaxxing",
          url: "https://www.satyamaxxing.in/",
          sameAs: [
            "https://github.com/Satyamaxxing",
            "https://x.com/Satyamaxxing",
            "https://www.instagram.com/satyamaxxing/",
            "https://www.linkedin.com/in/satyamaxxing/",
            "https://www.satyamaxxing.in/",
          ],
        },
      },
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
          name: "About PDFKarlo",
          item: "https://pdfkarlo.pages.dev/about/",
        },
      ],
    },
  ],
};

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
            PDFKarlo (also searched as &ldquo;PDF Karlo&rdquo;) is a fast, free, browser-local PDF utility suite built so everyday document tasks happen directly on your device without mandatory signups or file uploads.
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
            Ten focused document tools run live directly inside your browser: Merge PDF, Split PDF, Rotate PDF, Reorder Pages, Remove PDF Pages, PDF to Word (.docx), Word (.docx) to PDF, PDF to JPG, JPG to PDF, and Compress PDF. Every tool handles up to 100 MB per file (200 MB combined for Merge and JPG to PDF) and up to 500 pages without watermarks.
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
            <Cpu className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              Client-Side Open-Source Foundation
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Instead of sending user documents to remote conversion clusters, PDFKarlo runs permissive MIT and Apache-2.0 client libraries directly inside your browser sandbox:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-600">
            <li className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <strong className="text-slate-900 block">pdf-lib &amp; Web Workers</strong>
              <span>Native vector page assembly, range extraction, permanent rotation metadata, and stream compaction off the main UI thread.</span>
            </li>
            <li className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <strong className="text-slate-900 block">Mozilla pdfjs-dist</strong>
              <span>Client-side page thumbnail rendering, text-coordinate layout inspection, and high-DPI JPG export.</span>
            </li>
            <li className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <strong className="text-slate-900 block">docx &amp; docx-preview</strong>
              <span>Local OOXML Word (<code className="px-1 py-0.5 bg-white rounded">.docx</code>) assembly and browser-local Word-to-PDF rendering.</span>
            </li>
            <li className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <strong className="text-slate-900 block">JSZip &amp; Static Edge Hosting</strong>
              <span>Local ZIP packaging for multi-file splits/exports, delivered statically via Cloudflare Pages.</span>
            </li>
          </ul>
        </section>

        <section className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5 text-slate-900">
            <UserCheck className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h2 className="font-heading text-xl font-extrabold">
              Creator &amp; Verified Social Channels
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            PDFKarlo is created and maintained by <strong className="text-slate-900">Satyam Kumar (Satyamaxxing)</strong>. Reach out directly through any verified channel below for bug reports, feature requests, or technical feedback:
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
