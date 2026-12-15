// Client-side PDF manipulation helpers using pdf-lib.
/**
 * Unified Client-Side PDF Service
 * Provides high-level methods for React UI components, managing
 * buffer extraction, Web Worker offloading with main-thread fallback,
 * progress notifications, error normalization, and memory cleanup.
 */

import {
  mergePdfDocuments,
  splitPdfDocument,
  rotatePdfDocument,
  reorderPdfDocument,
  removePdfDocument,
  loadPdfSafely,
  validatePdfBuffer,
} from "./engine";
import {
  ProcessedOutput,
  ProgressCallback,
  SplitMode,
  EncryptedPdfError,
  CorruptedPdfError,
  FileSizeLimitError,
  MergeTotalSizeLimitError,
  PageCountLimitError,
  InvalidOperationError,
  MAX_FILE_SIZE_BYTES,
  MAX_MERGE_TOTAL_BYTES,
  MergeOptions,
  SplitOptions,
  RotateOptions,
  ReorderOptions,
  RemoveOptions,
  JpgToPdfOptions,
} from "./types";

export interface DocumentInspection {
  pageCount: number;
  fileSizeBytes: number;
  filename: string;
}

function collectTransferables(
  payload:
    | MergeOptions
    | SplitOptions
    | RotateOptions
    | ReorderOptions
    | RemoveOptions
    | JpgToPdfOptions
): Transferable[] {
  if ("images" in payload) {
    return payload.images.map((img) => img.buffer);
  }
  if ("files" in payload) {
    return payload.files.map((f) => f.buffer);
  }
  return [payload.file.buffer];
}

/**
 * Executes a PDF operation in a Web Worker when supported using transferable ArrayBuffers
 * (zero-copy input & output), with safe File-reloading fallback to main thread processing.
 */
export function runWithWorkerOrFallback(
  type: "MERGE" | "SPLIT" | "ROTATE" | "REORDER" | "REMOVE" | "JPG_TO_PDF",
  payload:
    | MergeOptions
    | SplitOptions
    | RotateOptions
    | ReorderOptions
    | RemoveOptions
    | JpgToPdfOptions,
  fallbackFn: () => Promise<ProcessedOutput>,
  onProgress?: ProgressCallback
): Promise<ProcessedOutput> {
  if (typeof window === "undefined" || typeof Worker === "undefined") {
    return fallbackFn();
  }

  return new Promise<ProcessedOutput>((resolve, reject) => {
    let worker: Worker | null = null;
    let fallbackInvoked = false;

    const doFallback = (reason?: unknown) => {
      if (fallbackInvoked) return;
      fallbackInvoked = true;
      console.log(`[PDF Engine] Executing ${type} via Main Thread (Fallback reason:`, reason ?? "none", ")");
      if (worker) {
        try {
          worker.terminate();
        } catch {
          // ignore
        }
      }
      fallbackFn().then(resolve, reject);
    };

    try {
      worker = new Worker(new URL("./pdf.worker.ts", import.meta.url));
      const messageId = `op-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

      worker.onmessage = (event: MessageEvent) => {
        const { id, type: msgType, percent, status, payload: resPayload, error } = event.data;
        if (id !== messageId) return;

        if (msgType === "PROGRESS") {
          onProgress?.(percent, status);
        } else if (msgType === "SUCCESS") {
          worker?.terminate();
          const blob = new Blob([resPayload.buffer], { type: resPayload.mimeType });
          resolve({
            id: resPayload.id,
            blob,
            filename: resPayload.filename,
            fileSizeBytes: resPayload.fileSizeBytes,
            mimeType: resPayload.mimeType,
            pageCount: resPayload.pageCount,
          });
        } else if (msgType === "ERROR") {
          worker?.terminate();
          if (error?.code === "ENCRYPTED_PDF") {
            reject(new EncryptedPdfError(error.message));
          } else if (error?.code === "CORRUPTED_PDF") {
            reject(new CorruptedPdfError(undefined, error.message));
          } else if (error?.code === "MERGE_TOTAL_SIZE_LIMIT_EXCEEDED") {
            reject(new Error(error.message));
          } else {
            reject(new Error(error?.message || "PDF operation failed."));
          }
        }
      };

      worker.onerror = (err) => {
        console.warn("Worker error, switching to main thread execution:", err);
        doFallback();
      };

      const transferables = collectTransferables(payload);
      worker.postMessage({ id: messageId, type, payload }, transferables);
    } catch (err) {
      console.warn("Failed to instantiate Web Worker, executing in main thread:", err);
      doFallback();
    }
  });
}

export class ClientPdfService {
  /**
   * Inspects a PDF file immediately upon selection.
   * Accepts an optional already-read ArrayBuffer to avoid duplicating large files in memory.
   */
  public static async inspectFile(file: File, existingBuffer?: ArrayBuffer): Promise<DocumentInspection> {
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
   * 1. Merge multiple PDF files in user-specified order.
   */
  public static async merge(
    files: File[],
    outputFilename: string = "merged_document.pdf",
    onProgress?: ProgressCallback
  ): Promise<ProcessedOutput> {
    if (files.length < 2) {
      throw new InvalidOperationError("Please select at least 2 PDF files to merge.");
    }

    const combinedSize = files.reduce((sum, f) => sum + f.size, 0);
    if (combinedSize > MAX_MERGE_TOTAL_BYTES) {
      throw new MergeTotalSizeLimitError(combinedSize, MAX_MERGE_TOTAL_BYTES);
    }

    onProgress?.(5, "Reading input documents...");
    const loadMergeEntries = async () => {
      const entries: Array<{ name: string; buffer: ArrayBuffer }> = [];
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        if (f.size > MAX_FILE_SIZE_BYTES) {
          throw new FileSizeLimitError(f.name, f.size);
        }
        const buffer = await f.arrayBuffer();
        validatePdfBuffer(f.name, buffer);
        entries.push({ name: f.name, buffer });
      }
      return entries;
    };

    const fileEntries = await loadMergeEntries();
    const options: MergeOptions = { files: fileEntries, outputFilename };

    return runWithWorkerOrFallback(
      "MERGE",
      options,
      async () => mergePdfDocuments({ files: await loadMergeEntries(), outputFilename }, onProgress),
      onProgress
    );
  }

  /**
   * 2. Split PDF by range, extract specific pages, or burst all pages.
   */
  public static async split(
    file: File,
    mode: SplitMode,
    options: {
      ranges?: string;
      selectedPages?: number[];
      outputFilename?: string;
    },
    onProgress?: ProgressCallback
  ): Promise<ProcessedOutput> {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new FileSizeLimitError(file.name, file.size);
    }

    const buildSplitOpts = async (): Promise<SplitOptions> => {
      const buffer = await file.arrayBuffer();
      validatePdfBuffer(file.name, buffer);
      return {
        file: { name: file.name, buffer },
        mode,
        ranges: options.ranges,
        selectedPages: options.selectedPages,
        outputFilename: options.outputFilename,
      };
    };

    const splitOpts = await buildSplitOpts();

    return runWithWorkerOrFallback(
      "SPLIT",
      splitOpts,
      async () => splitPdfDocument(await buildSplitOpts(), onProgress),
      onProgress
    );
  }

  /**
   * 3. Rotate selected or all pages by given degrees.
   */
  public static async rotate(
    file: File,
    pageRotations: Record<number, number>,
    outputFilename?: string,
    onProgress?: ProgressCallback
  ): Promise<ProcessedOutput> {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new FileSizeLimitError(file.name, file.size);
    }

    const buildRotateOpts = async (): Promise<RotateOptions> => {
      const buffer = await file.arrayBuffer();
      validatePdfBuffer(file.name, buffer);
      return {
        file: { name: file.name, buffer },
        pageRotations,
        outputFilename,
      };
    };

    const rotateOpts = await buildRotateOpts();

    return runWithWorkerOrFallback(
      "ROTATE",
      rotateOpts,
      async () => rotatePdfDocument(await buildRotateOpts(), onProgress),
      onProgress
    );
  }

  /**
   * 4. Reorder PDF pages to match permutation.
   */
  public static async reorder(
    file: File,
    newPageOrder: number[],
    outputFilename?: string,
    onProgress?: ProgressCallback
  ): Promise<ProcessedOutput> {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new FileSizeLimitError(file.name, file.size);
    }

    const buildReorderOpts = async (): Promise<ReorderOptions> => {
      const buffer = await file.arrayBuffer();
      validatePdfBuffer(file.name, buffer);
      return {
        file: { name: file.name, buffer },
        newPageOrder,
        outputFilename,
      };
    };

    const reorderOpts = await buildReorderOpts();

    return runWithWorkerOrFallback(
      "REORDER",
      reorderOpts,
      async () => reorderPdfDocument(await buildReorderOpts(), onProgress),
      onProgress
    );
  }

  /**
   * 5. Remove selected pages from PDF.
   */
  public static async remove(
    file: File,
    pagesToRemove: number[],
    outputFilename?: string,
    onProgress?: ProgressCallback
  ): Promise<ProcessedOutput> {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new FileSizeLimitError(file.name, file.size);
    }

    const buildRemoveOpts = async (): Promise<RemoveOptions> => {
      const buffer = await file.arrayBuffer();
      validatePdfBuffer(file.name, buffer);
      return {
        file: { name: file.name, buffer },
        pagesToRemove,
        outputFilename,
      };
    };

    const removeOpts = await buildRemoveOpts();

    return runWithWorkerOrFallback(
      "REMOVE",
      removeOpts,
      async () => removePdfDocument(await buildRemoveOpts(), onProgress),
      onProgress
    );
  }

  /**
   * Helper to trigger a direct browser file download for a processed output blob.
   */
  public static triggerDownload(output: ProcessedOutput): void {
    const url = URL.createObjectURL(output.blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = output.filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60000);
  }
}

export {
  EncryptedPdfError,
  CorruptedPdfError,
  FileSizeLimitError,
  MergeTotalSizeLimitError,
  PageCountLimitError,
  InvalidOperationError,
};
