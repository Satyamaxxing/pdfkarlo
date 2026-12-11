// Client-side JPG-to-PDF assembly service with EXIF auto-orientation.
/**
 * Browser-Local JPG to PDF Conversion Service
 * - Enforces strict JPG/JPEG format checking (magic bytes FF D8 FF + decode validation).
 * - Preserves 100 MB per-image limit, 500-image cap, and 200 MB aggregate upload limit.
 * - Normalizes non-standard EXIF orientations cleanly without holding extra buffers in state.
 * - Offloads PDF generation to Web Worker via Transferable ArrayBuffers.
 */

import { jpgToPdfDocument } from "@/lib/pdf/engine";
import { runWithWorkerOrFallback } from "@/lib/pdf/clientPdfService";
import {
  FileSizeLimitError,
  InvalidOperationError,
  JpgMarginMode,
  JpgPageSizeMode,
  JpgToPdfOptions,
  MAX_FILE_SIZE_BYTES,
  MAX_JPG_TO_PDF_TOTAL_BYTES,
  MAX_TOTAL_PAGES,
  MergeTotalSizeLimitError,
  PageCountLimitError,
  ProcessedOutput,
  ProgressCallback,
} from "@/lib/pdf/types";
import { UnsupportedDocFormatError } from "@/lib/converters/types";

export interface ValidatedJpgItem {
  id: string;
  file: File;
  name: string;
  sizeBytes: number;
  width: number;
  height: number;
  exifOrientation: number;
  previewUrl: string;
}

/**
 * Parses EXIF Orientation tag (1..8) from the first 64 KB of a JPEG file without loading the full image.
 */
async function readJpegExifOrientation(file: File): Promise<number> {
  try {
    const sliceLen = Math.min(file.size, 65536);
    const buf = await file.slice(0, sliceLen).arrayBuffer();
    const view = new DataView(buf);
    if (view.byteLength < 4 || view.getUint16(0, false) !== 0xffd8) {
      return 1;
    }

    let offset = 2;
    while (offset + 4 <= view.byteLength) {
      const marker = view.getUint16(offset, false);
      offset += 2;

      if (marker === 0xffe1) {
        if (offset + 10 > view.byteLength) return 1;
        const length = view.getUint16(offset, false);
        if (view.getUint32(offset + 2, false) !== 0x45786966) {
          offset += length;
          continue;
        }
        const tiffStart = offset + 8;
        if (tiffStart + 8 > view.byteLength) return 1;
        const littleEndian = view.getUint16(tiffStart, false) === 0x4949;
        const ifdOffset = view.getUint32(tiffStart + 4, littleEndian);
        const dirStart = tiffStart + ifdOffset;
        if (dirStart + 2 > view.byteLength) return 1;
        const entries = view.getUint16(dirStart, littleEndian);

        for (let i = 0; i < entries; i++) {
          const entryOffset = dirStart + 2 + i * 12;
          if (entryOffset + 12 > view.byteLength) break;
          const tag = view.getUint16(entryOffset, littleEndian);
          if (tag === 0x0112) {
            return view.getUint16(entryOffset + 8, littleEndian) || 1;
          }
        }
        return 1;
      } else if ((marker & 0xff00) !== 0xff00 || marker === 0xffda || marker === 0xffd9) {
        break;
      } else {
        if (offset + 2 > view.byteLength) break;
        const segLen = view.getUint16(offset, false);
        if (segLen < 2) break;
        offset += segLen;
      }
    }
  } catch {
    // fallback safely to orientation 1
  }
  return 1;
}

async function decodeImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (w > 0 && h > 0) {
        resolve({ width: w, height: h });
      } else {
        reject(new Error("Image has zero width or height."));
      }
    };
    img.onerror = () => reject(new Error("Image failed to decode cleanly."));
    img.src = url;
  });
}

/**
 * Normalizes EXIF-rotated JPEGs upright when orientation !== 1 so embedded PDF images match browser preview.
 */
async function normalizeOrientedJpegBuffer(file: File): Promise<ArrayBuffer> {
  if (typeof createImageBitmap !== "function" || typeof document === "undefined") {
    return file.arrayBuffer();
  }
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    bitmap.close();
    return file.arrayBuffer();
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Failed to re-encode EXIF-oriented JPG."))),
      "image/jpeg",
      0.93
    );
  });
  canvas.width = 0;
  canvas.height = 0;
  return blob.arrayBuffer();
}

export class JpgToPdfService {
  /**
   * Validates a candidate image file strictly as JPG/JPEG without copying full buffers into state.
   */
  public static async validateAndInspect(file: File): Promise<ValidatedJpgItem> {
    const lower = file.name.toLowerCase();
    const hasJpgExt = lower.endsWith(".jpg") || lower.endsWith(".jpeg");
    if (!hasJpgExt) {
      throw new UnsupportedDocFormatError(
        `"${file.name}" is not a supported JPG/JPEG file. Only .jpg and .jpeg images are accepted right now (PNG, WebP, GIF, and other formats are not supported in JPG to PDF).`
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new FileSizeLimitError(file.name, file.size, MAX_FILE_SIZE_BYTES);
    }

    if (file.size < 16) {
      throw new InvalidOperationError(`"${file.name}" appears to be empty or corrupted.`);
    }

    const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    if (head[0] !== 0xff || head[1] !== 0xd8 || head[2] !== 0xff) {
      throw new UnsupportedDocFormatError(
        `"${file.name}" does not have a valid JPEG file signature. Even if named .jpg, only authentic JPG/JPEG images are supported.`
      );
    }

    const previewUrl = URL.createObjectURL(file);
    try {
      const dims = await decodeImageDimensions(previewUrl);
      const exifOrientation = await readJpegExifOrientation(file);
      return {
        id: `jpg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        file,
        name: file.name,
        sizeBytes: file.size,
        width: dims.width,
        height: dims.height,
        exifOrientation,
        previewUrl,
      };
    } catch (err) {
      URL.revokeObjectURL(previewUrl);
      const detail = err instanceof Error ? err.message : "Corrupted JPG file";
      throw new InvalidOperationError(`"${file.name}" appears corrupted: ${detail}`);
    }
  }

  /**
   * Builds a multi-page PDF locally in a Web Worker using transferable ArrayBuffers.
   */
  public static async convert(
    items: ValidatedJpgItem[],
    options: {
      pageSize?: JpgPageSizeMode;
      margin?: JpgMarginMode;
      outputFilename?: string;
    } = {},
    onProgress?: ProgressCallback
  ): Promise<ProcessedOutput> {
    if (!items || items.length === 0) {
      throw new InvalidOperationError("Please select at least 1 valid JPG image.");
    }
    if (items.length > MAX_TOTAL_PAGES) {
      throw new PageCountLimitError(items.length, MAX_TOTAL_PAGES);
    }

    const totalBytes = items.reduce((sum, it) => sum + it.sizeBytes, 0);
    if (totalBytes > MAX_JPG_TO_PDF_TOTAL_BYTES) {
      throw new MergeTotalSizeLimitError(totalBytes, MAX_JPG_TO_PDF_TOTAL_BYTES);
    }

    const pageSize: JpgPageSizeMode = options.pageSize ?? "fit";
    const margin: JpgMarginMode = options.margin ?? "small";

    const loadEntries = async (): Promise<JpgToPdfOptions> => {
      const images: Array<{ name: string; buffer: ArrayBuffer }> = [];
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        onProgress?.(
          5 + Math.round(((i + 0.5) / items.length) * 20),
          `Reading image ${i + 1} of ${items.length}...`
        );
        const buffer =
          it.exifOrientation !== 1
            ? await normalizeOrientedJpegBuffer(it.file)
            : await it.file.arrayBuffer();
        images.push({ name: it.name, buffer });
      }
      return {
        images,
        pageSize,
        margin,
        outputFilename: options.outputFilename,
      };
    };

    const payload = await loadEntries();

    return runWithWorkerOrFallback(
      "JPG_TO_PDF",
      payload,
      async () => jpgToPdfDocument(await loadEntries(), onProgress),
      onProgress
    );
  }
}

export function revokeJpgPreviewUrls(items: ValidatedJpgItem[]): void {
  for (const it of items) {
    if (it.previewUrl) {
      try {
        URL.revokeObjectURL(it.previewUrl);
      } catch {
        // ignore
      }
    }
  }
}
