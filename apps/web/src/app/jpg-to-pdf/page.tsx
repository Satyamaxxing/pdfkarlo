// JPG to PDF route: bundle images into a clean PDF.
"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { ToolSwitcherNav } from "@/components/ToolSwitcherNav";
import { FileUploadZone } from "@/components/FileUploadZone";
import { JobProgressBar } from "@/components/JobProgressBar";
import { WorkspaceHeader } from "@/components/workspace/WorkspaceHeader";
import { ToolSeoSection } from "@/components/ToolSeoSection";
import {
  CheckCircle2,
  AlertCircle,
  Download,
  ShieldCheck,
  RotateCcw,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  ArrowLeftRight,
  ZoomIn,
  X,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  FileText,
  AlertTriangle,
} from "lucide-react";
import {
  JpgToPdfService,
  ValidatedJpgItem,
  revokeJpgPreviewUrls,
} from "@/lib/converters/jpgToPdfService";
import {
  JpgMarginMode,
  JpgPageSizeMode,
  MAX_JPG_TO_PDF_TOTAL_BYTES,
  MAX_TOTAL_PAGES,
  ProcessedOutput,
} from "@/lib/pdf/types";
import { JPG_TO_PDF_SEO_DATA } from "@/lib/seoData";
import { useWorkspaceUI } from "@/components/WorkspaceUIContext";

type JpgToPdfState = "IDLE" | "FILES_SELECTED" | "PROCESSING" | "SUCCESS" | "ERROR";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function JpgToPdfPage() {
  const [state, setState] = useState<JpgToPdfState>("IDLE");
  const [items, setItems] = useState<ValidatedJpgItem[]>([]);
  const [rejectedNotices, setRejectedNotices] = useState<string[]>([]);
  const [pageSize, setPageSize] = useState<JpgPageSizeMode>("fit");
  const [margin, setMargin] = useState<JpgMarginMode>("small");

  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>("Preparing images...");
  const [processedOutput, setProcessedOutput] = useState<ProcessedOutput | null>(null);

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isUnsupportedError, setIsUnsupportedError] = useState<boolean>(false);

  const addMoreRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<ValidatedJpgItem[]>([]);
  const { setIsWorkspaceActive } = useWorkspaceUI();

  useEffect(() => {
    setIsWorkspaceActive(state !== "IDLE");
    return () => setIsWorkspaceActive(false);
  }, [state, setIsWorkspaceActive]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      revokeJpgPreviewUrls(itemsRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (zoomIndex === null) return;
      if (e.key === "Escape") setZoomIndex(null);
      if (e.key === "ArrowLeft" && zoomIndex > 0) setZoomIndex(zoomIndex - 1);
      if (e.key === "ArrowRight" && zoomIndex < items.length - 1) setZoomIndex(zoomIndex + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomIndex, items.length]);

  const handleFilesAdded = async (files: File[]) => {
    if (!files || files.length === 0) return;

    const validNew: ValidatedJpgItem[] = [];
    const errors: string[] = [];
    let firstUnsupported = false;

    for (const f of files) {
      if (items.length + validNew.length >= MAX_TOTAL_PAGES) {
        errors.push(`Maximum limit of ${MAX_TOTAL_PAGES} images reached. "${f.name}" was skipped.`);
        continue;
      }
      try {
        const validated = await JpgToPdfService.validateAndInspect(f);
        validNew.push(validated);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : `Failed to load "${f.name}".`;
        if (err instanceof Error && err.name === "UnsupportedDocFormatError") {
          firstUnsupported = true;
        }
        errors.push(msg);
      }
    }

    if (items.length === 0 && validNew.length === 0) {
      setIsUnsupportedError(firstUnsupported);
      setErrorMessage(errors[0] || "No valid JPG/JPEG files were selected.");
      setState("ERROR");
      return;
    }

    if (validNew.length > 0) {
      setItems((prev) => [...prev, ...validNew]);
      setState("FILES_SELECTED");
    }

    setRejectedNotices((prev) => (validNew.length > 0 ? errors : [...prev, ...errors]));
  };

  const handleMove = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= items.length || fromIdx === toIdx) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handleReverse = () => {
    setItems((prev) => [...prev].reverse());
  };

  const handleRemoveItem = (idx: number) => {
    const removed = items[idx];
    if (removed) {
      URL.revokeObjectURL(removed.previewUrl);
    }
    const next = items.filter((_, i) => i !== idx);
    setItems(next);
    if (zoomIndex === idx) setZoomIndex(null);
    if (next.length === 0) {
      setRejectedNotices([]);
      setState("IDLE");
    }
  };

  const totalCombinedBytes = items.reduce((sum, it) => sum + it.sizeBytes, 0);
  const exceedsAggregateLimit = totalCombinedBytes > MAX_JPG_TO_PDF_TOTAL_BYTES;

  const handleConvert = async () => {
    if (items.length === 0 || exceedsAggregateLimit) return;

    setZoomIndex(null);
    setState("PROCESSING");
    setProgress(5);
    setStatusText("Reading JPG images cleanly...");

    try {
      const out = await JpgToPdfService.convert(
        items,
        { pageSize, margin },
        (pct, status) => {
          setProgress(pct);
          setStatusText(status);
        }
      );

      revokeJpgPreviewUrls(items);
      setItems([]);
      setProcessedOutput(out);
      setState("SUCCESS");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to create PDF from JPG images.";
      setIsUnsupportedError(err instanceof Error && err.name === "UnsupportedDocFormatError");
      setErrorMessage(msg);
      setState("ERROR");
    }
  };

  const handleDownload = () => {
    if (!processedOutput) return;
    const url = URL.createObjectURL(processedOutput.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = processedOutput.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleReset = () => {
    revokeJpgPreviewUrls(items);
    setItems([]);
    setRejectedNotices([]);
    setZoomIndex(null);
    setProcessedOutput(null);
    setErrorMessage("");
    setIsUnsupportedError(false);
    setProgress(0);
    setState("IDLE");
  };

  return (
    <div
      className={`pdfkarlo-container pt-2 sm:pt-3 ${
        state === "IDLE" ? "pb-16 sm:pb-24" : "pb-8 sm:pb-10"
      } flex flex-col`}
    >
      {state === "IDLE" && <ToolSwitcherNav currentTool="jpg-to-pdf" />}

      {/* Step 1: IDLE */}
      {state === "IDLE" && (
        <div className="max-w-2xl w-full mx-auto flex flex-col items-center justify-center text-center space-y-4 pt-1 sm:pt-3 pb-8 sm:pb-12">
          <div>
            <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-2 flex items-center justify-center">
              <Image
                src="/icons/tool-jpg-to-pdf.png"
                alt="JPG to PDF"
                width={64}
                height={64}
                priority
                className="w-full h-full object-contain drop-shadow-sm hover:scale-105 transition-transform"
              />
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
              JPG to PDF
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-500 font-medium">
              Convert one or more JPG/JPEG images into a clean PDF locally in your browser.
            </p>
          </div>

          <FileUploadZone
            onFilesSelected={handleFilesAdded}
            accept=".jpg,.jpeg,image/jpeg"
            acceptedExtensions={[".jpg", ".jpeg"]}
            passAllDroppedFiles={true}
            multiple={true}
            maxFiles={MAX_TOTAL_PAGES}
            buttonText="Select JPG images"
            sublabel="or drop .jpg / .jpeg images here (up to 100 MB each • 200 MB combined)"
            dragSublabel="Drop your JPG/JPEG images here"
          />

          <p className="text-[11px] text-slate-400 font-medium">
            Strictly supports <strong className="text-slate-600">.jpg / .jpeg</strong> images (up to 500 images per PDF). Unsupported formats like PNG are rejected with clear guidance.
          </p>
        </div>
      )}

      {/* Step 2: Workspace */}
      {state === "FILES_SELECTED" && items.length > 0 && (
        <div className="space-y-6">
          <input
            ref={addMoreRef}
            type="file"
            accept=".jpg,.jpeg,image/jpeg"
            multiple
            onChange={(e) => {
              if (e.target.files) handleFilesAdded(Array.from(e.target.files));
              e.target.value = "";
            }}
            className="hidden"
          />

          <WorkspaceHeader
            filename={`${items.length} ${items.length === 1 ? "Image" : "Images"} Selected`}
            fileSizeBytes={totalCombinedBytes}
            pageCount={items.length}
            resetTitle="Start over with new images"
            onReset={handleReset}
            toolName="JPG to PDF"
            toolIcon={
              <Image
                src="/icons/tool-jpg-to-pdf.png"
                alt="JPG to PDF"
                width={28}
                height={28}
                className="w-6 h-6 object-contain"
              />
            }
          />

          {/* Partial Rejection Warning */}
          {rejectedNotices.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">Some files were skipped:</p>
                  {rejectedNotices.map((msg, i) => (
                    <p key={i} className="text-amber-800">
                      {msg}
                    </p>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRejectedNotices([])}
                className="p-1 text-amber-700 hover:text-amber-950 cursor-pointer"
                aria-label="Dismiss skipped file notice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Aggregate Limit Guard */}
          {exceedsAggregateLimit && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>
                Combined image size ({formatBytes(totalCombinedBytes)}) exceeds the safe{" "}
                {Math.round(MAX_JPG_TO_PDF_TOTAL_BYTES / (1024 * 1024))} MB browser aggregate limit. Remove some images before converting.
              </span>
            </div>
          )}

          {/* Page Size, Margin & Toolbar Bar */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs">
                <label htmlFor="jpg-page-size" className="font-bold text-slate-700">
                  Page Size:
                </label>
                <select
                  id="jpg-page-size"
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as JpgPageSizeMode)}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-none cursor-pointer"
                >
                  <option value="fit">Fit to Image (Original Aspect)</option>
                  <option value="a4-auto">A4 (Auto Portrait / Landscape)</option>
                  <option value="a4-portrait">A4 Portrait</option>
                  <option value="letter-auto">US Letter (Auto Orient)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <label htmlFor="jpg-margin" className="font-bold text-slate-700">
                  Margin:
                </label>
                <select
                  id="jpg-margin"
                  value={margin}
                  onChange={(e) => setMargin(e.target.value as JpgMarginMode)}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-none cursor-pointer"
                >
                  <option value="none">No Margin (0 pt)</option>
                  <option value="small">Small Margin (20 pt)</option>
                  <option value="normal">Normal Margin (42 pt)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleReverse}
                disabled={items.length < 2}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Reverse Order</span>
              </button>
              <button
                type="button"
                onClick={() => addMoreRef.current?.click()}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add More JPGs</span>
              </button>
            </div>
          </div>

          {/* Draggable Image Sequence Grid */}
          <div className="p-4 sm:p-6 rounded-3xl bg-slate-50/70 border border-slate-200 shadow-inner">
            <div className="flex items-center justify-between pb-3 text-xs text-slate-500 border-b border-slate-200/80 mb-4">
              <span>
                Drag cards or use arrow buttons to reorder pages ({items.length} of max {MAX_TOTAL_PAGES})
              </span>
              <span className="font-semibold text-slate-700">
                {formatBytes(totalCombinedBytes)} / 200 MB limit
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 max-h-[60vh] overflow-y-auto p-1 pr-2">
              {items.map((item, idx) => {
                const isDragging = dragIdx === idx;
                const isOver = dragOverIdx === idx && dragIdx !== idx;
                return (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverIdx(idx);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragIdx !== null) handleMove(dragIdx, idx);
                      setDragIdx(null);
                      setDragOverIdx(null);
                    }}
                    onDragEnd={() => {
                      setDragIdx(null);
                      setDragOverIdx(null);
                    }}
                    className={`group relative rounded-2xl border-2 p-2.5 flex flex-col justify-between bg-white transition-all select-none ${
                      isDragging
                        ? "opacity-40 scale-95 border-dashed border-orange-500"
                        : isOver
                        ? "border-orange-500 ring-4 ring-orange-500/20 scale-[1.02]"
                        : "border-slate-200 hover:border-orange-300 shadow-2xs"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-bold">
                        <GripVertical className="w-2.5 h-2.5 text-slate-400" />#{idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setZoomIndex(idx)}
                          className="p-1 rounded-lg text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-colors cursor-pointer"
                          title="Preview image"
                          aria-label={`Preview ${item.name}`}
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Remove image"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="aspect-[3/4] w-full rounded-xl bg-slate-50 border border-slate-100 overflow-hidden flex items-center justify-center">
                      <img
                        src={item.previewUrl}
                        alt={item.name}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>

                    <div className="mt-2 space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-800 truncate" title={item.name}>
                        {item.name}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {item.width}×{item.height} &bull; {formatBytes(item.sizeBytes)}
                      </p>

                      <div className="grid grid-cols-2 gap-1 pt-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMove(idx, idx - 1)}
                          className="py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-25 flex items-center justify-center transition-colors cursor-pointer"
                          title="Move earlier"
                          aria-label={`Move ${item.name} earlier`}
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === items.length - 1}
                          onClick={() => handleMove(idx, idx + 1)}
                          className="py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-25 flex items-center justify-center transition-colors cursor-pointer"
                          title="Move later"
                          aria-label={`Move ${item.name} later`}
                        >
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Clear All
            </button>
            <button
              type="button"
              disabled={items.length === 0 || exceedsAggregateLimit}
              onClick={handleConvert}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-orange-600/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>
                Convert {items.length} {items.length === 1 ? "Image" : "Images"} to PDF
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
          subtext="Embedding JPG images into PDF locally via Web Worker"
        />
      )}

      {/* Step 4: Success */}
      {state === "SUCCESS" && processedOutput && (
        <div className="max-w-xl mx-auto p-8 bg-white rounded-3xl border border-slate-200 shadow-md text-center space-y-6">
          <div className="w-14 h-14 mx-auto rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              JPGs Converted to PDF Successfully!
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Your multi-page PDF was compiled locally in browser memory with zero server uploads.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-left text-xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-slate-900 truncate" title={processedOutput.filename}>
                {processedOutput.filename}
              </p>
              <span className="text-[11px] text-slate-400 flex-shrink-0">
                {formatBytes(processedOutput.fileSizeBytes)}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {processedOutput.pageCount} {processedOutput.pageCount === 1 ? "Page" : "Pages"} included
            </p>
            <p className="text-[11px] text-orange-600 flex items-center gap-1 font-semibold pt-1">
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
              <span>Download PDF Document</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-600 hover:bg-orange-50 hover:text-orange-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Convert More JPG Images</span>
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Error */}
      {state === "ERROR" && (
        <div className="max-w-lg mx-auto p-8 bg-white rounded-3xl border border-rose-200 shadow-md text-center space-y-6">
          <div className="w-14 h-14 mx-auto rounded-full bg-rose-100 flex items-center justify-center text-rose-600">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {isUnsupportedError ? "Unsupported Image Format" : "Conversion Error"}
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
            Try Again with Valid JPG Files
          </button>
        </div>
      )}

      {/* Image Zoom Preview Modal */}
      {zoomIndex !== null && items[zoomIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          onClick={() => setZoomIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[92vh] flex flex-col bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div className="text-sm font-bold text-slate-900 truncate">
                #{zoomIndex + 1} &mdash; {items[zoomIndex].name} ({items[zoomIndex].width}×
                {items[zoomIndex].height})
              </div>
              <button
                type="button"
                onClick={() => setZoomIndex(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                aria-label="Close preview modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-center justify-center">
              <img
                src={items[zoomIndex].previewUrl}
                alt={items[zoomIndex].name}
                className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-sm"
              />
            </div>
            <div className="flex items-center justify-between px-6 py-3 border-t border-slate-200 bg-white">
              <button
                type="button"
                disabled={zoomIndex <= 0}
                onClick={() => setZoomIndex((z) => (z !== null && z > 0 ? z - 1 : z))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <span className="text-xs text-slate-500 font-medium">
                Image {zoomIndex + 1} of {items.length}
              </span>
              <button
                type="button"
                disabled={zoomIndex >= items.length - 1}
                onClick={() =>
                  setZoomIndex((z) => (z !== null && z < items.length - 1 ? z + 1 : z))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {state === "IDLE" && <ToolSeoSection data={JPG_TO_PDF_SEO_DATA} />}
    </div>
  );
}
