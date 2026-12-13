// Word to PDF route: convert .docx files locally in browser.
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { ToolSwitcherNav } from "@/components/ToolSwitcherNav";
import { FileUploadZone } from "@/components/FileUploadZone";
import { JobProgressBar } from "@/components/JobProgressBar";
import { WorkspaceHeader } from "@/components/workspace/WorkspaceHeader";
import { PdfPageGrid } from "@/components/workspace/PdfPageGrid";
import { ToolSeoSection } from "@/components/ToolSeoSection";
import { WORD_TO_PDF_SEO_DATA } from "@/lib/seoData";
import { useWorkspaceUI } from "@/components/WorkspaceUIContext";
import { ClientPdfService } from "@/lib/pdf/clientPdfService";
import { WordToPdfService } from "@/lib/converters/wordToPdfService";
import {
  FileSizeLimitError,
  MAX_FILE_SIZE_BYTES,
  ProcessedOutput,
  WordToPdfInspection,
  WordToPdfStats,
} from "@/lib/converters/types";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Info,
  Loader2,
  Lock,
  RotateCcw,
  ShieldCheck,
  X,
  ZoomIn,
} from "lucide-react";

type ConversionState = "IDLE" | "FILE_SELECTED" | "PROCESSING" | "SUCCESS" | "ERROR";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function WordToPdfPage() {
  const [state, setState] = useState<ConversionState>("IDLE");
  const [file, setFile] = useState<File | null>(null);
  const [inspection, setInspection] = useState<WordToPdfInspection | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [inspectProgress, setInspectProgress] = useState(0);
  const [inspectStatus, setInspectStatus] = useState("");

  // Options
  const [includeSearchableText, setIncludeSearchableText] = useState(true);

  // High-res zoom modal state
  const [zoomPage, setZoomPage] = useState<number | null>(null);
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);
  const [zoomLoading, setZoomLoading] = useState(false);

  // Progress / output / error state
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [processedOutput, setProcessedOutput] = useState<ProcessedOutput | null>(null);
  const [conversionStats, setConversionStats] = useState<WordToPdfStats | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [errorCode, setErrorCode] = useState("");

  const { setIsWorkspaceActive } = useWorkspaceUI();

  useEffect(() => {
    setIsWorkspaceActive(state !== "IDLE");
    return () => setIsWorkspaceActive(false);
  }, [state, setIsWorkspaceActive]);

  // Keyboard support for zoom modal
  useEffect(() => {
    if (zoomPage === null) return;
    const total = inspection?.pageCount || 1;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomPage(null);
      if (e.key === "ArrowLeft" && zoomPage > 1) setZoomPage(zoomPage - 1);
      if (e.key === "ArrowRight" && zoomPage < total) setZoomPage(zoomPage + 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomPage, inspection]);

  // Render high-res zoom preview when modal page changes
  useEffect(() => {
    if (zoomPage === null || !file) return;
    let active = true;
    setZoomLoading(true);
    setZoomSrc(null);

    WordToPdfService.renderSinglePageHighRes(file, zoomPage)
      .then((src) => {
        if (active) {
          setZoomSrc(src);
          setZoomLoading(false);
        }
      })
      .catch(() => {
        if (active) setZoomLoading(false);
      });

    return () => {
      active = false;
    };
  }, [zoomPage, file]);

  const handleFileSelected = async (selected: File[]) => {
    if (!selected || selected.length === 0) return;
    const target = selected[0];
    setFile(target);
    setInspection(null);
    setProcessedOutput(null);
    setConversionStats(null);
    setErrorMessage("");
    setErrorCode("");
    setState("FILE_SELECTED");
    setIsInspecting(true);
    setInspectProgress(10);
    setInspectStatus("Validating Word (.docx) archive...");

    try {
      if (target.size > MAX_FILE_SIZE_BYTES) {
        throw new FileSizeLimitError(target.name, target.size, MAX_FILE_SIZE_BYTES);
      }
      const info = await WordToPdfService.inspect(target, (pct, msg) => {
        setInspectProgress(pct);
        setInspectStatus(msg);
      });
      setInspection(info);
      setIsInspecting(false);
    } catch (err: unknown) {
      setIsInspecting(false);
      setState("ERROR");
      setErrorCode((err as { code?: string })?.code || "");
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to inspect the selected Word document."
      );
    }
  };

  const handleReset = () => {
    setState("IDLE");
    setFile(null);
    setInspection(null);
    setIsInspecting(false);
    setInspectProgress(0);
    setInspectStatus("");
    setZoomPage(null);
    setZoomSrc(null);
    setProgress(0);
    setStatusText("");
    setProcessedOutput(null);
    setConversionStats(null);
    setErrorMessage("");
    setErrorCode("");
  };

  const handleConvert = async () => {
    if (!file || isInspecting) return;

    setState("PROCESSING");
    setProgress(8);
    setStatusText("Preparing Word to PDF conversion locally...");
    setErrorMessage("");
    setErrorCode("");

    try {
      const outputFilename = file.name.replace(/\.docx$/i, "") + ".pdf";
      const result = await WordToPdfService.convert(
        file,
        {
          includeSearchableText,
          qualityScale: 2,
          outputFilename,
        },
        (percent, status) => {
          setProgress(percent);
          setStatusText(status);
        }
      );

      setProcessedOutput(result.output);
      setConversionStats(result.stats);
      setProgress(100);
      setState("SUCCESS");
    } catch (err: unknown) {
      setErrorCode((err as { code?: string })?.code || "");
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to convert Word (.docx) to PDF."
      );
      setState("ERROR");
    }
  };

  const handleDownload = () => {
    if (processedOutput) {
      ClientPdfService.triggerDownload(processedOutput);
    }
  };

  const isEncryptedError =
    errorCode === "ENCRYPTED_DOCX" ||
    errorMessage.toLowerCase().includes("password") ||
    errorMessage.toLowerCase().includes("encrypt");
  const isUnsupportedError =
    errorCode === "UNSUPPORTED_DOC_FORMAT" ||
    errorMessage.toLowerCase().includes("not supported");

  return (
    <div
      className={`pdfkarlo-container pt-2 sm:pt-3 ${
        state === "IDLE" ? "pb-16 sm:pb-24" : "pb-8 sm:pb-10"
      } flex flex-col`}
    >
      {/* Studio Navigation & Tool Switcher */}
      {state === "IDLE" && <ToolSwitcherNav currentTool="word-to-pdf" />}

      {/* Step 1: Upload Zone */}
      {state === "IDLE" && (
        <div className="max-w-2xl w-full mx-auto flex flex-col items-center justify-center text-center space-y-4 pt-1 sm:pt-3 pb-8 sm:pb-12">
          <div>
            <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-2 flex items-center justify-center">
              <Image
                src="/icons/tool-word-to-pdf.png"
                alt="Word to PDF"
                width={64}
                height={64}
                priority
                className="w-full h-full object-contain drop-shadow-sm hover:scale-105 transition-transform"
              />
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
              Word to PDF
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-500 font-medium">
              Convert Microsoft Word (.docx) files into share-ready PDFs locally in your browser.
            </p>
          </div>

          <FileUploadZone
            onFilesSelected={handleFileSelected}
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            acceptedExtensions={[".docx"]}
            passAllDroppedFiles={true}
            multiple={false}
            maxFiles={1}
            buttonText="Select Word (.docx) file"
            sublabel="or drop .docx file here (up to 100 MB)"
            dragSublabel="Drop your Word (.docx) file here"
          />
        </div>
      )}

      {/* Step 2: Workspace */}
      {state === "FILE_SELECTED" && file && (
        <div className="space-y-6">
          <WorkspaceHeader
            filename={file.name}
            fileSizeBytes={file.size}
            pageCount={inspection?.pageCount ?? null}
            isDetecting={isInspecting}
            detectingLabel="Rendering pages..."
            resetTitle="Choose a different Word file"
            onReset={handleReset}
            toolName="Word to PDF"
            toolIcon={
              <Image
                src="/icons/tool-word-to-pdf.png"
                alt="Word to PDF"
                width={28}
                height={28}
                className="w-6 h-6 object-contain"
              />
            }
          />

          {isInspecting && (
            <JobProgressBar
              progress={inspectProgress}
              statusText={inspectStatus || "Rendering Word document previews..."}
              subtext="Parsing OOXML styles, tables, and images locally"
            />
          )}

          {!isInspecting && inspection && (
            <>
              {/* Warnings banner if any (e.g. EMF/WMF graphics) */}
              {inspection.warnings.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    {inspection.warnings.map((w, idx) => (
                      <p key={idx} className="leading-relaxed">
                        {w}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* Document Summary & Options Bar */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-bold uppercase tracking-wider text-slate-700">
                    Detected Elements:
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                    {inspection.paragraphCount} paragraphs
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                    {inspection.tableCount} {inspection.tableCount === 1 ? "table" : "tables"}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                    {inspection.imageCount} {inspection.imageCount === 1 ? "image" : "images"}
                  </span>
                </div>

                <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:border-orange-300 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeSearchableText}
                    onChange={(e) => setIncludeSearchableText(e.target.checked)}
                    className="accent-orange-600 rounded"
                  />
                  <span>Searchable Text Layer</span>
                </label>
              </div>

              {/* Rendered Page Preview Grid */}
              <PdfPageGrid
                totalPages={inspection.pageCount}
                hideToolbar={true}
                infoBanner={
                  <div className="flex items-center gap-2 text-xs text-slate-500 px-1 font-medium">
                    <Info className="w-4 h-4 text-orange-600 flex-shrink-0" />
                    <span>
                      Review rendered page previews below. Desktop-only fonts fall back to local system fonts, so check spacing before converting.
                    </span>
                  </div>
                }
              >
                {inspection.previews.map((pv) => (
                  <div
                    key={pv.pageNumber}
                    onClick={() => setZoomPage(pv.pageNumber)}
                    className="group relative rounded-2xl border-2 border-slate-200 bg-white p-2.5 flex flex-col justify-between hover:border-orange-400 hover:shadow-md transition-all shadow-xs cursor-pointer select-none"
                  >
                    <div className="w-full flex items-center justify-between gap-1 mb-2 text-[11px] font-bold">
                      <span className="text-slate-700 truncate">P.{pv.pageNumber}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setZoomPage(pv.pageNumber);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-colors opacity-80 group-hover:opacity-100"
                        title="Zoom page preview"
                        aria-label={`Zoom preview for page ${pv.pageNumber}`}
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="relative w-full aspect-[1/1.4] bg-slate-50 rounded-xl overflow-hidden flex items-center justify-center border border-slate-200 p-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={pv.previewDataUrl}
                        alt={`Preview of page ${pv.pageNumber}`}
                        className="block max-h-full max-w-full object-contain rounded shadow-sm bg-white"
                      />
                    </div>

                    <div className="w-full mt-2 pt-2 border-t border-slate-100 text-[10px] text-slate-500 text-center font-medium">
                      Page {pv.pageNumber}
                    </div>
                  </div>
                ))}
              </PdfPageGrid>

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
                  onClick={handleConvert}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 shadow-md shadow-orange-600/20 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>Convert to PDF</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Step 3: Progress State */}
      {state === "PROCESSING" && (
        <JobProgressBar
          progress={progress}
          statusText={statusText}
          subtext="Rendering Word pages into PDF locally in your browser"
        />
      )}

      {/* Step 4: Success State */}
      {state === "SUCCESS" && processedOutput && (
        <div className="max-w-xl mx-auto p-8 bg-white rounded-3xl border border-slate-200 shadow-md text-center space-y-6">
          <div className="w-14 h-14 mx-auto rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Converted to PDF Successfully!
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Generated {processedOutput.pageCount ?? 1} PDF {(processedOutput.pageCount ?? 1) === 1 ? "page" : "pages"} locally in your browser. Files never left your device.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-left text-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-slate-900 truncate" title={processedOutput.filename}>
                {processedOutput.filename}
              </p>
              <span className="text-[11px] text-slate-400 flex-shrink-0">
                {formatBytes(processedOutput.fileSizeBytes)}
              </span>
            </div>

            {conversionStats && (
              <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-200/70 text-center">
                <div>
                  <div className="font-extrabold text-slate-900">{conversionStats.pageCount}</div>
                  <div className="text-[10px] text-slate-500">Pages</div>
                </div>
                <div>
                  <div className="font-extrabold text-slate-900">{conversionStats.tableCount}</div>
                  <div className="text-[10px] text-slate-500">Tables</div>
                </div>
                <div>
                  <div className="font-extrabold text-slate-900">{conversionStats.imageCount}</div>
                  <div className="text-[10px] text-slate-500">Images</div>
                </div>
                <div>
                  <div className="font-extrabold text-slate-900">
                    {conversionStats.hasSearchableTextLayer ? "Yes" : "Visual"}
                  </div>
                  <div className="text-[10px] text-slate-500">Text Layer</div>
                </div>
              </div>
            )}

            <p className="text-[11px] text-orange-600 flex items-center gap-1 font-semibold">
              <ShieldCheck className="w-3 h-3" /> Ready for instant download
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="w-full py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Converted PDF</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-orange-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Convert Another Word File</span>
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Error State */}
      {state === "ERROR" && (
        <div className="max-w-lg mx-auto p-8 bg-white rounded-3xl border border-rose-200 shadow-md text-center space-y-6">
          <div className="w-14 h-14 mx-auto rounded-full bg-rose-100 flex items-center justify-center text-rose-600">
            {isEncryptedError ? <Lock className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {isEncryptedError
                ? "Password-Protected Word File"
                : isUnsupportedError
                ? "Unsupported Document Format"
                : "Conversion Error"}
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

      {/* High-Resolution Page Preview Lightbox */}
      {zoomPage !== null && inspection && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="docx-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setZoomPage(null)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[92vh] flex flex-col bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white">
              <div className="flex items-center gap-2">
                <ZoomIn className="w-4 h-4 text-orange-600" />
                <h3 id="docx-preview-title" className="text-sm font-bold text-slate-900">
                  Page {zoomPage} of {inspection.pageCount}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 hidden sm:inline-flex items-center gap-1 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-orange-600" /> Rendered locally
                </span>
                <button
                  type="button"
                  onClick={() => setZoomPage(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  aria-label="Close preview modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-[300px] max-h-[72vh] overflow-auto p-6 flex items-center justify-center bg-slate-50">
              {zoomLoading ? (
                <div className="flex flex-col items-center gap-3 text-slate-400">
                  <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
                  <span className="text-xs font-semibold text-slate-600">
                    Rendering high-resolution page...
                  </span>
                </div>
              ) : zoomSrc ? (
                <div className="relative shadow-md border border-slate-200 rounded-lg overflow-hidden bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={zoomSrc}
                    alt={`Page ${zoomPage} high-res preview`}
                    style={{ maxHeight: "65vh", maxWidth: "100%", objectFit: "contain" }}
                    className="block"
                  />
                </div>
              ) : (
                <div className="text-center text-xs text-slate-400">
                  Preview unavailable for this page.
                </div>
              )}
            </div>

            <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-200 bg-white text-xs">
              <button
                type="button"
                disabled={zoomPage <= 1}
                onClick={() => setZoomPage(zoomPage - 1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-700 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Page</span>
              </button>

              <span className="text-slate-500 font-semibold">
                {zoomPage} / {inspection.pageCount}
              </span>

              <button
                type="button"
                disabled={zoomPage >= inspection.pageCount}
                onClick={() => setZoomPage(zoomPage + 1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-700 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <span>Next Page</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SEO & Limitations Documentation */}
      {state === "IDLE" && <ToolSeoSection data={WORD_TO_PDF_SEO_DATA} />}
    </div>
  );
}
