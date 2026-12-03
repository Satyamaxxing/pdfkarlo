"use client";

import React from "react";
import { Minimize2, SlidersHorizontal, Info, Loader2 } from "lucide-react";
import {
  COMPRESS_MODE_ANCHORS,
  COMPRESS_PRESETS,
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
  configKey: "high" | "recommended" | "low";
  intensityBadge: string;
}> = [
  {
    mode: "strong",
    configKey: "high",
    intensityBadge: `${COMPRESS_MODE_ANCHORS.strong}/100 • High Reduction`,
  },
  {
    mode: "recommended",
    configKey: "recommended",
    intensityBadge: `${COMPRESS_MODE_ANCHORS.recommended}/100 • Balanced`,
  },
  {
    mode: "light",
    configKey: "low",
    intensityBadge: `${COMPRESS_MODE_ANCHORS.light}/100 • High Detail`,
  },
];

/**
 * Sticky compression control panel containing Strong/Recommended/Light preset cards,
 * a 0–100 fine-tuning slider, stream-aware live estimation, and the Compress PDF action.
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
  const estimatedSizeText = estimate
    ? estimate.minEstimatedBytes === estimate.maxEstimatedBytes
      ? `~${formatCompressionBytes(estimate.minEstimatedBytes)}`
      : `~${formatCompressionBytes(estimate.minEstimatedBytes)} – ${formatCompressionBytes(
          estimate.maxEstimatedBytes
        )}`
    : "—";

  const estimatedReductionText = estimate
    ? estimate.maxReductionPercent <= 0
      ? "0% (Est.)"
      : estimate.minReductionPercent === estimate.maxReductionPercent
      ? `~${estimate.maxReductionPercent}% est.`
      : `~${estimate.minReductionPercent}% – ${estimate.maxReductionPercent}% est.`
    : "Calculating...";

  return (
    <aside className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 flex flex-col gap-5 lg:sticky lg:top-24">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
          Compression level
        </h2>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
            settings.mode === "custom"
              ? "bg-amber-50 text-amber-800 border-amber-200"
              : "bg-orange-50 text-orange-700 border-orange-200"
          }`}
        >
          {settings.levelLabel}
        </span>
      </div>

      {/* Three Radio-Style Preset Cards */}
      <div role="radiogroup" aria-label="Compression level presets" className="space-y-2.5">
        {PRESET_CARDS.map((card) => {
          const cfg = COMPRESS_PRESETS[card.configKey];
          const isSelected = settings.mode === card.mode;
          return (
            <button
              key={card.mode}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectPresetMode(card.mode)}
              className={`w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                isSelected
                  ? "bg-orange-50/75 border-orange-500 ring-1 ring-orange-500 shadow-xs"
                  : "bg-white border-slate-200 hover:border-orange-300 hover:bg-slate-50/50"
              }`}
            >
              {/* Radio indicator */}
              <span
                className={`mt-0.5 w-4.5 h-4.5 w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                  isSelected ? "border-orange-600 bg-orange-600" : "border-slate-300 bg-white"
                }`}
              >
                {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span
                    className={`text-xs sm:text-sm font-extrabold ${
                      isSelected ? "text-slate-950" : "text-slate-900"
                    }`}
                  >
                    {cfg.label}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isSelected
                        ? "bg-orange-100 text-orange-800"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {card.intensityBadge}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-snug">{cfg.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Adjustable 0-100 Intensity Slider */}
      <div className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/90 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="compression-intensity-slider"
            className="text-xs font-bold text-slate-800 flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-orange-600" />
            <span>Custom Compression Intensity</span>
          </label>
          <span className="text-xs font-extrabold text-orange-700 tabular-nums">
            {intensity} / 100
          </span>
        </div>

        <div className="py-1.5">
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
            aria-valuetext={`${settings.levelLabel}, max width ${settings.maxImageDim}px, JPEG quality ${Math.round(
              settings.jpegQuality * 100
            )}%`}
            style={{
              background: `linear-gradient(to right, #ea580c 0%, #ea580c ${intensity}%, #cbd5e1 ${intensity}%, #cbd5e1 100%)`,
            }}
            className="pdfkarlo-slider w-full touch-none"
          />
        </div>

        {/* Scale Quick Labels */}
        <div className="flex items-center justify-between text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => onSelectPresetMode("light")}
            className={`cursor-pointer transition-colors ${
              settings.mode === "light" ? "text-orange-700 font-bold" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Light
          </button>
          <button
            type="button"
            onClick={() => onSelectPresetMode("recommended")}
            className={`cursor-pointer transition-colors ${
              settings.mode === "recommended"
                ? "text-orange-700 font-bold"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Balanced
          </button>
          <button
            type="button"
            onClick={() => onSelectPresetMode("strong")}
            className={`cursor-pointer transition-colors ${
              settings.mode === "strong" ? "text-orange-700 font-bold" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Strong
          </button>
        </div>

        {/* Real Engine Parameter Mapping Readout */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200/80 text-[10px] font-medium text-slate-600">
          <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200">
            Max width: <strong className="text-slate-900">{settings.maxImageDim}px</strong>
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200">
            JPEG q: <strong className="text-slate-900">{Math.round(settings.jpegQuality * 100)}%</strong>
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200">
            Metadata trim:{" "}
            <strong className="text-slate-900">
              {settings.stripOptionalMetadata ? "On" : "Preserved"}
            </strong>
          </span>
        </div>
      </div>

      {/* Live Honest Estimate Panel */}
      <div className="p-4 rounded-2xl bg-orange-50/45 border border-orange-200/80 space-y-2.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
            Live Output Estimate
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-orange-700 border border-orange-200">
            Approximate
          </span>
        </div>

        {isAnalyzing ? (
          <div className="flex items-center gap-2 text-xs text-slate-600 py-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-600" />
            <span>Scanning embedded images and metadata streams...</span>
          </div>
        ) : analysis && estimate ? (
          <>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-2.5 rounded-xl bg-white border border-orange-100">
                <div className="text-[10px] text-slate-500">Original Size</div>
                <div className="font-extrabold text-slate-900 mt-0.5">
                  {formatCompressionBytes(estimate.originalBytes)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-orange-100">
                <div className="text-[10px] text-slate-500">Estimated Output</div>
                <div className="font-extrabold text-orange-700 mt-0.5">{estimatedSizeText}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-orange-100">
                <div className="text-[10px] text-slate-500">Est. Reduction</div>
                <div className="font-extrabold text-slate-900 mt-0.5">{estimatedReductionText}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-orange-100">
                <div className="text-[10px] text-slate-500">Image Quality</div>
                <div className="font-bold text-slate-800 mt-0.5 truncate" title={settings.qualityLabel}>
                  {settings.qualityLabel}
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-600 leading-relaxed flex items-start gap-1.5 pt-1">
              <Info className="w-3.5 h-3.5 text-orange-600 flex-shrink-0 mt-0.5" />
              <span>{estimate.confidenceNote}</span>
            </p>
          </>
        ) : (
          <p className="text-[11px] text-slate-500">Upload a PDF to inspect compression potential.</p>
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
