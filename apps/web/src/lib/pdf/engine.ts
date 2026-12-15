// Core browser PDF processing engine wrapper.
/**
 * Client-Side PDF Processing Engine
 * Implements Merge, Split, Rotate, Reorder, and Remove PDF operations
 * using pdf-lib and JSZip in-memory without uploading files to any server.
 */

import { PDFDocument, degrees } from "pdf-lib";
import JSZip from "jszip";
import {
  MAX_FILE_SIZE_BYTES,
  MAX_MERGE_TOTAL_BYTES,
  MAX_JPG_TO_PDF_TOTAL_BYTES,
  MAX_TOTAL_PAGES,
  EncryptedPdfError,
  CorruptedPdfError,
  FileSizeLimitError,
  MergeTotalSizeLimitError,
  PageCountLimitError,
  InvalidOperationError,
  ProcessedOutput,
  WorkerTransferableResult,
  ProgressCallback,
  MergeOptions,
  SplitOptions,
  RotateOptions,
  ReorderOptions,
  RemoveOptions,
  JpgToPdfOptions,
  SplitRangeSpec,
} from "./types";

function uint8ToOwnedArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  if (bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength && bytes.buffer instanceof ArrayBuffer) {
    return bytes.buffer;
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function buildResultFromBuffer(
  id: string,
  buffer: ArrayBuffer,
  filename: string,
  mimeType: string,
  pageCount?: number
): WorkerTransferableResult {
  return {
    id,
    buffer,
    filename,
    fileSizeBytes: buffer.byteLength,
    mimeType,
    pageCount,
  };
}

export function transferableToProcessedOutput(res: WorkerTransferableResult): ProcessedOutput {
  return {
    id: res.id,
    blob: new Blob([res.buffer], { type: res.mimeType }),
    filename: res.filename,
    fileSizeBytes: res.fileSizeBytes,
    mimeType: res.mimeType,
    pageCount: res.pageCount,
  };
}

/**
 * Validates basic buffer safety (size and PDF magic bytes).
 */
export function validatePdfBuffer(name: string, buffer: ArrayBuffer): void {
  if (buffer.byteLength > MAX_FILE_SIZE_BYTES) {
    throw new FileSizeLimitError(name, buffer.byteLength, MAX_FILE_SIZE_BYTES);
  }

  if (buffer.byteLength < 5) {
    throw new CorruptedPdfError(name, "File size is too small to be a valid PDF document.");
  }

  const headerBytes = new Uint8Array(buffer, 0, 5);
  const headerStr = String.fromCharCode(...headerBytes);
  if (!headerStr.startsWith("%PDF-")) {
    throw new CorruptedPdfError(name, "File does not start with valid PDF header signature (%PDF-).");
  }
}

/**
 * Checks for encryption markers in the raw buffer without allocating an extra ArrayBuffer copy.
 */
function hasEncryptionMarker(buffer: ArrayBuffer): boolean {
  try {
    const scanLength = Math.min(buffer.byteLength, 16384);
    const tailBytes = new Uint8Array(buffer, buffer.byteLength - scanLength, scanLength);
    const tailStr =
      typeof TextDecoder !== "undefined"
        ? new TextDecoder("latin1").decode(tailBytes)
        : String.fromCharCode(...tailBytes);
    return /\/Encrypt\s+\d+\s+\d+\s+R/i.test(tailStr);
  } catch {
    return false;
  }
}

/**
 * Safely loads a PDF document with strict encryption enforcement and corrupt file defense.
 * NEVER passes ignoreEncryption: true.
 */
export async function loadPdfSafely(buffer: ArrayBuffer, filename: string): Promise<PDFDocument> {
  validatePdfBuffer(filename, buffer);

  // Pre-check for encryption markers
  if (hasEncryptionMarker(buffer)) {
    throw new EncryptedPdfError(filename);
  }

  let pdfDoc: PDFDocument;
  try {
    // Note: ignoreEncryption is explicitly omitted (defaults to false)
    pdfDoc = await PDFDocument.load(buffer, { updateMetadata: false });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    const lower = errorMsg.toLowerCase();
    if (lower.includes("encrypt") || lower.includes("password") || lower.includes("decrypt")) {
      throw new EncryptedPdfError(filename);
    }
    throw new CorruptedPdfError(filename, errorMsg);
  }

  // Double check document encryption flag if present
  if (pdfDoc.isEncrypted) {
    throw new EncryptedPdfError(filename);
  }

  const pageCount = pdfDoc.getPageCount();
  if (pageCount > MAX_TOTAL_PAGES) {
    throw new PageCountLimitError(pageCount, MAX_TOTAL_PAGES);
  }

  if (pageCount === 0) {
    throw new CorruptedPdfError(filename, "Document contains 0 valid pages.");
  }

  return pdfDoc;
}

/**
 * Parses user range strings (e.g. "1-3, 5, 7-10") into structured page bounds.
 */
export function parsePageRanges(rangesStr: string, totalPages: number): SplitRangeSpec[] {
  if (!rangesStr || !rangesStr.trim()) {
    throw new InvalidOperationError("Page range string cannot be empty.");
  }

  const parts = rangesStr.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) {
    throw new InvalidOperationError("No valid page ranges found.");
  }

  const specs: SplitRangeSpec[] = [];

  for (const part of parts) {
    if (part.includes("-")) {
      const sides = part.split("-").map((s) => s.trim());
      if (sides.length !== 2) {
        throw new InvalidOperationError(`Invalid range syntax: "${part}". Expected format: "1-5".`);
      }
      const start = parseInt(sides[0], 10);
      const end = parseInt(sides[1], 10);
      if (isNaN(start) || isNaN(end)) {
        throw new InvalidOperationError(`Non-numeric page range: "${part}".`);
      }
      if (start < 1 || end < 1) {
        throw new InvalidOperationError(`Page numbers must be 1 or greater. Found: "${part}".`);
      }
      if (start > totalPages || end > totalPages) {
        throw new InvalidOperationError(
          `Range "${part}" exceeds document total page count of ${totalPages}.`
        );
      }
      if (start > end) {
        throw new InvalidOperationError(
          `Invalid inverted range: "${part}". Start page must be less than or equal to end page.`
        );
      }
      specs.push({ start, end });
    } else {
      const pageNum = parseInt(part, 10);
      if (isNaN(pageNum)) {
        throw new InvalidOperationError(`Invalid page number: "${part}".`);
      }
      if (pageNum < 1 || pageNum > totalPages) {
        throw new InvalidOperationError(
          `Page ${pageNum} is out of bounds (document has ${totalPages} pages).`
        );
      }
      specs.push({ start: pageNum, end: pageNum });
    }
  }

  return specs;
}

/**
 * 1. MERGE PDF
 * Combines multiple PDF buffers into a single PDF document in the specified order.
 */
export async function mergePdfDocumentsRaw(
  options: MergeOptions,
  onProgress?: ProgressCallback
): Promise<WorkerTransferableResult> {
  const { files, outputFilename = "merged_document.pdf" } = options;

  if (!files || files.length < 2) {
    throw new InvalidOperationError("At least two PDF files are required to perform a merge.");
  }

  const combinedInputBytes = files.reduce((sum, f) => sum + f.buffer.byteLength, 0);
  if (combinedInputBytes > MAX_MERGE_TOTAL_BYTES) {
    throw new MergeTotalSizeLimitError(combinedInputBytes, MAX_MERGE_TOTAL_BYTES);
  }

  onProgress?.(10, "Initializing merge workspace...");
  const mergedDoc = await PDFDocument.create();

  let totalPagesAccumulated = 0;
  const totalFiles = files.length;

  for (let i = 0; i < totalFiles; i++) {
    const file = files[i];
    const stepProgress = 10 + Math.floor(((i + 0.5) / totalFiles) * 75);
    onProgress?.(stepProgress, `Reading "${file.name}" (${i + 1}/${totalFiles})...`);

    const srcDoc = await loadPdfSafely(file.buffer, file.name);
    const count = srcDoc.getPageCount();
    totalPagesAccumulated += count;

    if (totalPagesAccumulated > MAX_TOTAL_PAGES) {
      throw new PageCountLimitError(totalPagesAccumulated, MAX_TOTAL_PAGES);
    }

    const indices = Array.from({ length: count }, (_, idx) => idx);
    const copiedPages = await mergedDoc.copyPages(srcDoc, indices);
    for (const page of copiedPages) {
      mergedDoc.addPage(page);
    }

    // Release reference to consumed input buffer so GC can reclaim memory incrementally
    file.buffer = new ArrayBuffer(0);
  }

  onProgress?.(90, "Compiling and finalizing merged PDF...");
  const mergedBytes = await mergedDoc.save();
  onProgress?.(100, "Merge complete!");

  const finalName = outputFilename.endsWith(".pdf") ? outputFilename : `${outputFilename}.pdf`;
  return buildResultFromBuffer(
    `merge-${Date.now()}`,
    uint8ToOwnedArrayBuffer(mergedBytes),
    finalName,
    "application/pdf",
    totalPagesAccumulated
  );
}

export async function mergePdfDocuments(
  options: MergeOptions,
  onProgress?: ProgressCallback
): Promise<ProcessedOutput> {
  return transferableToProcessedOutput(await mergePdfDocumentsRaw(options, onProgress));
}

/**
 * 2. SPLIT PDF
 * Supports Split by Ranges, Extract Selected Pages, or Burst every page to a ZIP archive.
 */
export async function splitPdfDocumentRaw(
  options: SplitOptions,
  onProgress?: ProgressCallback
): Promise<WorkerTransferableResult> {
  const { file, mode, ranges, selectedPages, outputFilename } = options;

  onProgress?.(10, `Reading "${file.name}"...`);
  const srcDoc = await loadPdfSafely(file.buffer, file.name);
  const totalPages = srcDoc.getPageCount();

  if (mode === "range") {
    if (!ranges) {
      throw new InvalidOperationError("No page ranges provided for range split mode.");
    }
    onProgress?.(30, "Parsing and validating ranges...");
    const specs = parsePageRanges(ranges, totalPages);

    const targetDoc = await PDFDocument.create();
    const pageIndicesToCopy: number[] = [];
    for (const spec of specs) {
      for (let p = spec.start; p <= spec.end; p++) {
        pageIndicesToCopy.push(p - 1);
      }
    }

    onProgress?.(60, `Extracting ${pageIndicesToCopy.length} pages...`);
    const copiedPages = await targetDoc.copyPages(srcDoc, pageIndicesToCopy);
    for (const page of copiedPages) {
      targetDoc.addPage(page);
    }
    file.buffer = new ArrayBuffer(0);

    onProgress?.(90, "Finalizing split PDF...");
    const outBytes = await targetDoc.save();
    onProgress?.(100, "Split complete!");

    const finalName = outputFilename || `${file.name.replace(/\.pdf$/i, "")}_split.pdf`;
    return buildResultFromBuffer(
      `split-${Date.now()}`,
      uint8ToOwnedArrayBuffer(outBytes),
      finalName.endsWith(".pdf") ? finalName : `${finalName}.pdf`,
      "application/pdf",
      pageIndicesToCopy.length
    );
  }

  if (mode === "extract") {
    if (!selectedPages || selectedPages.length === 0) {
      throw new InvalidOperationError("At least one page must be selected for extraction.");
    }

    onProgress?.(30, "Validating selected pages...");
    const zeroBasedIndices: number[] = [];
    for (const p of selectedPages) {
      if (p < 1 || p > totalPages) {
        throw new InvalidOperationError(`Selected page ${p} is out of bounds (1-${totalPages}).`);
      }
      zeroBasedIndices.push(p - 1);
    }

    onProgress?.(60, `Extracting ${zeroBasedIndices.length} pages...`);
    const targetDoc = await PDFDocument.create();
    const copiedPages = await targetDoc.copyPages(srcDoc, zeroBasedIndices);
    for (const page of copiedPages) {
      targetDoc.addPage(page);
    }
    file.buffer = new ArrayBuffer(0);

    onProgress?.(90, "Finalizing extracted PDF...");
    const outBytes = await targetDoc.save();
    onProgress?.(100, "Extraction complete!");

    const finalName = outputFilename || `${file.name.replace(/\.pdf$/i, "")}_extracted.pdf`;
    return buildResultFromBuffer(
      `extract-${Date.now()}`,
      uint8ToOwnedArrayBuffer(outBytes),
      finalName.endsWith(".pdf") ? finalName : `${finalName}.pdf`,
      "application/pdf",
      zeroBasedIndices.length
    );
  }

  if (mode === "burst") {
    onProgress?.(20, "Burst mode: preparing individual page files...");
    const zip = new JSZip();
    const baseName = file.name.replace(/\.pdf$/i, "");
    const padLength = Math.max(3, String(totalPages).length);

    for (let i = 0; i < totalPages; i++) {
      const percent = 20 + Math.floor(((i + 1) / totalPages) * 60);
      onProgress?.(percent, `Generating page ${i + 1} of ${totalPages}...`);

      const singleDoc = await PDFDocument.create();
      const [copiedPage] = await singleDoc.copyPages(srcDoc, [i]);
      singleDoc.addPage(copiedPage);

      const singleBytes = await singleDoc.save();
      const pageIndexStr = String(i + 1).padStart(padLength, "0");
      const pageFileName = `${baseName}_page_${pageIndexStr}.pdf`;
      zip.file(pageFileName, singleBytes);
    }
    file.buffer = new ArrayBuffer(0);

    onProgress?.(85, "Compressing pages into ZIP archive...");
    const zipBuffer = await zip.generateAsync(
      { type: "arraybuffer", compression: "DEFLATE", compressionOptions: { level: 6 } },
      (metadata) => {
        const zipPercent = 85 + Math.floor(metadata.percent * 0.14);
        onProgress?.(zipPercent, `Compressing ZIP archive (${metadata.percent.toFixed(0)}%)...`);
      }
    );

    onProgress?.(100, "Burst extraction complete!");
    const finalZipName = outputFilename || `${baseName}_all_pages.zip`;

    return buildResultFromBuffer(
      `burst-${Date.now()}`,
      zipBuffer,
      finalZipName.endsWith(".zip") ? finalZipName : `${finalZipName}.zip`,
      "application/zip",
      totalPages
    );
  }

  throw new InvalidOperationError(`Unsupported split mode: "${mode}".`);
}

export async function splitPdfDocument(
  options: SplitOptions,
  onProgress?: ProgressCallback
): Promise<ProcessedOutput> {
  return transferableToProcessedOutput(await splitPdfDocumentRaw(options, onProgress));
}

/**
 * 3. ROTATE PDF
 * Rotates specified pages by 90, 180, or 270 degrees clockwise.
 * Correctly adds to existing page rotation without vector loss.
 */
export async function rotatePdfDocumentRaw(
  options: RotateOptions,
  onProgress?: ProgressCallback
): Promise<WorkerTransferableResult> {
  const { file, pageRotations, outputFilename } = options;

  onProgress?.(15, `Reading "${file.name}"...`);
  const pdfDoc = await loadPdfSafely(file.buffer, file.name);
  file.buffer = new ArrayBuffer(0);
  const totalPages = pdfDoc.getPageCount();

  onProgress?.(40, "Applying page rotation metadata...");
  const pages = pdfDoc.getPages();

  for (const [pageNumStr, deltaAngle] of Object.entries(pageRotations)) {
    const pageNum = parseInt(pageNumStr, 10);
    if (isNaN(pageNum) || pageNum < 1 || pageNum > totalPages) {
      continue;
    }

    const normalizedDelta = ((deltaAngle % 360) + 360) % 360;
    if (normalizedDelta === 0) continue;

    const page = pages[pageNum - 1];
    const existingAngle = page.getRotation().angle;
    const finalAngle = (existingAngle + normalizedDelta) % 360;

    page.setRotation(degrees(finalAngle));
  }

  onProgress?.(80, "Saving rotated document...");
  const outBytes = await pdfDoc.save();
  onProgress?.(100, "Rotation complete!");

  const finalName = outputFilename || `${file.name.replace(/\.pdf$/i, "")}_rotated.pdf`;
  return buildResultFromBuffer(
    `rotate-${Date.now()}`,
    uint8ToOwnedArrayBuffer(outBytes),
    finalName.endsWith(".pdf") ? finalName : `${finalName}.pdf`,
    "application/pdf",
    totalPages
  );
}

export async function rotatePdfDocument(
  options: RotateOptions,
  onProgress?: ProgressCallback
): Promise<ProcessedOutput> {
  return transferableToProcessedOutput(await rotatePdfDocumentRaw(options, onProgress));
}

/**
 * 4. REORDER PDF
 * Permutes pages according to the exact submitted 1-based order.
 */
export async function reorderPdfDocumentRaw(
  options: ReorderOptions,
  onProgress?: ProgressCallback
): Promise<WorkerTransferableResult> {
  const { file, newPageOrder, outputFilename } = options;

  onProgress?.(15, `Reading "${file.name}"...`);
  const srcDoc = await loadPdfSafely(file.buffer, file.name);
  const totalPages = srcDoc.getPageCount();

  if (!newPageOrder || newPageOrder.length !== totalPages) {
    throw new InvalidOperationError(
      `Permutation length (${newPageOrder?.length || 0}) does not match document page count (${totalPages}).`
    );
  }

  const seen = new Set<number>();
  for (const p of newPageOrder) {
    if (p < 1 || p > totalPages) {
      throw new InvalidOperationError(`Invalid page index ${p} in reorder sequence (must be 1-${totalPages}).`);
    }
    if (seen.has(p)) {
      throw new InvalidOperationError(`Duplicate page index ${p} in reorder permutation.`);
    }
    seen.add(p);
  }

  onProgress?.(45, "Reordering pages...");
  const targetDoc = await PDFDocument.create();
  const zeroBasedIndices = newPageOrder.map((p) => p - 1);

  const copiedPages = await targetDoc.copyPages(srcDoc, zeroBasedIndices);
  for (const page of copiedPages) {
    targetDoc.addPage(page);
  }
  file.buffer = new ArrayBuffer(0);

  onProgress?.(85, "Saving reordered document...");
  const outBytes = await targetDoc.save();
  onProgress?.(100, "Reorder complete!");

  const finalName = outputFilename || `${file.name.replace(/\.pdf$/i, "")}_reordered.pdf`;
  return buildResultFromBuffer(
    `reorder-${Date.now()}`,
    uint8ToOwnedArrayBuffer(outBytes),
    finalName.endsWith(".pdf") ? finalName : `${finalName}.pdf`,
    "application/pdf",
    totalPages
  );
}

export async function reorderPdfDocument(
  options: ReorderOptions,
  onProgress?: ProgressCallback
): Promise<ProcessedOutput> {
  return transferableToProcessedOutput(await reorderPdfDocumentRaw(options, onProgress));
}

/**
 * 5. REMOVE PDF
 * Deletes specified pages from the PDF document.
 * Prevents removal of all pages.
 */
export async function removePdfDocumentRaw(
  options: RemoveOptions,
  onProgress?: ProgressCallback
): Promise<WorkerTransferableResult> {
  const { file, pagesToRemove, outputFilename } = options;

  onProgress?.(15, `Reading "${file.name}"...`);
  const srcDoc = await loadPdfSafely(file.buffer, file.name);
  const totalPages = srcDoc.getPageCount();

  if (!pagesToRemove || pagesToRemove.length === 0) {
    throw new InvalidOperationError("No pages selected for removal.");
  }

  const removeSet = new Set(pagesToRemove);
  for (const p of removeSet) {
    if (p < 1 || p > totalPages) {
      throw new InvalidOperationError(`Page index ${p} is out of bounds (1-${totalPages}).`);
    }
  }

  const retainedIndices: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (!removeSet.has(i)) {
      retainedIndices.push(i - 1);
    }
  }

  if (retainedIndices.length === 0) {
    throw new InvalidOperationError(
      "Cannot remove all pages from the document. At least one page must remain."
    );
  }

  onProgress?.(50, `Preserving ${retainedIndices.length} remaining pages...`);
  const targetDoc = await PDFDocument.create();
  const copiedPages = await targetDoc.copyPages(srcDoc, retainedIndices);
  for (const page of copiedPages) {
    targetDoc.addPage(page);
  }
  file.buffer = new ArrayBuffer(0);

  onProgress?.(85, "Compiling final document...");
  const outBytes = await targetDoc.save();
  onProgress?.(100, "Removal complete!");

  const finalName = outputFilename || `${file.name.replace(/\.pdf$/i, "")}_filtered.pdf`;
  return buildResultFromBuffer(
    `remove-${Date.now()}`,
    uint8ToOwnedArrayBuffer(outBytes),
    finalName.endsWith(".pdf") ? finalName : `${finalName}.pdf`,
    "application/pdf",
    retainedIndices.length
  );
}

export async function removePdfDocument(
  options: RemoveOptions,
  onProgress?: ProgressCallback
): Promise<ProcessedOutput> {
  return transferableToProcessedOutput(await removePdfDocumentRaw(options, onProgress));
}

/**
 * 6. JPG TO PDF
 * Encapsulates validated JPEG byte streams into a clean PDF document in browser/worker memory.
 */
export async function jpgToPdfDocumentRaw(
  options: JpgToPdfOptions,
  onProgress?: ProgressCallback
): Promise<WorkerTransferableResult> {
  const { images, pageSize, margin, outputFilename } = options;
  if (!images || images.length === 0) {
    throw new InvalidOperationError("Please select at least 1 JPG image to convert.");
  }
  if (images.length > MAX_TOTAL_PAGES) {
    throw new PageCountLimitError(images.length, MAX_TOTAL_PAGES);
  }

  let totalBytes = 0;
  for (const img of images) {
    if (img.buffer.byteLength > MAX_FILE_SIZE_BYTES) {
      throw new FileSizeLimitError(img.name, img.buffer.byteLength, MAX_FILE_SIZE_BYTES);
    }
    totalBytes += img.buffer.byteLength;
    if (totalBytes > MAX_JPG_TO_PDF_TOTAL_BYTES) {
      throw new MergeTotalSizeLimitError(totalBytes, MAX_JPG_TO_PDF_TOTAL_BYTES);
    }
  }

  const marginPt = margin === "none" ? 0 : margin === "small" ? 20 : 42;
  const pdfDoc = await PDFDocument.create();

  for (let i = 0; i < images.length; i++) {
    const item = images[i];
    const pct = 10 + Math.round(((i + 0.5) / images.length) * 75);
    onProgress?.(pct, `Adding image ${i + 1} of ${images.length} ("${item.name}")...`);

    const bytes = new Uint8Array(item.buffer);
    if (bytes.length < 3 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
      throw new InvalidOperationError(`"${item.name}" is not a valid JPG/JPEG image file.`);
    }

    let embedded;
    try {
      embedded = await pdfDoc.embedJpg(bytes);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new InvalidOperationError(`Failed to decode JPG "${item.name}": ${msg}`);
    }

    // Release transferred buffer as soon as the JPEG stream is embedded into pdfDoc
    item.buffer = new ArrayBuffer(0);

    const imgW = Math.max(1, embedded.width);
    const imgH = Math.max(1, embedded.height);
    const isLandscape = imgW > imgH;

    let pageW: number;
    let pageH: number;

    if (pageSize === "fit") {
      const maxPagePt = 14000;
      const baseW = imgW * 0.75;
      const baseH = imgH * 0.75;
      const clampScale = Math.min(1, (maxPagePt - marginPt * 2) / Math.max(baseW, baseH));
      pageW = baseW * clampScale + marginPt * 2;
      pageH = baseH * clampScale + marginPt * 2;
    } else if (pageSize === "a4-portrait") {
      pageW = 595.28;
      pageH = 841.89;
    } else if (pageSize === "a4-auto") {
      pageW = isLandscape ? 841.89 : 595.28;
      pageH = isLandscape ? 595.28 : 841.89;
    } else {
      // letter-auto
      pageW = isLandscape ? 792 : 612;
      pageH = isLandscape ? 612 : 792;
    }

    const page = pdfDoc.addPage([pageW, pageH]);
    const availW = Math.max(10, pageW - marginPt * 2);
    const availH = Math.max(10, pageH - marginPt * 2);
    const fitScale = Math.min(availW / imgW, availH / imgH);
    const drawW = imgW * fitScale;
    const drawH = imgH * fitScale;
    const x = (pageW - drawW) / 2;
    const y = (pageH - drawH) / 2;

    page.drawImage(embedded, {
      x,
      y,
      width: drawW,
      height: drawH,
    });
  }

  onProgress?.(90, "Compiling PDF document...");
  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  onProgress?.(100, "PDF generated successfully!");

  const firstBase = (images[0]?.name || "images").replace(/\.(jpe?g)$/i, "");
  const finalName =
    outputFilename || (images.length === 1 ? `${firstBase}.pdf` : `${firstBase}_bundle.pdf`);

  return buildResultFromBuffer(
    `jpg-to-pdf-${Date.now()}`,
    uint8ToOwnedArrayBuffer(outBytes),
    finalName.endsWith(".pdf") ? finalName : `${finalName}.pdf`,
    "application/pdf",
    images.length
  );
}

export async function jpgToPdfDocument(
  options: JpgToPdfOptions,
  onProgress?: ProgressCallback
): Promise<ProcessedOutput> {
  return transferableToProcessedOutput(await jpgToPdfDocumentRaw(options, onProgress));
}
