/**
 * Shared types and domain errors for browser-local document conversion engines
 * (PDF -> DOCX and DOCX -> PDF).
 */

import {
  PdfEngineError,
  EncryptedPdfError,
  CorruptedPdfError,
  FileSizeLimitError,
  PageCountLimitError,
  InvalidOperationError,
  ProcessedOutput,
  ProgressCallback,
  MAX_FILE_SIZE_BYTES,
  MAX_TOTAL_PAGES,
} from "@/lib/pdf/types";

export {
  PdfEngineError,
  EncryptedPdfError,
  CorruptedPdfError,
  FileSizeLimitError,
  PageCountLimitError,
  InvalidOperationError,
  MAX_FILE_SIZE_BYTES,
  MAX_TOTAL_PAGES,
};
export type { ProcessedOutput, ProgressCallback };

export class EncryptedDocxError extends PdfEngineError {
  constructor(filename?: string) {
    super(
      filename
        ? `"${filename}" is password-protected or encrypted. Please remove the password in Microsoft Word or LibreOffice before converting.`
        : "The selected Word document is password-protected or encrypted. Please remove the password before converting.",
      "ENCRYPTED_DOCX"
    );
    this.name = "EncryptedDocxError";
  }
}

export class CorruptedDocxError extends PdfEngineError {
  constructor(filename?: string, details?: string) {
    super(
      filename
        ? `"${filename}" appears to be corrupted or not a valid .docx archive.${details ? ` Details: ${details}` : ""}`
        : `The file appears to be corrupted or not a valid .docx archive.${details ? ` Details: ${details}` : ""}`,
      "CORRUPTED_DOCX"
    );
    this.name = "CorruptedDocxError";
  }
}

export class UnsupportedDocFormatError extends PdfEngineError {
  constructor(message: string) {
    super(message, "UNSUPPORTED_DOC_FORMAT");
    this.name = "UnsupportedDocFormatError";
  }
}

export interface PdfToWordInspection {
  filename: string;
  fileSizeBytes: number;
  pageCount: number;
  sampleTextChars: number;
  sampleImageCount: number;
  isLikelyScanned: boolean;
}

export interface PdfToWordOptions {
  preservePageBreaks?: boolean;
  detectTables?: boolean;
  includeImages?: boolean;
  outputFilename?: string;
}

export interface PdfToWordStats {
  pageCount: number;
  paragraphCount: number;
  headingCount: number;
  tableCount: number;
  imageCount: number;
  totalCharacters: number;
  isLikelyScanned: boolean;
  warnings: string[];
}

export interface PdfToWordResult {
  output: ProcessedOutput;
  stats: PdfToWordStats;
}

export interface WordToPdfPagePreview {
  pageNumber: number;
  widthPx: number;
  heightPx: number;
  previewDataUrl: string;
}

export interface WordToPdfInspection {
  filename: string;
  fileSizeBytes: number;
  pageCount: number;
  paragraphCount: number;
  tableCount: number;
  imageCount: number;
  previews: WordToPdfPagePreview[];
  warnings: string[];
}

export interface WordToPdfOptions {
  includeSearchableText?: boolean;
  qualityScale?: number;
  outputFilename?: string;
}

export interface WordToPdfStats {
  pageCount: number;
  paragraphCount: number;
  tableCount: number;
  imageCount: number;
  hasSearchableTextLayer: boolean;
  warnings: string[];
}

export interface WordToPdfResult {
  output: ProcessedOutput;
  stats: WordToPdfStats;
}
