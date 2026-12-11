// Client-side PDF-to-JPG rasterization service using pdfjs-dist.
/**
 * Browser-Local PDF to JPG Conversion Engine
 * Powered by Mozilla pdfjs-dist (via PdfThumbnailService worker) + pdf-lib validation + JSZip.
 * Converts all or selected PDF pages to crisp JPEG images with zero server uploads.
 */

import JSZip from "jszip";
import { loadPdfSafely } from "@/lib/pdf/engine";
import { PdfThumbnailService } from "@/lib/pdf/thumbnailService";
import {
  FileSizeLimitError,
  InvalidOperationError,
  MAX_FILE_SIZE_BYTES,
  ProgressCallback,
} from "@/lib/pdf/types";

export type PdfToJpgQualityPreset = "standard" | "high" | "maximum";

export interface PdfToJpgPresetConfig {
  id: PdfToJpgQualityPreset;
  label: string;
  dpiLabel: string;
  scale: number;
  quality: number;
  description: string;
}

export const PDF_TO_JPG_PRESETS: Record<PdfToJpgQualityPreset, PdfToJpgPresetConfig> = {
  standard: {
    id: "standard",
    label: "Standard",
    dpiLabel: "108 DPI",
    scale: 1.5,
    quality: 0.85,
    description: "Smaller image files for web & email",
  },
  high: {
    id: "high",
    label: "High Quality",
    dpiLabel: "144 DPI",
    scale: 2.0,
    quality: 0.92,
    description: "Recommended balance of crisp text & size",
  },
  maximum: {
    id: "maximum",
    label: "Ultra Crisp",
    dpiLabel: "216 DPI",
    scale: 3.0,
    quality: 0.95,
    description: "Maximum print-grade sharpness",
  },
};

// Cap rendered canvas pixels per page (~16 MP) to protect browser tabs on giant blueprint PDFs
const MAX_CANVAS_PIXELS = 16_000_000;

export interface PdfToJpgPageItem {
  pageNumber: number;
  filename: string;
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  fileSizeBytes: number;
}

export interface PdfToJpgResult {
  id: string;
  items: PdfToJpgPageItem[];
  totalSizeBytes: number;
  zipBlob: Blob | null;
  zipFilename: string;
  preset: PdfToJpgQualityPreset;
}

export interface PdfToJpgOptions {
  preset?: PdfToJpgQualityPreset;
  selectedPages?: number[];
  docId?: string;
}

function getBaseName(filename: string): string {
  return filename.replace(/\.pdf$/i, "") || "document";
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Browser failed to encode JPEG image from rendered canvas."));
        }
      },
      "image/jpeg",
      quality
    );
  });
}

export class PdfToJpgService {
  /**
   * Validates PDF signature, encryption status, page count <= 500, and size <= 100 MB.
   */
  public static async inspect(file: File, existingBuffer?: ArrayBuffer): Promise<{
    pageCount: number;
    fileSizeBytes: number;
    filename: string;
  }> {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new FileSizeLimitError(file.name, file.size, MAX_FILE_SIZE_BYTES);
    }

    const buffer = existingBuffer ?? (await file.arrayBuffer());
    const pdfDoc = await loadPdfSafely(buffer, file.name);
    return {
      pageCount: pdfDoc.getPageCount(),
      fileSizeBytes: file.size,
      filename: file.name,
    };
  }

  /**
   * Converts selected or all pages of a PDF file into high-resolution JPG images locally.
   */
  public static async convert(
    file: File,
    options: PdfToJpgOptions = {},
    onProgress?: ProgressCallback
  ): Promise<PdfToJpgResult> {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new FileSizeLimitError(file.name, file.size, MAX_FILE_SIZE_BYTES);
    }

    const presetId: PdfToJpgQualityPreset = options.preset ?? "high";
    const preset = PDF_TO_JPG_PRESETS[presetId] ?? PDF_TO_JPG_PRESETS.high;
    const baseName = getBaseName(file.name);

    onProgress?.(4, "Validating PDF document...");
    const buffer = await file.arrayBuffer();
    const pdfDoc = await loadPdfSafely(buffer, file.name);
    const totalPages = pdfDoc.getPageCount();

    const targetPages =
      options.selectedPages && options.selectedPages.length > 0
        ? Array.from(new Set(options.selectedPages))
            .filter((p) => Number.isInteger(p) && p >= 1 && p <= totalPages)
            .sort((a, b) => a - b)
        : Array.from({ length: totalPages }, (_, idx) => idx + 1);

    if (targetPages.length === 0) {
      throw new InvalidOperationError("Please select at least 1 valid PDF page to convert to JPG.");
    }

    const tempDocKey = options.docId || `pdf2jpg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const ownsDoc = !options.docId;

    onProgress?.(10, "Opening PDF renderer locally...");
    const docProxy = await PdfThumbnailService.loadDocument(tempDocKey, buffer);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) {
      if (ownsDoc) await PdfThumbnailService.disposeDocument(tempDocKey);
      throw new Error("Could not acquire 2D canvas context for JPG rendering.");
    }

    const items: PdfToJpgPageItem[] = [];
    const padWidth = String(totalPages).length;

    try {
      for (let i = 0; i < targetPages.length; i++) {
        const pageNum = targetPages[i];
        const pct = 12 + Math.round(((i + 0.5) / targetPages.length) * 76);
        onProgress?.(pct, `Rendering page ${pageNum} of ${totalPages} (${i + 1}/${targetPages.length})...`);

        const page = await docProxy.getPage(pageNum);
        const unitViewport = page.getViewport({ scale: 1 });
        const unitPixels = Math.max(1, unitViewport.width * unitViewport.height);
        const maxScaleForMem = Math.sqrt(MAX_CANVAS_PIXELS / unitPixels);
        const effectiveScale = Math.min(preset.scale, Math.max(0.5, maxScaleForMem));
        const viewport = page.getViewport({ scale: effectiveScale });

        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));

        // Ensure opaque white backdrop (JPEG has no alpha channel)
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({
          canvasContext: ctx,
          viewport,
        }).promise;

        const blob = await canvasToJpegBlob(canvas, preset.quality);
        const pageStr = String(pageNum).padStart(padWidth, "0");
        const filename = `${baseName}_page_${pageStr}.jpg`;

        items.push({
          pageNumber: pageNum,
          filename,
          blob,
          previewUrl: URL.createObjectURL(blob),
          width: canvas.width,
          height: canvas.height,
          fileSizeBytes: blob.size,
        });

        page.cleanup();
        await new Promise((r) => setTimeout(r, 0));
      }

      let zipBlob: Blob | null = null;
      const zipFilename = `${baseName}_pages_jpg.zip`;

      if (items.length > 1) {
        onProgress?.(92, "Packaging JPG images into ZIP archive...");
        const zip = new JSZip();
        for (const item of items) {
          zip.file(item.filename, item.blob);
        }
        // STORE avoids CPU overhead since JPEGs are already compressed
        zipBlob = await zip.generateAsync({
          type: "blob",
          compression: "STORE",
        });
      }

      onProgress?.(100, "JPG conversion complete!");

      return {
        id: `pdf-to-jpg-${Date.now()}`,
        items,
        totalSizeBytes: items.reduce((acc, it) => acc + it.fileSizeBytes, 0),
        zipBlob,
        zipFilename,
        preset: presetId,
      };
    } catch (err) {
      revokePdfToJpgUrls(items);
      throw err;
    } finally {
      canvas.width = 0;
      canvas.height = 0;
      if (ownsDoc) {
        await PdfThumbnailService.disposeDocument(tempDocKey);
      }
    }
  }
}

export function revokePdfToJpgUrls(items: PdfToJpgPageItem[]): void {
  for (const item of items) {
    if (item.previewUrl) {
      try {
        URL.revokeObjectURL(item.previewUrl);
      } catch {
        // ignore
      }
    }
  }
}
