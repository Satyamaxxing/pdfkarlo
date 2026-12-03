/**
 * Web Worker for Off-Thread In-Browser PDF Processing
 * Keeps the main UI thread at 60 FPS during large document operations and uses
 * Transferable ArrayBuffers to avoid duplicating large files in memory.
 */

import {
  mergePdfDocumentsRaw,
  splitPdfDocumentRaw,
  rotatePdfDocumentRaw,
  reorderPdfDocumentRaw,
  removePdfDocumentRaw,
  jpgToPdfDocumentRaw,
} from "./engine";
import {
  MergeOptions,
  SplitOptions,
  RotateOptions,
  ReorderOptions,
  RemoveOptions,
  JpgToPdfOptions,
  WorkerTransferableResult,
} from "./types";

self.onmessage = async (event: MessageEvent) => {
  const { id, type, payload } = event.data;

  const onProgress = (percent: number, status: string) => {
    self.postMessage({ id, type: "PROGRESS", percent, status });
  };

  try {
    let result: WorkerTransferableResult;
    switch (type) {
      case "MERGE":
        result = await mergePdfDocumentsRaw(payload as MergeOptions, onProgress);
        break;
      case "SPLIT":
        result = await splitPdfDocumentRaw(payload as SplitOptions, onProgress);
        break;
      case "ROTATE":
        result = await rotatePdfDocumentRaw(payload as RotateOptions, onProgress);
        break;
      case "REORDER":
        result = await reorderPdfDocumentRaw(payload as ReorderOptions, onProgress);
        break;
      case "REMOVE":
        result = await removePdfDocumentRaw(payload as RemoveOptions, onProgress);
        break;
      case "JPG_TO_PDF":
        result = await jpgToPdfDocumentRaw(payload as JpgToPdfOptions, onProgress);
        break;
      default:
        throw new Error(`Unknown worker operation: ${type}`);
    }

    (self as unknown as { postMessage: (msg: unknown, transfer?: Transferable[]) => void }).postMessage(
      {
        id,
        type: "SUCCESS",
        payload: result,
      },
      [result.buffer]
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    const code = (err as { code?: string })?.code || "WORKER_ERROR";
    (self as unknown as { postMessage: (msg: unknown) => void }).postMessage({
      id,
      type: "ERROR",
      error: { message, code },
    });
  }
};
