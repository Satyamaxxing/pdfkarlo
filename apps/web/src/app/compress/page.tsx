"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import { ToolSwitcherNav } from "@/components/ToolSwitcherNav";
import { FileUploadZone } from "@/components/FileUploadZone";
import { JobProgressBar } from "@/components/JobProgressBar";
import { PdfPageGrid } from "@/components/workspace/PdfPageGrid";
import { PdfThumbnailCard } from "@/components/workspace/PdfThumbnailCard";
import { PagePreviewModal } from "@/components/workspace/PagePreviewModal";
import { CompressOptionsPanel } from "@/components/workspace/CompressOptionsPanel";
import { CompressResultView } from "@/components/workspace/CompressResultView";
import { ToolSeoSection } from "@/components/ToolSeoSection";
import {
  AlertCircle,
  Lock,
  Info,
  ShieldCheck,
  Trash2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  COMPRESS_MODE_ANCHORS,
  CompressPdfService,
  CompressSelectionMode,
  PdfCompressionAnalysis,
  PdfCompressionResult,
  estimateCompressionRange,
  formatCompressionBytes,
  resolveCompressionSettings,
} from "@/lib/converters/compressPdfService";
import { FileSizeLimitError, MAX_FILE_SIZE_BYTES } from "@/lib/pdf/types";
import { PdfThumbnailService } from "@/lib/pdf/thumbnailService";
import { COMPRESS_SEO_DATA } from "@/lib/seoData";
import { useWorkspaceUI } from "@/components/WorkspaceUIContext";

type CompressState = "IDLE" | "FILE_SELECTED" | "PROCESSING" | "SUCCESS" | "ERROR";

export default function CompressPdfPage() {
  const [state, setState] = useState<CompressState>("IDLE");
  const [file, setFile] = useState<File | null>(null);
  const [fileBuffer, setFileBuffer] = useState<ArrayBuffer | null>(null);
  const [docKey, setDocKey] = useState<string>("");
  const [analysis, setAnalysis] = useState<PdfCompressionAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [intensity, setIntensity] = useState<number>(COMPRESS_MODE_ANCHORS.recommended);
  const [selectedModeOverride, setSelectedModeOverride] =
    useState<CompressSelectionMode>("recommended");
  const [showAllPages, setShowAllPages] = useState<boolean>(false);
  const [zoomPage, setZoomPage] = useState<number | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>("Analyzing document streams...");
  const [result, setResult] = useState<PdfCompressionResult | null>(null);

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isEncryptedError, setIsEncryptedError] = useState<boolean>(false);
  const [isUnsupportedError, setIsUnsupportedError] = useState<boolean>(false);

  const { setIsWorkspaceActive } = useWorkspaceUI();
  const docKeyRef = useRef<string>("");
  const analysisSeqRef = useRef<number>(0);
  const submittingRef = useRef<boolean>(false);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const activeDownloadUrlsRef = useRef<Set<string>>(new Set());

  const resolvedSettings = useMemo(
    () =>
      resolveCompressionSettings({
        intensity,
        mode: selectedModeOverride,
      }),
    [intensity, selectedModeOverride]
  );

  const liveEstimate = useMemo(
    () => estimateCompressionRange(analysis, resolvedSettings),
    [analysis, resolvedSettings]
  );

  useEffect(() => {
    setIsWorkspaceActive(state !== "IDLE");
    return () => setIsWorkspaceActive(false);
  }, [state, setIsWorkspaceActive]);

  useEffect(() => {
    docKeyRef.current = docKey;
  }, [docKey]);

  useEffect(() => {
    const urlSet = activeDownloadUrlsRef.current;
    return () => {
      if (docKeyRef.current) {
        PdfThumbnailService.disposeDocument(docKeyRef.current);
      }
      urlSet.forEach((url) => URL.revokeObjectURL(url));
      urlSet.clear();
    };
  }, []);

  const handleSelectPresetMode = (mode: Exclude<CompressSelectionMode, "custom">) => {
    setSelectedModeOverride(mode);
    setIntensity(COMPRESS_MODE_ANCHORS[mode]);
  };

  const handleIntensityChange = (nextVal: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nextVal)));
    setIntensity(clamped);
    if (clamped === COMPRESS_MODE_ANCHORS.light) {
      setSelectedModeOverride("light");
    } else if (clamped === COMPRESS_MODE_ANCHORS.recommended) {
      setSelectedModeOverride("recommended");
    } else if (clamped === COMPRESS_MODE_ANCHORS.strong) {
      setSelectedModeOverride("strong");
    } else {
      setSelectedModeOverride("custom");
    }
  };

  const handleFileSelected = async (files: File[]) => {
    if (files.length === 0 || submittingRef.current) return;
    const target = files[0];
    const reqSeq = ++analysisSeqRef.current;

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
    setFileBuffer(null);
    setDocKey(`cmp_${target.name}_${target.size}_${Date.now()}`);
    setAnalysis(null);
    setResult(null);
    setShowAllPages(false);
    setZoomPage(null);
    setIsAnalyzing(true);
    setErrorMessage("");
    setIsEncryptedError(false);
    setIsUnsupportedError(false);
    setState("FILE_SELECTED");

    try {
      const buf = await target.arrayBuffer();
      const info = await CompressPdfService.analyze(target, buf);
      if (analysisSeqRef.current !== reqSeq) return;
      setFileBuffer(buf);
      setAnalysis(info);
    } catch (err: unknown) {
      if (analysisSeqRef.current !== reqSeq) return;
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
      if (analysisSeqRef.current === reqSeq) {
        setIsAnalyzing(false);
      }
    }
  };

  const handleReplaceFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = "";
    if (files.length > 0) {
      void handleFileSelected(files);
    }
  };

  const handleCompress = async () => {
    if (!file || isAnalyzing || submittingRef.current) return;

    submittingRef.current = true;
    setIsSubmitting(true);

    if (docKey) {
      await PdfThumbnailService.disposeDocument(docKey);
    }
    setFileBuffer(null);
    setZoomPage(null);
    setShowAllPages(false);
    setState("PROCESSING");
    setProgress(5);
    setStatusText("Starting PDF compression pipeline...");

    try {
      const out = await CompressPdfService.compress(
        file,
        { intensity, mode: selectedModeOverride },
        (pct, status) => {
          setProgress(pct);
          setStatusText(status);
        }
      );
      setResult(out);
      setState("SUCCESS");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to compress PDF document.";
      const lower = msg.toLowerCase();
      setIsEncryptedError(lower.includes("password") || lower.includes("encrypt"));
      setIsUnsupportedError(false);
      setErrorMessage(msg);
      setState("ERROR");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    activeDownloadUrlsRef.current.add(url);
    const a = document.createElement("a");
    a.href = url;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => {
      URL.revokeObjectURL(url);
      activeDownloadUrlsRef.current.delete(url);
    }, 1500);
  };

  const handleReset = () => {
    analysisSeqRef.current++;
    if (docKey) {
      void PdfThumbnailService.disposeDocument(docKey);
    }
    activeDownloadUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    activeDownloadUrlsRef.current.clear();

    setFile(null);
    setFileBuffer(null);
    setDocKey("");
    setAnalysis(null);
    setResult(null);
    setShowAllPages(false);
    setZoomPage(null);
    setErrorMessage("");
    setIsEncryptedError(false);
    setIsUnsupportedError(false);
    setIsAnalyzing(false);
    setIsSubmitting(false);
    submittingRef.current = false;
    setProgress(0);
    setState("IDLE");
  };

  const totalPagesDisplay = analysis?.pageCount || 0;

  return (
    <div
      className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3 ${
        state === "IDLE" ? "pb-16 sm:pb-24" : "pb-8 sm:pb-12"
      } flex flex-col`}
    >
      {state === "IDLE" && <ToolSwitcherNav currentTool="compress" />}

      {/* Step 1: IDLE Upload View */}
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
              Choose Light, Recommended, Strong, or custom slider intensity locally while keeping text and links sharp.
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

      {/* Hidden Input for Replace File Action */}
      <input
        ref={replaceInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={handleReplaceFileInputChange}
        aria-label="Replace selected PDF file"
      />

      {/* Step 2: Split Compression Workspace */}
      {state === "FILE_SELECTED" && file && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-2">
          {/* Left Column: Uploaded PDF Preview & Stream Analysis */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
              {/* Top File Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center flex-shrink-0">
                    <Image
                      src="/icons/tool-compress.png"
                      alt="Compress PDF"
                      width={24}
                      height={24}
                      className="w-5 h-5 object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm font-bold text-slate-900 truncate" title={file.name}>
                        {file.name}
                      </span>
                      <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-200 flex-shrink-0">
                        <ShieldCheck className="w-3 h-3 text-orange-600" /> Local
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {formatCompressionBytes(file.size)} &bull;{" "}
                      {isAnalyzing
                        ? "Analyzing PDF..."
                        : totalPagesDisplay > 0
                        ? `${totalPagesDisplay} ${totalPagesDisplay === 1 ? "page" : "pages"}`
                        : "Ready"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => replaceInputRef.current?.click()}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-orange-50 hover:text-orange-700 border border-transparent hover:border-orange-200 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={isSubmitting}
                    aria-label="Remove uploaded PDF"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/70 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>

              {/* Centered Single-File Preview Card (iLovePDF inspired, PDFKarlo styling) */}
              <div className="rounded-2xl bg-slate-50/75 border border-slate-200/80 p-5 sm:p-6 flex flex-col items-center justify-center">
                {totalPagesDisplay > 0 ? (
                  <div className="w-full max-w-[210px] space-y-2.5">
                    <PdfThumbnailCard
                      docId={docKey}
                      buffer={fileBuffer}
                      pageNumber={1}
                      onOpenZoom={(p) => setZoomPage(p)}
                      actionsSlot={
                        <div className="text-[10px] font-semibold text-slate-500 text-center truncate" title={file.name}>
                          {totalPagesDisplay > 1 ? `Page 1 of ${totalPagesDisplay}` : "Page 1"}
                        </div>
                      }
                    />
                  </div>
                ) : (
                  <div className="py-10 text-center text-xs text-slate-500">
                    Rendering document preview...
                  </div>
                )}

                {totalPagesDisplay > 1 && (
                  <button
                    type="button"
                    onClick={() => setShowAllPages((prev) => !prev)}
                    className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-orange-300 hover:text-orange-700 transition-colors cursor-pointer shadow-xs"
                  >
                    {showAllPages ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" />
                        <span>Hide All {totalPagesDisplay} Pages</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" />
                        <span>Preview All {totalPagesDisplay} Pages</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Expandable Multi-Page Grid */}
              {showAllPages && totalPagesDisplay > 1 && (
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

              {/* Pre-Compression Document Analysis Summary */}
              {analysis && (
                <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/90 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      Document Analysis
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        analysis.compressibilityLabel === "High Potential"
                          ? "bg-orange-100 text-orange-800 border border-orange-200"
                          : analysis.compressibilityLabel === "Moderate Potential"
                          ? "bg-amber-50 text-amber-800 border border-amber-200"
                          : "bg-white text-slate-700 border border-slate-200"
                      }`}
                    >
                      {analysis.compressibilityLabel}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200/70">
                      <div className="text-[10px] text-slate-500">Original Size</div>
                      <div className="font-extrabold text-slate-900 mt-0.5">
                        {formatCompressionBytes(analysis.fileSizeBytes)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200/70">
                      <div className="text-[10px] text-slate-500">Embedded Images</div>
                      <div className="font-extrabold text-slate-900 mt-0.5">
                        {analysis.totalImageCount} ({analysis.recompressibleImageCount} optimizable)
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200/70">
                      <div className="text-[10px] text-slate-500">Image Data</div>
                      <div className="font-extrabold text-slate-900 mt-0.5">
                        {formatCompressionBytes(analysis.totalImageStreamBytes)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200/70">
                      <div className="text-[10px] text-slate-500">Metadata Bloat</div>
                      <div className="font-extrabold text-slate-900 mt-0.5">
                        {formatCompressionBytes(analysis.metadataBloatBytes)}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 flex items-start gap-2">
                    <Info className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
                    <span>{analysis.analysisSummary}</span>
                  </p>
                </div>
              )}

              <div className="p-3 rounded-xl bg-orange-50/40 border border-orange-200/70 text-[11px] text-slate-600 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-orange-600 flex-shrink-0" />
                <span>
                  Lossy optimization applies only to embedded raster images; vector text, fonts, hyperlinks, and annotations stay sharp and searchable.
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Compression Level & Slider Panel */}
          <div className="lg:col-span-5">
            <CompressOptionsPanel
              intensity={intensity}
              onIntensityChange={handleIntensityChange}
              onSelectPresetMode={handleSelectPresetMode}
              settings={resolvedSettings}
              analysis={analysis}
              estimate={liveEstimate}
              isAnalyzing={isAnalyzing}
              isSubmitting={isSubmitting}
              onCompress={handleCompress}
            />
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

      {/* Step 4: Results */}
      {state === "SUCCESS" && result && (
        <CompressResultView
          result={result}
          onDownload={handleDownload}
          onReset={handleReset}
        />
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
