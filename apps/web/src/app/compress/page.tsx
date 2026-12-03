"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { ToolSwitcherNav } from "@/components/ToolSwitcherNav";
import { FileUploadZone } from "@/components/FileUploadZone";
import { JobProgressBar } from "@/components/JobProgressBar";
import { WorkspaceHeader } from "@/components/workspace/WorkspaceHeader";
import { PdfPageGrid } from "@/components/workspace/PdfPageGrid";
import { PdfThumbnailCard } from "@/components/workspace/PdfThumbnailCard";
import { PagePreviewModal } from "@/components/workspace/PagePreviewModal";
import { ToolSeoSection } from "@/components/ToolSeoSection";
import {
  CheckCircle2,
  AlertCircle,
  Download,
  Lock,
  Info,
  ShieldCheck,
  RotateCcw,
  Check,
  Minimize2,
  AlertTriangle,
} from "lucide-react";
import {
  COMPRESS_PRESETS,
  CompressPdfService,
  CompressQualityPreset,
  PdfCompressionAnalysis,
  PdfCompressionResult,
} from "@/lib/converters/compressPdfService";
import { FileSizeLimitError, MAX_FILE_SIZE_BYTES } from "@/lib/pdf/types";
import { PdfThumbnailService } from "@/lib/pdf/thumbnailService";
import { COMPRESS_SEO_DATA } from "@/lib/seoData";
import { useWorkspaceUI } from "@/components/WorkspaceUIContext";

type CompressState = "IDLE" | "FILE_SELECTED" | "PROCESSING" | "SUCCESS" | "ERROR";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function CompressPdfPage() {
  const [state, setState] = useState<CompressState>("IDLE");
  const [file, setFile] = useState<File | null>(null);
  const [fileBuffer, setFileBuffer] = useState<ArrayBuffer | null>(null);
  const [docKey, setDocKey] = useState<string>("");
  const [analysis, setAnalysis] = useState<PdfCompressionAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  const [preset, setPreset] = useState<CompressQualityPreset>("recommended");
  const [zoomPage, setZoomPage] = useState<number | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>("Analyzing document streams...");
  const [result, setResult] = useState<PdfCompressionResult | null>(null);

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isEncryptedError, setIsEncryptedError] = useState<boolean>(false);
  const [isUnsupportedError, setIsUnsupportedError] = useState<boolean>(false);

  const { setIsWorkspaceActive } = useWorkspaceUI();
  const docKeyRef = useRef<string>("");

  useEffect(() => {
    setIsWorkspaceActive(state !== "IDLE");
    return () => setIsWorkspaceActive(false);
  }, [state, setIsWorkspaceActive]);

  useEffect(() => {
    docKeyRef.current = docKey;
  }, [docKey]);

  useEffect(() => {
    return () => {
      if (docKeyRef.current) {
        PdfThumbnailService.disposeDocument(docKeyRef.current);
      }
    };
  }, []);

  const handleFileSelected = async (files: File[]) => {
    if (files.length === 0) return;
    const target = files[0];

    if (!target.name.toLowerCase().endsWith(".pdf")) {
      setFile(target);
      setIsEncryptedError(false);
      setIsUnsupportedError(true);
      setErrorMessage(`"${target.name}" is not a PDF file. Please select a valid .pdf document.`);
      setState("ERROR");
      return;
    }

    if (target.size > MAX_FILE_SIZE_BYTES) {
      const limitErr = new FileSizeLimitError(target.name, target.size, MAX_FILE_SIZE_BYTES);
      setFile(target);
      setIsEncryptedError(false);
      setIsUnsupportedError(false);
      setErrorMessage(limitErr.message);
      setState("ERROR");
      return;
    }

    if (docKey) {
      await PdfThumbnailService.disposeDocument(docKey);
    }

    setFile(target);
    setDocKey(`cmp_${target.name}_${target.size}_${Date.now()}`);
    setAnalysis(null);
    setResult(null);
    setIsAnalyzing(true);
    setErrorMessage("");
    setIsEncryptedError(false);
    setIsUnsupportedError(false);
    setState("FILE_SELECTED");

    try {
      const buf = await target.arrayBuffer();
      const info = await CompressPdfService.analyze(target, buf);
      setFileBuffer(buf);
      setAnalysis(info);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not analyze PDF file.";
      const name = err instanceof Error ? err.name : "";
      const lower = msg.toLowerCase();
      setIsEncryptedError(
        name === "EncryptedPdfError" || lower.includes("password") || lower.includes("encrypt")
      );
      setIsUnsupportedError(false);
      setErrorMessage(msg);
      setState("ERROR");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCompress = async () => {
    if (!file || isAnalyzing) return;

    if (docKey) {
      await PdfThumbnailService.disposeDocument(docKey);
    }
    setFileBuffer(null);
    setZoomPage(null);
    setState("PROCESSING");
    setProgress(5);
    setStatusText("Starting PDF compression pipeline...");

    try {
      const out = await CompressPdfService.compress(file, preset, (pct, status) => {
        setProgress(pct);
        setStatusText(status);
      });
      setResult(out);
      setState("SUCCESS");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to compress PDF document.";
      const lower = msg.toLowerCase();
      setIsEncryptedError(lower.includes("password") || lower.includes("encrypt"));
      setIsUnsupportedError(false);
      setErrorMessage(msg);
      setState("ERROR");
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleReset = () => {
    if (docKey) {
      PdfThumbnailService.disposeDocument(docKey);
    }
    setFile(null);
    setFileBuffer(null);
    setDocKey("");
    setAnalysis(null);
    setResult(null);
    setZoomPage(null);
    setErrorMessage("");
    setIsEncryptedError(false);
    setIsUnsupportedError(false);
    setProgress(0);
    setState("IDLE");
  };

  const totalPagesDisplay = analysis?.pageCount || 0;

  return (
    <div
      className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3 ${
        state === "IDLE" ? "pb-16 sm:pb-24" : "pb-8 sm:pb-10"
      } flex flex-col`}
    >
      {state === "IDLE" && <ToolSwitcherNav currentTool="compress" />}

      {/* Step 1: IDLE */}
      {state === "IDLE" && (
        <div className="max-w-2xl w-full mx-auto flex flex-col items-center justify-center text-center space-y-4 pt-1 sm:pt-3 pb-8 sm:pb-12">
          <div>
            <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-2 flex items-center justify-center">
              <Image
                src="/icons/tool-compress.png"
                alt="Compress PDF"
                width={64}
                height={64}
                priority
                className="w-full h-full object-contain drop-shadow-sm hover:scale-105 transition-transform"
              />
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
              Compress PDF
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-500 font-medium">
              Optimize embedded images and PDF streams locally while keeping text and links searchable.
            </p>
          </div>

          <FileUploadZone
            onFilesSelected={handleFileSelected}
            accept=".pdf,application/pdf"
            acceptedExtensions={[".pdf"]}
            passAllDroppedFiles={true}
            multiple={false}
            maxFiles={1}
            buttonText="Select PDF file"
            sublabel="or drop PDF here (up to 100 MB)"
            dragSublabel="Drop your PDF file here"
          />
        </div>
      )}

      {/* Step 2: Workspace */}
      {state === "FILE_SELECTED" && file && (
        <div className="space-y-6">
          <WorkspaceHeader
            filename={file.name}
            fileSizeBytes={file.size}
            pageCount={analysis?.pageCount ?? null}
            isDetecting={isAnalyzing}
            detectingLabel="Analyzing PDF..."
            onReset={handleReset}
            toolName="Compress PDF"
            toolIcon={
              <Image
                src="/icons/tool-compress.png"
                alt="Compress PDF"
                width={28}
                height={28}
                className="w-6 h-6 object-contain"
              />
            }
          />

          {/* Pre-Compression Document Analysis Banner */}
          {analysis && (
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Document Analysis
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    analysis.compressibilityLabel === "High Potential"
                      ? "bg-orange-100 text-orange-800 border border-orange-200"
                      : analysis.compressibilityLabel === "Moderate Potential"
                      ? "bg-amber-50 text-amber-800 border border-amber-200"
                      : "bg-slate-100 text-slate-700 border border-slate-200"
                  }`}
                >
                  {analysis.compressibilityLabel}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] text-slate-500">Original Size</div>
                  <div className="font-extrabold text-slate-900 mt-0.5">
                    {formatBytes(analysis.fileSizeBytes)}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] text-slate-500">Embedded Images</div>
                  <div className="font-extrabold text-slate-900 mt-0.5">
                    {analysis.totalImageCount} ({analysis.recompressibleImageCount} optimizable)
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] text-slate-500">Image Stream Data</div>
                  <div className="font-extrabold text-slate-900 mt-0.5">
                    {formatBytes(analysis.totalImageStreamBytes)}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] text-slate-500">Metadata / Thumb Bloat</div>
                  <div className="font-extrabold text-slate-900 mt-0.5">
                    {formatBytes(analysis.metadataBloatBytes)}
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 flex items-start gap-2">
                <Info className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
                <span>{analysis.analysisSummary}</span>
              </p>
            </div>
          )}

          {/* Compression Level Presets */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(["low", "recommended", "high"] as CompressQualityPreset[]).map((key) => {
              const cfg = COMPRESS_PRESETS[key];
              const active = preset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreset(key)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? "bg-orange-50/70 border-orange-500 shadow-sm ring-1 ring-orange-500"
                      : "bg-white border-slate-200 hover:border-orange-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-extrabold text-slate-900">{cfg.label}</span>
                    {active && <Check className="w-4 h-4 text-orange-600 stroke-[3]" />}
                  </div>
                  <p className="text-[11px] text-slate-600">{cfg.subtitle}</p>
                  <p className="text-[10px] text-slate-400 mt-1.5">
                    Max image width: {cfg.maxImageDim}px &bull; JPEG q={Math.round(cfg.jpegQuality * 100)}%
                  </p>
                </button>
              );
            })}
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-orange-600 flex-shrink-0" />
            <span>
              Image compression in Recommended &amp; High modes is lossy on embedded raster images while keeping vector text, fonts, hyperlinks, and annotations untouched.
            </span>
          </div>

          {/* Page Thumbnail Preview Grid */}
          {totalPagesDisplay > 0 && (
            <PdfPageGrid totalPages={totalPagesDisplay} hideToolbar={true}>
              {Array.from({ length: totalPagesDisplay }, (_, i) => i + 1).map((pageNum) => (
                <PdfThumbnailCard
                  key={pageNum}
                  docId={docKey}
                  buffer={fileBuffer}
                  pageNumber={pageNum}
                  onOpenZoom={(p) => setZoomPage(p)}
                  actionsSlot={
                    <div className="text-[10px] text-slate-500 text-center font-medium">
                      Page {pageNum}
                    </div>
                  }
                />
              ))}
            </PdfPageGrid>
          )}

          {/* Action Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={handleCompress}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-orange-600/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Minimize2 className="w-4 h-4" />
              <span>Compress PDF Now</span>
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Progress */}
      {state === "PROCESSING" && (
        <JobProgressBar
          progress={progress}
          statusText={statusText}
          subtext="Optimizing embedded images and PDF streams locally in browser memory"
        />
      )}

      {/* Step 4: Success */}
      {state === "SUCCESS" && result && (
        <div className="max-w-xl mx-auto p-8 bg-white rounded-3xl border border-slate-200 shadow-md text-center space-y-6">
          <div
            className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center ${
              result.isSmaller ? "bg-orange-100 text-orange-600" : "bg-amber-100 text-amber-700"
            }`}
          >
            {result.isSmaller ? (
              <CheckCircle2 className="w-8 h-8" />
            ) : (
              <Info className="w-8 h-8" />
            )}
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {result.isSmaller
                ? `PDF Compressed by ${result.reductionPercent}%!`
                : "PDF Analyzed & Saved (Already Optimized)"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {result.isSmaller
                ? `Saved ${formatBytes(result.savedBytes)} while keeping ${result.pageCount} pages valid locally.`
                : "Output size did not shrink further because this PDF is already compactly encoded."}
            </p>
          </div>

          {/* Honest Comparison Metrics Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-left text-xs space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center pb-3 border-b border-slate-200/80">
              <div>
                <div className="text-[10px] text-slate-500">Original Size</div>
                <div className="font-extrabold text-slate-900 text-sm">
                  {formatBytes(result.originalSizeBytes)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">Result Size</div>
                <div className="font-extrabold text-slate-900 text-sm">
                  {formatBytes(result.compressedSizeBytes)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">Size Change</div>
                <div
                  className={`font-extrabold text-sm ${
                    result.isSmaller ? "text-orange-600" : "text-slate-600"
                  }`}
                >
                  {result.reductionPercent > 0
                    ? `-${result.reductionPercent}%`
                    : result.reductionPercent < 0
                    ? `+${Math.abs(result.reductionPercent)}%`
                    : "0%"}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
              <span>
                Images optimized: <strong>{result.imagesOptimized}</strong> / {result.imagesInspected}
              </span>
              <span>
                Metadata trimmed: <strong>{formatBytes(result.metadataTrimmedBytes)}</strong>
              </span>
            </div>
          </div>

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

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="w-full py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>
                {result.isSmaller ? "Download Compressed PDF" : "Download Optimized Copy"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-orange-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Compress Another PDF</span>
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Error */}
      {state === "ERROR" && (
        <div className="max-w-lg mx-auto p-8 bg-white rounded-3xl border border-rose-200 shadow-md text-center space-y-6">
          <div className="w-14 h-14 mx-auto rounded-full bg-rose-100 flex items-center justify-center text-rose-600">
            {isEncryptedError ? <Lock className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {isEncryptedError
                ? "Password-Protected PDF"
                : isUnsupportedError
                ? "Unsupported Document Format"
                : "Compression Error"}
            </h2>
            <p className="mt-2 text-xs text-rose-600 font-medium leading-relaxed">
              {errorMessage}
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Try Again with Another File
          </button>
        </div>
      )}

      {fileBuffer && file && (
        <PagePreviewModal
          isOpen={zoomPage !== null}
          onClose={() => setZoomPage(null)}
          docId={docKey}
          buffer={fileBuffer}
          pageNumber={zoomPage || 1}
          totalPages={totalPagesDisplay}
          onNavigate={(newPage) => setZoomPage(newPage)}
          rotation={0}
        />
      )}

      {state === "IDLE" && <ToolSeoSection data={COMPRESS_SEO_DATA} />}
    </div>
  );
}
