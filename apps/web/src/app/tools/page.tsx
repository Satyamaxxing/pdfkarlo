import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AllToolsCatalog } from "@/components/AllToolsCatalog";

export default function AllToolsPage() {
  return (
    <div className="pdfkarlo-container py-8 sm:py-12">
      <div className="mb-8 pb-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-orange-600 transition-colors mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            All PDFKarlo Tools
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
            Every PDF and document utility runs 100% locally inside your browser with zero server uploads, no accounts, and up to 100 MB per file.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-orange-50 border border-orange-200/80 text-xs font-bold text-orange-700 self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 text-orange-600 flex-shrink-0" />
          <span>100% In-Browser Processing</span>
        </div>
      </div>

      <div className="p-5 sm:p-8 rounded-3xl bg-white/95 border border-slate-200 shadow-sm">
        <AllToolsCatalog headingLevel="directory" />
      </div>

      {/* Concise Directory Guide & Workflow Context */}
      <section aria-labelledby="tools-guide-heading" className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white/95 border border-slate-200 shadow-xs space-y-4">
          <h2 id="tools-guide-heading" className="font-heading text-xl sm:text-2xl font-extrabold text-slate-900">
            How to Choose the Right Browser PDF Utility
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            PDFKarlo separates workflows by task so you can complete common document work directly inside your browser tab without signups or server upload delays:
          </p>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
            <li>
              <strong className="text-slate-900">Organize Documents:</strong> Use{" "}
              <Link href="/merge/" className="text-orange-600 font-semibold hover:underline">Merge PDF</Link> to join multiple files,{" "}
              <Link href="/split/" className="text-orange-600 font-semibold hover:underline">Split PDF</Link> to extract ranges or burst every sheet into a ZIP,{" "}
              <Link href="/rotate/" className="text-orange-600 font-semibold hover:underline">Rotate</Link> to fix sideways scans,{" "}
              <Link href="/reorder/" className="text-orange-600 font-semibold hover:underline">Reorder</Link> to drag pages into sequence, or{" "}
              <Link href="/remove/" className="text-orange-600 font-semibold hover:underline">Remove Pages</Link> to strip blank or confidential sheets.
            </li>
            <li>
              <strong className="text-slate-900">Convert Formats:</strong> Convert digital PDFs into editable <code className="px-1 py-0.5 rounded bg-slate-100 text-slate-800">.docx</code> drafts with{" "}
              <Link href="/pdf-to-word/" className="text-orange-600 font-semibold hover:underline">PDF to Word</Link>, turn <code className="px-1 py-0.5 rounded bg-slate-100 text-slate-800">.docx</code> back into fixed PDFs with{" "}
              <Link href="/word-to-pdf/" className="text-orange-600 font-semibold hover:underline">Word to PDF</Link>, combine <code className="px-1 py-0.5 rounded bg-slate-100 text-slate-800">.jpg</code> photos with{" "}
              <Link href="/jpg-to-pdf/" className="text-orange-600 font-semibold hover:underline">JPG to PDF</Link>, or export pages at up to 216 DPI with{" "}
              <Link href="/pdf-to-jpg/" className="text-orange-600 font-semibold hover:underline">PDF to JPG</Link>.
            </li>
            <li>
              <strong className="text-slate-900">Optimize Size:</strong> Use{" "}
              <Link href="/compress/" className="text-orange-600 font-semibold hover:underline">Compress PDF</Link> to downsample oversized embedded images and compact object streams while preserving selectable vector text and hyperlinks.
            </li>
          </ul>
        </div>

        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-slate-50/90 border border-slate-200 space-y-4">
          <h2 className="font-heading text-lg sm:text-xl font-extrabold text-slate-900">
            Execution Architecture &amp; Practical Limits
          </h2>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <li><strong className="text-slate-900">File Caps:</strong> Up to 100 MB per individual file (200 MB combined for Merge PDF and JPG to PDF), and up to 500 pages per workflow.</li>
            <li><strong className="text-slate-900">Local Processing:</strong> Document parsing and generation run in Web Workers using <code className="px-1 py-0.5 rounded bg-white border border-slate-200 text-slate-800">pdf-lib</code>, <code className="px-1 py-0.5 rounded bg-white border border-slate-200 text-slate-800">pdfjs-dist</code>, and <code className="px-1 py-0.5 rounded bg-white border border-slate-200 text-slate-800">docx</code> without uploading your documents to a backend server.</li>
            <li><strong className="text-slate-900">Output Saving:</strong> Processed files stay in browser memory until you save them directly to your device downloads folder.</li>
          </ul>
          <div className="pt-2 flex flex-wrap gap-3 text-xs font-bold">
            <Link href="/security/" className="text-orange-600 hover:text-orange-700 hover:underline">
              Architecture &amp; Security &rarr;
            </Link>
            <Link href="/privacy/" className="text-slate-700 hover:text-orange-600 hover:underline">
              Privacy Policy &rarr;
            </Link>
            <Link href="/about/" className="text-slate-700 hover:text-orange-600 hover:underline">
              About PDFKarlo &rarr;
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
