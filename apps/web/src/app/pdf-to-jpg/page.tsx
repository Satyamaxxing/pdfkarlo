// PDF to JPG route: render pages to crisp images locally.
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
  Image as ImageIcon,
  Archive,
  Check,
  Layers,
} from "lucide-react";
import {
  PDF_TO_JPG_PRESETS,
  PdfToJpgPageItem,
  PdfToJpgQualityPreset,
  PdfToJpgResult,
  PdfToJpgService,
  revokePdfToJpgUrls,
} from "@/lib/converters/pdfToJpgService";
import { FileSizeLimitError, MAX_FILE_SIZE_BYTES } from "@/lib/pdf/types";
import { PdfThumbnailService } from "@/lib/pdf/thumbnailService";
import { PDF_TO_JPG_SEO_DATA } from "@/lib/seoData";
import { useWorkspaceUI } from "@/components/WorkspaceUIContext";

type PdfToJpgState = "IDLE" | "FILE_SELECTED" | "PROCESSING" | "SUCCESS" | "ERROR";
type PageSelectionMode = "all" | "selected";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function PdfToJpgPage() {
  const [state, setState] = useState<PdfToJpgState>("IDLE");
  const [file, setFile] = useState<File | null>(null);
  const [fileBuffer, setFileBuffer] = useState<ArrayBuffer | null>(null);
  const [docKey, setDocKey] = useState<string>("");
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [isDetectingPages, setIsDetectingPages] = useState<boolean>(false);

  const [selectionMode, setSelectionMode] = useState<PageSelectionMode>("all");
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [preset, setPreset] = useState<PdfToJpgQualityPreset>("high");
  const [zoomPage, setZoomPage] = useState<number | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>("Initializing renderer...");
  const [result, setResult] = useState<PdfToJpgResult | null>(null);

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isEncryptedError, setIsEncryptedError] = useState<boolean>(false);
  const [isUnsupportedError, setIsUnsupportedError] = useState<boolean>(false);

  const { setIsWorkspaceActive } = useWorkspaceUI();
  const resultRef = useRef<PdfToJpgResult | null>(null);
  const docKeyRef = useRef<string>("");

  useEffect(() => {
    setIsWorkspaceActive(state !== "IDLE");
    return () => setIsWorkspaceActive(false);
  }, [state, setIsWorkspaceActive]);

  useEffect(() => {
    resultRef.current = result;
  }, [result]);

  useEffect(() => {
    docKeyRef.current = docKey;
  }, [docKey]);

  useEffect(() => {
    return () => {
      if (resultRef.current) {
        revokePdfToJpgUrls(resultRef.current.items);
      }
      if (docKeyRef.current) {
        PdfThumbnailService.disposeDocument(docKeyRef.current);
      }
    };
  }, []);

  const handleFileSelected = async (files: File[]) => {
    if (files.length === 0) return;
    const target = files[0];
    const lower = target.name.toLowerCase();

    if (!lower.endsWith(".pdf")) {
      setFile(target);
      setIsEncryptedError(false);
      setIsUnsupportedError(true);
      setErrorMessage(
        `"${target.name}" is not a PDF file. Please select a valid .pdf document.`
      );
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

    if (result) {
      revokePdfToJpgUrls(result.items);
      setResult(null);
    }
    if (docKey) {
      await PdfThumbnailService.disposeDocument(docKey);
    }

    setFile(target);
    setDocKey(`p2j_${target.name}_${target.size}_${Date.now()}`);
    setPageCount(null);
    setSelectionMode("all");
    setSelectedPages(new Set());
    setIsDetectingPages(true);
    setErrorMessage("");
    setIsEncryptedError(false);
    setIsUnsupportedError(false);
    setState("FILE_SELECTED");

    try {
      const buf = await target.arrayBuffer();
      const info = await PdfToJpgService.inspect(target, buf);
      setFileBuffer(buf);
      setPageCount(info.pageCount);
      setSelectedPages(new Set([1]));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not read PDF document.";
      const name = err instanceof Error ? err.name : "";
      const lowerMsg = msg.toLowerCase();
      setIsEncryptedError(name === "EncryptedPdfError" || lowerMsg.includes("password") || lowerMsg.includes("encrypt"));
      setIsUnsupportedError(false);
      setErrorMessage(msg);
      setState("ERROR");
    } finally {
      setIsDetectingPages(false);
    }
  };

  const togglePageSelection = (pageNum: number) => {
    setSelectedPages((prev) => {
      const next = new Set(prev);
      if (next.has(pageNum)) {
        next.delete(pageNum);
      } else {
        next.add(pageNum);
      }
      return next;
    });
  };

  const selectAllPages = () => {
    if (!pageCount) return;
    setSelectedPages(new Set(Array.from({ length: pageCount }, (_, i) => i + 1)));
  };

  const clearSelection = () => {
    setSelectedPages(new Set());
  };

  const handleConvert = async () => {
    if (!file || isDetectingPages) return;
    if (selectionMode === "selected" && selectedPages.size === 0) return;

    const activeDocKey = docKey;
    setFileBuffer(null);
    setZoomPage(null);
    setState("PROCESSING");
    setProgress(5);
    setStatusText("Preparing PDF pages for JPG conversion...");

    try {
      const targetPages =
        selectionMode === "selected"
          ? Array.from(selectedPages).sort((a, b) => a - b)
          : undefined;

      const output = await PdfToJpgService.convert(
        file,
        {
          preset,
          selectedPages: targetPages,
          docId: activeDocKey,
        },
        (pct, status) => {
          setProgress(pct);
          setStatusText(status);
        }
      );

      setResult(output);
      setState("SUCCESS");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to convert PDF to JPG.";
      const lowerMsg = msg.toLowerCase();
      setIsEncryptedError(lowerMsg.includes("password") || lowerMsg.includes("encrypt"));
      setIsUnsupportedError(false);
      setErrorMessage(msg);
      setState("ERROR");
    } finally {
      if (activeDocKey) {
        PdfThumbnailService.disposeDocument(activeDocKey);
      }
    }
  };

  const triggerDownloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleDownloadAllZip = () => {
    if (!result) return;
    if (result.items.length === 1) {
      triggerDownloadBlob(result.items[0].blob, result.items[0].filename);
      return;
    }
    if (result.zipBlob) {
      triggerDownloadBlob(result.zipBlob, result.zipFilename);
    }
  };

  const handleDownloadSingle = (item: PdfToJpgPageItem) => {
    triggerDownloadBlob(item.blob, item.filename);
  };

  const handleReset = () => {
    if (result) {
      revokePdfToJpgUrls(result.items);
    }
    if (docKey) {
      PdfThumbnailService.disposeDocument(docKey);
    }
    setFile(null);
    setFileBuffer(null);
    setDocKey("");
    setPageCount(null);
    setSelectedPages(new Set());
    setZoomPage(null);
    setResult(null);
    setErrorMessage("");
    setIsEncryptedError(false);
    setIsUnsupportedError(false);
    setProgress(0);
    setState("IDLE");
  };

  const totalPagesDisplay = pageCount || 0;
  const targetCount = selectionMode === "all" ? totalPagesDisplay : selectedPages.size;

  return (
    <div
      className={`pdfkarlo-container pt-2 sm:pt-3 ${
        state === "IDLE" ? "pb-16 sm:pb-24" : "pb-8 sm:pb-10"
      } flex flex-col`}
    >
      {state === "IDLE" && <ToolSwitcherNav currentTool="pdf-to-jpg" />}

      {/* Step 1: IDLE */}
      {state === "IDLE" && (
        <div className="max-w-2xl w-full mx-auto flex flex-col items-center justify-center text-center space-y-4 pt-1 sm:pt-3 pb-8 sm:pb-12">
          <div>
            <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-2 flex items-center justify-center">
              <Image
                src="/icons/tool-pdf-to-jpg.png"
                alt="PDF to JPG"
                width={64}
                height={64}
                priority
                className="w-full h-full object-contain drop-shadow-sm hover:scale-105 transition-transform"
              />
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
              PDF to JPG
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-500 font-medium">
              Convert PDF pages into high-resolution JPG images locally in your browser.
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
            pageCount={pageCount}
            isDetecting={isDetectingPages}
            onReset={handleReset}
            toolName="PDF to JPG"
            toolIcon={
              <Image
                src="/icons/tool-pdf-to-jpg.png"
                alt="PDF to JPG"
                width={28}
                height={28}
                className="w-6 h-6 object-contain"
              />
            }
          />

          {/* Selection Mode & Quality Presets */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectionMode("all")}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectionMode === "all"
                    ? "bg-orange-50/70 border-orange-500 shadow-sm ring-1 ring-orange-500"
                    : "bg-white border-slate-200 hover:border-orange-300"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Layers className="w-4 h-4 text-orange-600" />
                  {selectionMode === "all" && <Check className="w-4 h-4 text-orange-600 stroke-[3]" />}
                </div>
                <div className="text-xs font-bold text-slate-900">All Pages</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Convert every page ({totalPagesDisplay || "..."})
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectionMode("selected")}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectionMode === "selected"
                    ? "bg-orange-50/70 border-orange-500 shadow-sm ring-1 ring-orange-500"
                    : "bg-white border-slate-200 hover:border-orange-300"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <ImageIcon className="w-4 h-4 text-orange-600" />
                  {selectionMode === "selected" && <Check className="w-4 h-4 text-orange-600 stroke-[3]" />}
                </div>
                <div className="text-xs font-bold text-slate-900">Select Pages</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Pick specific sheets ({selectedPages.size})
                </div>
              </button>
            </div>

            {/* Quality Preset Selector */}
            <div className="lg:col-span-7 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                  JPG Output Quality &amp; Resolution
                </span>
                <span className="text-[11px] text-slate-400">
                  {PDF_TO_JPG_PRESETS[preset].description}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(PDF_TO_JPG_PRESETS) as PdfToJpgQualityPreset[]).map((key) => {
                  const cfg = PDF_TO_JPG_PRESETS[key];
                  const active = preset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPreset(key)}
                      className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? "bg-orange-50 border-orange-500 text-orange-950 ring-1 ring-orange-500"
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:border-orange-300"
                      }`}
                    >
                      <div className="text-xs font-bold flex items-center justify-between">
                        <span>{cfg.label}</span>
                        {active && <Check className="w-3.5 h-3.5 text-orange-600 stroke-[3]" />}
                      </div>
                      <div className="text-[10px] text-slate-500">{cfg.dpiLabel}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Page Grid */}
          <PdfPageGrid
            totalPages={totalPagesDisplay}
            selectedCount={selectionMode === "selected" ? selectedPages.size : totalPagesDisplay}
            hideToolbar={selectionMode === "all"}
            toolbarLeft={
              selectionMode === "selected" ? (
                <>
                  <button
                    type="button"
                    onClick={selectAllPages}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    Clear Selection
                  </button>
                </>
              ) : null
            }
            infoBanner={
              <div className="flex items-center gap-2 text-xs text-slate-500 px-1 font-medium">
                <Info className="w-4 h-4 text-orange-600 flex-shrink-0" />
                <span>
                  {selectionMode === "all"
                    ? "All pages will be rendered as crisp JPG images preserving orientation and aspect ratio."
                    : "Click page cards below to select or deselect pages for JPG export."}
                </span>
              </div>
            }
          >
            {Array.from({ length: totalPagesDisplay }, (_, i) => i + 1).map((pageNum) => {
              const isSelected = selectionMode === "selected" && selectedPages.has(pageNum);
              return (
                <PdfThumbnailCard
                  key={pageNum}
                  docId={docKey}
                  buffer={fileBuffer}
                  pageNumber={pageNum}
                  isSelected={isSelected}
                  onClick={
                    selectionMode === "selected" ? () => togglePageSelection(pageNum) : undefined
                  }
                  onOpenZoom={(p) => setZoomPage(p)}
                  badgeSlot={
                    isSelected ? (
                      <span className="px-1.5 py-0.5 rounded bg-orange-600 text-white text-[9px] font-bold">
                        JPG
                      </span>
                    ) : undefined
                  }
                  actionsSlot={
                    selectionMode === "selected" ? (
                      <button
                        type="button"
                        onClick={() => togglePageSelection(pageNum)}
                        className={`w-full py-1 px-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-orange-600 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-orange-50 hover:text-orange-700"
                        }`}
                      >
                        {isSelected ? "Selected" : "Include"}
                      </button>
                    ) : (
                      <div className="text-[10px] text-slate-500 text-center font-medium">
                        Page {pageNum}
                      </div>
                    )
                  }
                />
              );
            })}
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
              disabled={isDetectingPages || targetCount === 0}
              onClick={handleConvert}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-orange-600/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
              <span>
                Convert {targetCount} {targetCount === 1 ? "Page" : "Pages"} to JPG
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Progress */}
      {state === "PROCESSING" && (
        <JobProgressBar
          progress={progress}
          statusText={statusText}
          subtext="Rendering crisp local JPG images using PDF.js with zero server uploads"
        />
      )}

      {/* Step 4: Success */}
      {state === "SUCCESS" && result && (
        <div className="max-w-4xl w-full mx-auto p-6 sm:p-8 bg-white rounded-3xl border border-slate-200 shadow-md space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {result.items.length === 1
                ? "PDF Page Converted to JPG!"
                : `${result.items.length} Pages Converted to JPG!`}
            </h2>
            <p className="text-xs text-slate-500">
              Total size: {formatBytes(result.totalSizeBytes)} &bull; Quality:{" "}
              {PDF_TO_JPG_PRESETS[result.preset].label} ({PDF_TO_JPG_PRESETS[result.preset].dpiLabel})
            </p>
          </div>

          {/* Primary Download CTA */}
          <div className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto">
            <button
              type="button"
              onClick={handleDownloadAllZip}
              className="flex-1 py-3.5 px-5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {result.items.length > 1 ? <Archive className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              <span>
                {result.items.length > 1
                  ? `Download All (${result.items.length} JPGs) as ZIP`
                  : "Download JPG Image"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="py-3 px-4 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-orange-50 hover:text-orange-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Convert Another PDF</span>
            </button>
          </div>

          {/* Individual Page JPG Downloads Grid */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 uppercase tracking-wider">
                Individual JPG Files ({result.items.length})
              </span>
              <span className="text-[11px] text-orange-600 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Generated locally
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 max-h-[52vh] overflow-y-auto pr-1">
              {result.items.map((item) => (
                <div
                  key={item.pageNumber}
                  className="p-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-2"
                >
                  <div className="aspect-[3/4] w-full rounded-xl bg-white border border-slate-200/80 overflow-hidden flex items-center justify-center">
                    <img
                      src={item.previewUrl}
                      alt={`Page ${item.pageNumber} JPG preview`}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                  <div className="text-[11px] px-0.5">
                    <div className="font-bold text-slate-800 truncate" title={item.filename}>
                      Page {item.pageNumber}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {item.width}×{item.height} &bull; {formatBytes(item.fileSizeBytes)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadSingle(item)}
                    className="w-full py-1.5 px-2 rounded-xl text-[11px] font-bold bg-white border border-slate-200 text-slate-700 hover:border-orange-500 hover:text-orange-600 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download JPG</span>
                  </button>
                </div>
              ))}
            </div>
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

      {state === "IDLE" && <ToolSeoSection data={PDF_TO_JPG_SEO_DATA} />}
    </div>
  );
}
