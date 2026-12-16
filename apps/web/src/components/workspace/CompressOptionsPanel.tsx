// Compression quality and preset selector panel.
"use client";

import React from "react";
import { Minimize2, Loader2 } from "lucide-react";
import {
  COMPRESS_MODE_ANCHORS,
  CompressSelectionMode,
  CompressionEstimate,
  PdfCompressionAnalysis,
  ResolvedCompressionSettings,
  formatCompressionBytes,
} from "@/lib/converters/compressPdfService";

interface CompressOptionsPanelProps {
  intensity: number;
  onIntensityChange: (value: number) => void;
  onSelectPresetMode: (mode: Exclude<CompressSelectionMode, "custom">) => void;
  settings: ResolvedCompressionSettings;
  analysis: PdfCompressionAnalysis | null;
  estimate: CompressionEstimate | null;
  isAnalyzing: boolean;
  isSubmitting: boolean;
  onCompress: () => void;
}

const PRESET_CARDS: Array<{
  mode: Exclude<CompressSelectionMode, "custom">;
  title: string;
  description: string;
}> = [
  {
    mode: "strong",
    title: "Strong Compression",
    description: "Smallest file size, reduced image quality",
  },
  {
    mode: "recommended",
    title: "Recommended Compression",
    description: "Balanced visual quality and good reduction",
  },
  {
    mode: "light",
    title: "Light Compression",
    description: "High visual quality, conservative reduction",
  },
];

/**
 * Minimal compression control panel: Strong/Recommended/Light preset cards,
 * adjustable 0–100 intensity slider, honest single-strip estimate, and Compress PDF CTA.
 */
export const CompressOptionsPanel: React.FC<CompressOptionsPanelProps> = ({
  intensity,
  onIntensityChange,
  onSelectPresetMode,
  settings,
  analysis,
  estimate,
  isAnalyzing,
  isSubmitting,
  onCompress,
}) => {
  const estimatedRangeText = estimate
    ? estimate.minEstimatedBytes === estimate.maxEstimatedBytes
      ? `~${formatCompressionBytes(estimate.minEstimatedBytes)}`
      : `~${formatCompressionBytes(estimate.minEstimatedBytes)} – ${formatCompressionBytes(
          estimate.maxEstimatedBytes
        )}`
    : "Calculating...";

  const estimatedPctText = estimate
    ? estimate.maxReductionPercent <= 0
      ? "0% est."
      : estimate.minReductionPercent === estimate.maxReductionPercent
      ? `~${estimate.maxReductionPercent}% est.`
      : `~${estimate.minReductionPercent}–${estimate.maxReductionPercent}% est.`
    : "";

  return (
    <aside className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 flex flex-col gap-4 lg:sticky lg:top-20">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
          Compression level
        </h2>
        {settings.mode === "custom" && (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
            Custom • {intensity}%
          </span>
        )}
      </div>

      {/* Three Clean Radio Cards */}
      <div role="radiogroup" aria-label="Compression level presets" className="space-y-2">
        {PRESET_CARDS.map((card) => {
          const isSelected = settings.mode === card.mode;
          return (
            <button
              key={card.mode}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectPresetMode(card.mode)}
              className={`w-full px-3.5 py-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                isSelected
                  ? "bg-orange-50/75 border-orange-500 ring-1 ring-orange-500"
                  : "bg-white border-slate-200 hover:border-orange-300 hover:bg-slate-50/50"
              }`}
            >
              <span
                className={`w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                  isSelected ? "border-orange-600 bg-orange-600" : "border-slate-300 bg-white"
                }`}
              >
                {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
              </span>

              <div className="min-w-0 flex-1">
                <div className="text-xs sm:text-sm font-bold text-slate-900">{card.title}</div>
                <p className="text-[11px] text-slate-500 mt-0.5">{card.description}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Adjustable 0-100 Slider */}
      <div className="px-3.5 py-3 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="compression-intensity-slider" className="font-bold text-slate-800">
            Compression Strength
          </label>
          <span className="font-extrabold text-orange-700 tabular-nums">{intensity}%</span>
        </div>

        <input
          id="compression-intensity-slider"
          type="range"
          min={0}
          max={100}
          step={1}
          value={intensity}
          onChange={(e) => onIntensityChange(Number(e.target.value))}
          aria-label="Compression intensity slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={intensity}
          aria-valuetext={`${settings.levelLabel}`}
          style={{
            background: `linear-gradient(to right, #ea580c 0%, #ea580c ${intensity}%, #cbd5e1 ${intensity}%, #cbd5e1 100%)`,
          }}
          className="pdfkarlo-slider w-full touch-none"
        />

        <div className="flex items-center justify-between text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => onSelectPresetMode("light")}
            className={`cursor-pointer ${
              settings.mode === "light" ? "text-orange-700 font-bold" : "text-slate-400 hover:text-slate-700"
            }`}
          >
            Light ({COMPRESS_MODE_ANCHORS.light}%)
          </button>
          <button
            type="button"
            onClick={() => onSelectPresetMode("recommended")}
            className={`cursor-pointer ${
              settings.mode === "recommended"
                ? "text-orange-700 font-bold"
                : "text-slate-400 hover:text-slate-700"
            }`}
          >
            Balanced ({COMPRESS_MODE_ANCHORS.recommended}%)
          </button>
          <button
            type="button"
            onClick={() => onSelectPresetMode("strong")}
            className={`cursor-pointer ${
              settings.mode === "strong" ? "text-orange-700 font-bold" : "text-slate-400 hover:text-slate-700"
            }`}
          >
            Strong ({COMPRESS_MODE_ANCHORS.strong}%)
          </button>
        </div>
      </div>

      {/* Slim Honest Estimate Strip */}
      <div className="px-3.5 py-3 rounded-2xl bg-orange-50/45 border border-orange-200/75 space-y-1 text-xs">
        {isAnalyzing ? (
          <div className="flex items-center gap-2 text-slate-600 py-0.5">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-600" />
            <span>Checking file size potential...</span>
          </div>
        ) : analysis && estimate ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-slate-700">
                <span className="text-slate-500">Est. size: </span>
                <strong className="text-slate-900">{estimatedRangeText}</strong>
                {estimatedPctText && (
                  <span className="text-orange-700 font-semibold ml-1.5">({estimatedPctText})</span>
                )}
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-slate-700 border border-orange-200/80">
                {settings.qualityLabel}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">{estimate.confidenceNote}</p>
          </>
        ) : (
          <p className="text-[11px] text-slate-500">Select a PDF to see estimated savings.</p>
        )}
      </div>

      {/* Primary Action Button */}
      <button
        type="button"
        disabled={isAnalyzing || isSubmitting}
        onClick={onCompress}
        className="w-full py-3.5 px-5 rounded-2xl text-sm font-bold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-45 disabled:cursor-not-allowed shadow-lg shadow-orange-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Compressing...</span>
          </>
        ) : (
          <>
            <Minimize2 className="w-4 h-4" />
            <span>Compress PDF</span>
          </>
        )}
      </button>
    </aside>
  );
};
