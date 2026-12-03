import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AllToolsCatalog } from "@/components/AllToolsCatalog";

export default function AllToolsPage() {
  return (
    <div className="max-w-[1560px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12">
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
        <AllToolsCatalog />
      </div>
    </div>
  );
}
