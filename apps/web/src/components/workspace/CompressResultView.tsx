"use client";

import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  RotateCcw,
  Info,
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import {
  PdfCompressionResult,
  formatCompressionBytes,
} from "@/lib/converters/compressPdfService";
import { getLiveToolById } from "@/lib/toolsRegistry";

interface CompressResultViewProps {
  result: PdfCompressionResult;
  onDownload: () => void;
  onReset: () => void;
}

const CONTINUE_TOOL_IDS = ["merge", "split", "pdf-to-jpg", "pdf-to-word"] as const;

/**
 * Results screen displayed after client-side PDF compression finishes.
 * Presents verified actual sizes, percentage gauge, metadata/image breakdown, and next actions.
 */
export const CompressResultView: React.FC<CompressResultViewProps> = ({
  result,
  onDownload,
  onReset,
}) => {
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const clampedSavingsPct = result.isSmaller
    ? Math.max(0, Math.min(100, result.reductionPercent))
    : 0;
  const dashOffset = circumference - (clampedSavingsPct / 100) * circumference;

  const sizeChangeDisplay =
    result.reductionPercent > 0
      ? `-${result.reductionPercent}%`
      : result.reductionPercent < 0
      ? `+${Math.abs(result.reductionPercent)}%`
      : "0%";

  const nextTools = CONTINUE_TOOL_IDS.map((id) => getLiveToolById(id)).filter(
    (t): t is NonNullable<ReturnType<typeof getLiveToolById>> => Boolean(t)
  );

  return (
    <div className="max-w-2xl mx-auto w-full space-y-5">
      <div className="p-6 sm:p-8 bg-white rounded-3xl border border-slate-200 shadow-md text-center space-y-6">
        {/* Heading */}
        <div className="space-y-2">
          <div
            className={`w-13 h-13 w-12 h-12 mx-auto rounded-full flex items-center justify-center ${
              result.isSmaller ? "bg-orange-100 text-orange-600" : "bg-amber-100 text-amber-700"
            }`}
          >
            {result.isSmaller ? (
              <CheckCircle2 className="w-7 h-7" />
            ) : (
              <Info className="w-7 h-7" />
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {result.isSmaller
              ? "PDF Compressed Successfully!"
              : "PDF Analyzed & Saved (Already Compact)"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            {result.isSmaller
              ? `Saved ${formatCompressionBytes(result.savedBytes)} across ${result.pageCount} ${
                  result.pageCount === 1 ? "page" : "pages"
                } inside browser memory.`
              : "Your original PDF was already compactly encoded, so avoiding blurry rasterization kept output near its original size."}
          </p>
        </div>

        {/* Prominent Download CTA */}
        <button
          type="button"
          onClick={onDownload}
          className="w-full py-3.5 px-5 rounded-2xl text-sm sm:text-base font-bold text-white bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Download className="w-4.5 h-4.5 w-5 h-5" />
          <span>{result.isSmaller ? "Download Compressed PDF" : "Download Optimized Copy"}</span>
        </button>

        {/* Visual Savings Ring & Summary */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/85 flex flex-col sm:flex-row items-center gap-5 text-left">
          {/* Circular Gauge */}
          <div className="relative w-24 h-24 flex-shrink-0 flex items-center justify-center">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="7"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke={result.isSmaller ? "#ea580c" : "#94a3b8"}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className={`text-lg font-black leading-none tabular-nums ${
                  result.isSmaller ? "text-orange-600" : "text-slate-700"
                }`}
              >
                {result.isSmaller ? `${Math.round(result.reductionPercent)}%` : "0%"}
              </span>
              <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 mt-1">
                {result.isSmaller ? "SAVED" : "COMPACT"}
              </span>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="flex-1 w-full grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
              <div className="text-[10px] text-slate-500">Original Size</div>
              <div className="font-extrabold text-slate-900 mt-0.5">
                {formatCompressionBytes(result.originalSizeBytes)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
              <div className="text-[10px] text-slate-500">Compressed Size</div>
              <div className="font-extrabold text-slate-900 mt-0.5">
                {formatCompressionBytes(result.compressedSizeBytes)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
              <div className="text-[10px] text-slate-500">Actual Change</div>
              <div
                className={`font-extrabold mt-0.5 ${
                  result.isSmaller ? "text-orange-600" : "text-slate-700"
                }`}
              >
                {sizeChangeDisplay}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
              <div className="text-[10px] text-slate-500">Compression Level</div>
              <div className="font-bold text-slate-900 mt-0.5 truncate" title={result.levelLabel}>
                {result.levelLabel}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
              <div className="text-[10px] text-slate-500">Images Optimized</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {result.imagesOptimized} / {result.imagesInspected}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
              <div className="text-[10px] text-slate-500">Metadata Trimmed</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {formatCompressionBytes(result.metadataTrimmedBytes)}
              </div>
            </div>
          </div>
        </div>

        {/* Honest Notices */}
        {result.notices.length > 0 && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs text-left flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              {result.notices.map((n, idx) => (
                <p key={idx} className="leading-relaxed">
                  {n}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Secondary Reset Action */}
        <button
          type="button"
          onClick={onReset}
          className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-orange-50 hover:text-orange-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Compress Another PDF</span>
        </button>
      </div>

      {/* Continue To Next PDFKarlo Tools */}
      <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Continue Working With Your PDF
          </h3>
          <span className="text-[11px] text-slate-400">All 100% browser-local</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {nextTools.map((tool) => (
            <Link
              key={tool.id}
              href={tool.href}
              className="group flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200/80 hover:border-orange-300 hover:bg-orange-50/40 transition-all"
            >
              <span className="text-xs font-bold text-slate-800 group-hover:text-orange-700">
                {tool.title}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-orange-600 transition-colors" />
            </Link>
          ))}
        </div>
      </div>

      {/* Zero-Upload Assurance */}
      <div className="px-4 py-3 rounded-2xl bg-orange-50/40 border border-orange-200/70 text-[11px] text-slate-600 flex items-center justify-center gap-2 text-center">
        <ShieldCheck className="w-4 h-4 text-orange-600 flex-shrink-0" />
        <span>
          Processed locally in device RAM with zero server uploads &bull; Searchable text and
          hyperlinks remain intact.
        </span>
      </div>
    </div>
  );
};
