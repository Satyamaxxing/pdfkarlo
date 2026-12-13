// PDF to Word route: local .docx extraction in browser.
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { ToolSwitcherNav } from "@/components/ToolSwitcherNav";
import { FileUploadZone } from "@/components/FileUploadZone";
import { JobProgressBar } from "@/components/JobProgressBar";
import { WorkspaceHeader } from "@/components/workspace/WorkspaceHeader";
import { PdfPageGrid } from "@/components/workspace/PdfPageGrid";
import { PdfThumbnailCard } from "@/components/workspace/PdfThumbnailCard";
import { PagePreviewModal } from "@/components/workspace/PagePreviewModal";
import { ToolSeoSection } from "@/components/ToolSeoSection";
import { PDF_TO_WORD_SEO_DATA } from "@/lib/seoData";
import { useWorkspaceUI } from "@/components/WorkspaceUIContext";
import { ClientPdfService } from "@/lib/pdf/clientPdfService";
import { PdfThumbnailService } from "@/lib/pdf/thumbnailService";
import { PdfToWordService } from "@/lib/converters/pdfToWordService";
import {
  FileSizeLimitError,
  MAX_FILE_SIZE_BYTES,
  PdfToWordInspection,
  PdfToWordStats,
  ProcessedOutput,
} from "@/lib/converters/types";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Info,
  Lock,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

type ConversionState = "IDLE" | "FILE_SELECTED" | "PROCESSING" | "SUCCESS" | "ERROR";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function PdfToWordPage() {
  const [state, setState] = useState<ConversionState>("IDLE");
  const [file, setFile] = useState<File | null>(null);
  const [fileBuffer, setFileBuffer] = useState<ArrayBuffer | null>(null);
  const [inspection, setInspection] = useState<PdfToWordInspection | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);

  // Conversion options
  const [detectTables, setDetectTables] = useState(true);
  const [includeImages, setIncludeImages] = useState(true);
  const [preservePageBreaks, setPreservePageBreaks] = useState(true);

  // Preview zoom modal
  const [zoomPage, setZoomPage] = useState<number | null>(null);

  // Progress / output / error state
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [processedOutput, setProcessedOutput] = useState<ProcessedOutput | null>(null);
  const [conversionStats, setConversionStats] = useState<PdfToWordStats | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [errorCode, setErrorCode] = useState("");

  const { setIsWorkspaceActive } = useWorkspaceUI();

  useEffect(() => {
    setIsWorkspaceActive(state !== "IDLE");
    return () => setIsWorkspaceActive(false);
  }, [state, setIsWorkspaceActive]);

  const docKey = file ? `${file.name}_${file.size}_${file.lastModified}` : "";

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

    try {
      if (target.size > MAX_FILE_SIZE_BYTES) {
        throw new FileSizeLimitError(target.name, target.size, MAX_FILE_SIZE_BYTES);
      }
      const buffer = await target.arrayBuffer();
      setFileBuffer(buffer);

      const info = await PdfToWordService.inspect(target, buffer);
      setInspection(info);
      setIsInspecting(false);
    } catch (err: unknown) {
      setIsInspecting(false);
      setState("ERROR");
      setErrorCode((err as { code?: string })?.code || "");
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to inspect the selected PDF file."
      );
    }
  };

  const handleReset = () => {
    if (docKey) void PdfThumbnailService.disposeDocument(docKey);
    setState("IDLE");
    setFile(null);
    setFileBuffer(null);
    setInspection(null);
    setIsInspecting(false);
    setZoomPage(null);
    setProgress(0);
    setStatusText("");
    setProcessedOutput(null);
    setConversionStats(null);
    setErrorMessage("");
    setErrorCode("");
  };

  const handleConvert = async () => {
    if (!file || isInspecting) return;

    if (docKey) void PdfThumbnailService.disposeDocument(docKey);
    setFileBuffer(null);
    setState("PROCESSING");
    setProgress(8);
    setStatusText("Preparing PDF to Word conversion locally...");
    setErrorMessage("");
    setErrorCode("");

    try {
      const outputFilename = file.name.replace(/\.pdf$/i, "") + ".docx";
      const result = await PdfToWordService.convert(
        file,
        {
          detectTables,
          includeImages,
          preservePageBreaks,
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
        err instanceof Error ? err.message : "Failed to convert PDF to Word (.docx)."
      );
      setState("ERROR");
    }
  };

  const handleDownload = () => {
    if (processedOutput) {
      ClientPdfService.triggerDownload(processedOutput);
    }
  };

  const totalPagesDisplay = inspection?.pageCount || 1;
  const isEncryptedError =
    errorCode === "ENCRYPTED_PDF" ||
    errorMessage.toLowerCase().includes("password") ||
    errorMessage.toLowerCase().includes("encrypt");
  const isUnsupportedError = errorCode === "UNSUPPORTED_DOC_FORMAT";

  return (
    <div
      className={`pdfkarlo-container pt-2 sm:pt-3 ${
        state === "IDLE" ? "pb-16 sm:pb-24" : "pb-8 sm:pb-10"
      } flex flex-col`}
    >
      {/* Studio Navigation & Tool Switcher */}
      {state === "IDLE" && <ToolSwitcherNav currentTool="pdf-to-word" />}

      {/* Step 1: Upload Zone */}
      {state === "IDLE" && (
        <div className="max-w-2xl w-full mx-auto flex flex-col items-center justify-center text-center space-y-4 pt-1 sm:pt-3 pb-8 sm:pb-12">
          <div>
            <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-2 flex items-center justify-center">
              <Image
                src="/icons/tool-pdf-to-word.png"
                alt="PDF to Word"
                width={64}
                height={64}
                priority
                className="w-full h-full object-contain drop-shadow-sm hover:scale-105 transition-transform"
              />
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
              PDF to Word
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-500 font-medium">
              Convert PDF documents into editable .docx files locally in your browser.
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

      {/* Step 2: Post-Upload Workspace */}
      {state === "FILE_SELECTED" && file && (
        <div className="space-y-6">
          <WorkspaceHeader
            filename={file.name}
            fileSizeBytes={file.size}
            pageCount={inspection?.pageCount ?? null}
            isDetecting={isInspecting}
            onReset={handleReset}
            toolName="PDF to Word"
            toolIcon={
              <Image
                src="/icons/tool-pdf-to-word.png"
                alt="PDF to Word"
                width={28}
                height={28}
                className="w-6 h-6 object-contain"
              />
            }
          />

          {/* Scanned PDF Graceful Notice */}
          {inspection?.isLikelyScanned && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">Scanned / Image-Only PDF Detected</p>
                <p className="text-amber-800 leading-relaxed">
                  Little or no selectable text was found in this document. Because PDFKarlo converts 100% locally without cloud OCR, pages will be preserved as embedded images inside the generated .docx file rather than editable text.
                </p>
              </div>
            </div>
          )}

          {/* Conversion Configuration Bar */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Conversion Options
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Best-effort local layout reconstruction — complex layouts may simplify in Word.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:border-orange-300 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={detectTables}
                  onChange={(e) => setDetectTables(e.target.checked)}
                  className="accent-orange-600 rounded"
                />
                <span>Detect Tables</span>
              </label>

              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:border-orange-300 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeImages}
                  onChange={(e) => setIncludeImages(e.target.checked)}
                  className="accent-orange-600 rounded"
                />
                <span>Include Images</span>
              </label>

              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:border-orange-300 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={preservePageBreaks}
                  onChange={(e) => setPreservePageBreaks(e.target.checked)}
                  className="accent-orange-600 rounded"
                />
                <span>Page Breaks</span>
              </label>
            </div>
          </div>

          {/* Page Preview Grid */}
          <PdfPageGrid
            totalPages={totalPagesDisplay}
            hideToolbar={true}
            infoBanner={
              <div className="flex items-center gap-2 text-xs text-slate-500 px-1 font-medium">
                <Info className="w-4 h-4 text-orange-600 flex-shrink-0" />
                <span>
                  Preview your PDF pages below or click the zoom icon to inspect details before converting to .docx.
                </span>
              </div>
            }
          >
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
              disabled={isInspecting}
              onClick={handleConvert}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-orange-600/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Convert to Word (.docx)</span>
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Progress State */}
      {state === "PROCESSING" && (
        <JobProgressBar
          progress={progress}
          statusText={statusText}
          subtext="Extracting layout, tables, and images locally in your browser"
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
              Converted to Word Successfully!
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Your editable .docx file was generated locally in browser memory with zero server uploads.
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
                  <div className="font-extrabold text-slate-900">{conversionStats.paragraphCount}</div>
                  <div className="text-[10px] text-slate-500">Paragraphs</div>
                </div>
                <div>
                  <div className="font-extrabold text-slate-900">{conversionStats.tableCount}</div>
                  <div className="text-[10px] text-slate-500">Tables</div>
                </div>
                <div>
                  <div className="font-extrabold text-slate-900">{conversionStats.imageCount}</div>
                  <div className="text-[10px] text-slate-500">Images</div>
                </div>
              </div>
            )}

            <p className="text-[11px] text-orange-600 flex items-center gap-1 font-semibold">
              <ShieldCheck className="w-3 h-3" /> Ready for instant download
            </p>
          </div>

          {conversionStats && conversionStats.warnings.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs text-left flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                {conversionStats.warnings.map((w, i) => (
                  <p key={i} className="leading-relaxed">
                    {w}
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
              <span>Download Word Document (.docx)</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-orange-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Convert Another PDF</span>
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
                ? "Password-Protected PDF"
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

      {/* High-Resolution Full-Page Preview Modal */}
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

      {/* SEO & Limitations Documentation */}
      {state === "IDLE" && <ToolSeoSection data={PDF_TO_WORD_SEO_DATA} />}
    </div>
  );
}
