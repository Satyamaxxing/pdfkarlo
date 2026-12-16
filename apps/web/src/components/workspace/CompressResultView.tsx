// Summary view showing compressed PDF size savings.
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
 * Clean results view shown after client-side PDF compression finishes.
 */
export const CompressResultView: React.FC<CompressResultViewProps> = ({
  result,
  onDownload,
  onReset,
}) => {
  const radius = 30;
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
    <div className="max-w-xl mx-auto w-full space-y-4">
      <div className="p-6 sm:p-8 bg-white rounded-3xl border border-slate-200 shadow-md text-center space-y-5">
        <div className="space-y-2">
          <div
            className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${
              result.isSmaller ? "bg-orange-100 text-orange-600" : "bg-amber-100 text-amber-700"
            }`}
          >
            {result.isSmaller ? (
              <CheckCircle2 className="w-7 h-7" />
            ) : (
              <Info className="w-7 h-7" />
            )}
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {result.isSmaller
              ? "PDF Compressed Successfully!"
              : "PDF Analyzed & Saved (Already Compact)"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            {result.isSmaller
              ? `Saved ${formatCompressionBytes(result.savedBytes)} across ${result.pageCount} ${
                  result.pageCount === 1 ? "page" : "pages"
                }.`
              : "Your PDF was already compactly encoded, keeping text sharp and output near original size."}
          </p>
        </div>

        {/* Download Button */}
        <button
          type="button"
          onClick={onDownload}
          className="w-full py-3.5 px-5 rounded-2xl text-sm sm:text-base font-bold text-white bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Download className="w-5 h-5" />
          <span>{result.isSmaller ? "Download Compressed PDF" : "Download Optimized Copy"}</span>
        </button>

        {/* Savings Ring & Size Breakdown */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/85 flex flex-col sm:flex-row items-center gap-4 text-left">
          <div className="relative w-20 h-20 flex-shrink-0 flex items-center justify-center">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 72 72" aria-hidden="true">
              <circle cx="36" cy="36" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="6" />
              <circle
                cx="36"
                cy="36"
                r={radius}
                fill="none"
                stroke={result.isSmaller ? "#ea580c" : "#94a3b8"}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className={`text-base font-black leading-none tabular-nums ${
                  result.isSmaller ? "text-orange-600" : "text-slate-700"
                }`}
              >
                {result.isSmaller ? `${Math.round(result.reductionPercent)}%` : "0%"}
              </span>
              <span className="text-[9px] font-bold uppercase text-slate-500 mt-0.5">
                {result.isSmaller ? "SAVED" : "COMPACT"}
              </span>
            </div>
          </div>

          <div className="flex-1 w-full grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
              <div className="text-[10px] text-slate-500">Original &rarr; New</div>
              <div className="font-extrabold text-slate-900 mt-0.5">
                {formatCompressionBytes(result.originalSizeBytes)} &rarr;{" "}
                <span className={result.isSmaller ? "text-orange-600" : "text-slate-900"}>
                  {formatCompressionBytes(result.compressedSizeBytes)}
                </span>
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
              <div className="text-[10px] text-slate-500">Level &amp; Change</div>
              <div className="font-bold text-slate-900 mt-0.5 truncate" title={result.levelLabel}>
                {result.levelLabel} &bull; {sizeChangeDisplay}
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

        {result.notices.length > 0 && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs text-left flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              {result.notices.map((n, idx) => (
                <p key={idx} className="leading-snug">
                  {n}
                </p>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onReset}
          className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-orange-50 hover:text-orange-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Compress Another PDF</span>
        </button>
      </div>

      {/* Slim Continue Links + Local Privacy Note */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
        <span className="font-semibold text-slate-600">Continue:</span>
        {nextTools.map((tool) => (
          <Link
            key={tool.id}
            href={tool.href}
            className="px-3 py-1 rounded-full bg-white border border-slate-200 hover:border-orange-300 hover:text-orange-700 font-semibold transition-colors"
          >
            {tool.shortName}
          </Link>
        ))}
      </div>

      <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-orange-600" />
        <span>100% browser-local processing &bull; Searchable text and links stay intact.</span>
      </div>
    </div>
  );
};
