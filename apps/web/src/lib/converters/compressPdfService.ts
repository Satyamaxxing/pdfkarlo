/**
 * Browser-Local PDF Compression & Optimization Engine
 *
 * Implements multi-stage real compression inside browser memory:
 * 1. Pre-compression document analysis (images, streams, metadata bloat, page count).
 * 2. In-place image XObject recompression & aspect-preserving downsampling
 *    for JPEG (/DCTDecode) and lossless raster (/FlateDecode RGB/Gray) streams
 *    via HTML5 Canvas / createImageBitmap — WITHOUT rasterizing vector text,
 *    fonts, hyperlinks, annotations, or outlines.
 * 3. Safe pruning of non-essential bloat (XMP /Metadata, /PieceInfo, page /Thumb)
 *    plus zlib deflation of uncompressed non-image streams and PDF Object Streams
 *    (`useObjectStreams: true`).
 * 4. Honest accounting: never fabricates savings if the output is larger or unchanged.
 */

import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  decodePDFRawStream,
} from "pdf-lib";
import { loadPdfSafely } from "@/lib/pdf/engine";
import {
  FileSizeLimitError,
  MAX_FILE_SIZE_BYTES,
  ProgressCallback,
} from "@/lib/pdf/types";

export type CompressQualityPreset = "low" | "recommended" | "high";
export type CompressSelectionMode = "light" | "recommended" | "strong" | "custom";

export interface CompressPresetConfig {
  id: CompressQualityPreset;
  mode: Exclude<CompressSelectionMode, "custom">;
  intensity: number;
  label: string;
  subtitle: string;
  jpegQuality: number;
  maxImageDim: number;
  minGainRatio: number;
  stripOptionalMetadata: boolean;
}

export const COMPRESS_MODE_ANCHORS: Record<Exclude<CompressSelectionMode, "custom">, number> = {
  light: 25,
  recommended: 55,
  strong: 85,
};

export const COMPRESS_PRESETS: Record<CompressQualityPreset, CompressPresetConfig> = {
  low: {
    id: "low",
    mode: "light",
    intensity: COMPRESS_MODE_ANCHORS.light,
    label: "Light Compression",
    subtitle: "Prioritize image quality • conservative optimization",
    jpegQuality: 0.86,
    maxImageDim: 2400,
    minGainRatio: 0.08,
    stripOptionalMetadata: false,
  },
  recommended: {
    id: "recommended",
    mode: "recommended",
    intensity: COMPRESS_MODE_ANCHORS.recommended,
    label: "Recommended Compression",
    subtitle: "Balance output size and sharp visual quality",
    jpegQuality: 0.72,
    maxImageDim: 1650,
    minGainRatio: 0.05,
    stripOptionalMetadata: true,
  },
  high: {
    id: "high",
    mode: "strong",
    intensity: COMPRESS_MODE_ANCHORS.strong,
    label: "Strong Compression",
    subtitle: "Smallest file size • image quality may decrease",
    jpegQuality: 0.50,
    maxImageDim: 1100,
    minGainRatio: 0.02,
    stripOptionalMetadata: true,
  },
};

export interface ResolvedCompressionSettings {
  intensity: number;
  mode: CompressSelectionMode;
  presetKey: CompressQualityPreset | "custom";
  levelLabel: string;
  qualityLabel: string;
  jpegQuality: number;
  maxImageDim: number;
  minGainRatio: number;
  stripOptionalMetadata: boolean;
}

const INTENSITY_ANCHOR_CURVE = [
  { intensity: 0, jpegQuality: 0.92, maxImageDim: 2800, minGainRatio: 0.10 },
  { intensity: 25, jpegQuality: 0.86, maxImageDim: 2400, minGainRatio: 0.08 },
  { intensity: 55, jpegQuality: 0.72, maxImageDim: 1650, minGainRatio: 0.05 },
  { intensity: 85, jpegQuality: 0.50, maxImageDim: 1100, minGainRatio: 0.02 },
  { intensity: 100, jpegQuality: 0.38, maxImageDim: 850, minGainRatio: 0.01 },
] as const;

export function formatCompressionBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(Math.abs(bytes)) / Math.log(k));
  const clampedIdx = Math.max(0, Math.min(sizes.length - 1, i));
  return `${parseFloat((bytes / Math.pow(k, clampedIdx)).toFixed(2))} ${sizes[clampedIdx]}`;
}

export function getPresetForMode(mode: Exclude<CompressSelectionMode, "custom">): CompressPresetConfig {
  if (mode === "light") return COMPRESS_PRESETS.low;
  if (mode === "strong") return COMPRESS_PRESETS.high;
  return COMPRESS_PRESETS.recommended;
}

/**
 * Maps preset names or a continuous 0–100 slider intensity to concrete engine parameters.
 */
export function resolveCompressionSettings(
  input: CompressQualityPreset | Exclude<CompressSelectionMode, "custom"> | number | { intensity: number; mode?: CompressSelectionMode } = "recommended"
): ResolvedCompressionSettings {
  let rawIntensity: number;
  let explicitMode: CompressSelectionMode | undefined;

  if (typeof input === "number") {
    rawIntensity = input;
  } else if (typeof input === "object" && input !== null) {
    rawIntensity = input.intensity;
    explicitMode = input.mode;
  } else if (input === "low" || input === "light") {
    rawIntensity = COMPRESS_MODE_ANCHORS.light;
    explicitMode = "light";
  } else if (input === "high" || input === "strong") {
    rawIntensity = COMPRESS_MODE_ANCHORS.strong;
    explicitMode = "strong";
  } else {
    rawIntensity = COMPRESS_MODE_ANCHORS.recommended;
    explicitMode = "recommended";
  }

  const intensity = Math.max(0, Math.min(100, Math.round(rawIntensity)));

  let mode: CompressSelectionMode;
  if (explicitMode && explicitMode !== "custom") {
    mode = explicitMode;
  } else if (intensity === COMPRESS_MODE_ANCHORS.light) {
    mode = "light";
  } else if (intensity === COMPRESS_MODE_ANCHORS.recommended) {
    mode = "recommended";
  } else if (intensity === COMPRESS_MODE_ANCHORS.strong) {
    mode = "strong";
  } else {
    mode = "custom";
  }

  let jpegQuality: number = INTENSITY_ANCHOR_CURVE[INTENSITY_ANCHOR_CURVE.length - 1].jpegQuality;
  let maxImageDim: number = INTENSITY_ANCHOR_CURVE[INTENSITY_ANCHOR_CURVE.length - 1].maxImageDim;
  let minGainRatio: number = INTENSITY_ANCHOR_CURVE[INTENSITY_ANCHOR_CURVE.length - 1].minGainRatio;

  for (let i = 0; i < INTENSITY_ANCHOR_CURVE.length - 1; i++) {
    const a = INTENSITY_ANCHOR_CURVE[i];
    const b = INTENSITY_ANCHOR_CURVE[i + 1];
    if (intensity >= a.intensity && intensity <= b.intensity) {
      const t = (intensity - a.intensity) / (b.intensity - a.intensity);
      jpegQuality = Math.round((a.jpegQuality + (b.jpegQuality - a.jpegQuality) * t) * 100) / 100;
      maxImageDim = Math.round((a.maxImageDim + (b.maxImageDim - a.maxImageDim) * t) / 10) * 10;
      minGainRatio = Math.round((a.minGainRatio + (b.minGainRatio - a.minGainRatio) * t) * 1000) / 1000;
      break;
    }
  }

  const stripOptionalMetadata = intensity >= 40;
  const presetKey: CompressQualityPreset | "custom" =
    mode === "light" ? "low" : mode === "recommended" ? "recommended" : mode === "strong" ? "high" : "custom";

  const levelLabel =
    mode === "light"
      ? `Light (${intensity}/100)`
      : mode === "recommended"
      ? `Recommended (${intensity}/100)`
      : mode === "strong"
      ? `Strong (${intensity}/100)`
      : `Custom (${intensity}/100)`;

  const qualityLabel =
    intensity <= 30
      ? "Very High Detail"
      : intensity <= 48
      ? "High Visual Quality"
      : intensity <= 68
      ? "Balanced Quality & Size"
      : intensity <= 86
      ? "Compact (Moderate Detail Loss)"
      : "Maximum Savings (Noticeable Compression)";

  return {
    intensity,
    mode,
    presetKey,
    levelLabel,
    qualityLabel,
    jpegQuality,
    maxImageDim,
    minGainRatio,
    stripOptionalMetadata,
  };
}

export interface CompressionEstimate {
  originalBytes: number;
  minEstimatedBytes: number;
  maxEstimatedBytes: number;
  minReductionPercent: number;
  maxReductionPercent: number;
  isModestExpectation: boolean;
  confidenceNote: string;
}

/**
 * Estimates a realistic byte range using analyzed stream composition rather than
 * subtracting slider percentage blindly from file size.
 */
export function estimateCompressionRange(
  analysis: PdfCompressionAnalysis | null,
  settings: ResolvedCompressionSettings
): CompressionEstimate | null {
  if (!analysis || analysis.fileSizeBytes <= 0) return null;

  const orig = analysis.fileSizeBytes;
  const flateBytes = analysis.recompressibleFlateBytes;
  const jpegBytes = analysis.recompressibleJpegBytes;
  const bloatBytes = analysis.metadataBloatBytes;
  const rawStreamBytes = analysis.uncompressedNonImageBytes;
  const optimizableImageBytes = flateBytes + jpegBytes;
  const protectedBaseBytes = Math.max(0, orig - optimizableImageBytes - bloatBytes - rawStreamBytes);

  const hasOptimizableImages = analysis.recompressibleImageCount > 0 && optimizableImageBytes > 0;
  const hasMetadataOrRawSavings =
    (settings.stripOptionalMetadata && bloatBytes >= 1024) || rawStreamBytes >= 1024;

  if (!hasOptimizableImages && !hasMetadataOrRawSavings) {
    // Mostly vector text or pre-compressed streams: never promise major reduction
    const minOut = Math.max(512, Math.round(orig * 0.94));
    const maxOut = orig;
    return {
      originalBytes: orig,
      minEstimatedBytes: minOut,
      maxEstimatedBytes: maxOut,
      minReductionPercent: 0,
      maxReductionPercent: Math.min(6, Math.round(((orig - minOut) / orig) * 100)),
      isModestExpectation: true,
      confidenceNote:
        "No heavy optimizable raster images detected. Vector text and pre-compressed fonts stay untouched, so size change will likely be minimal (0–6% est.).",
    };
  }

  // Normalized intensity 0..1 drives conservative retention bounds per stream type
  const norm = settings.intensity / 100;

  // Lossless/Flate bitmaps typically drop sharply when converted to JPEG; higher dim caps retain slightly more
  const flateRetainLow = 0.08 + (1 - norm) * 0.14;
  const flateRetainHigh = 0.18 + (1 - norm) * 0.24;

  // Existing JPEGs shrink moderately depending on whether their dimensions/quality exceed target
  const jpegRetainLow = Math.min(0.95, 0.24 + (1 - norm) * 0.56);
  const jpegRetainHigh = Math.min(1.0, 0.52 + (1 - norm) * 0.44);

  const retainedBloatLow = settings.stripOptionalMetadata ? 0 : bloatBytes;
  const retainedBloatHigh = settings.stripOptionalMetadata ? Math.round(bloatBytes * 0.1) : bloatBytes;

  const retainedRawLow = Math.round(rawStreamBytes * 0.32);
  const retainedRawHigh = Math.round(rawStreamBytes * 0.58);

  // Small PDF structural variance from rebuilding object streams (+/- ~1.5%)
  const minOut = Math.min(
    orig,
    Math.max(
      512,
      Math.round(
        protectedBaseBytes * 0.96 +
          flateBytes * flateRetainLow +
          jpegBytes * jpegRetainLow +
          retainedBloatLow +
          retainedRawLow
      )
    )
  );
  const maxOut = Math.min(
    orig,
    Math.max(
      minOut,
      Math.round(
        protectedBaseBytes +
          flateBytes * flateRetainHigh +
          jpegBytes * jpegRetainHigh +
          retainedBloatHigh +
          retainedRawHigh
      )
    )
  );

  const maxReductionPercent = Math.max(0, Math.round(((orig - minOut) / orig) * 100));
  const minReductionPercent = Math.max(0, Math.min(maxReductionPercent, Math.round(((orig - maxOut) / orig) * 100)));
  const isModestExpectation = !hasOptimizableImages && maxReductionPercent < 12;

  return {
    originalBytes: orig,
    minEstimatedBytes: minOut,
    maxEstimatedBytes: maxOut,
    minReductionPercent,
    maxReductionPercent,
    isModestExpectation,
    confidenceNote: hasOptimizableImages
      ? "Approximate range estimated from scanned image streams and metadata bloat. Actual savings depend on source image compressibility and PDF structure."
      : "Estimated from removable metadata bloat and object stream compaction; embedded vector text and links remain untouched.",
  };
}

export interface PdfCompressionAnalysis {
  filename: string;
  fileSizeBytes: number;
  pageCount: number;
  totalImageCount: number;
  recompressibleImageCount: number;
  totalImageStreamBytes: number;
  recompressibleJpegBytes: number;
  recompressibleFlateBytes: number;
  uncompressedNonImageBytes: number;
  metadataBloatBytes: number;
  compressibilityLabel: "High Potential" | "Moderate Potential" | "Already Compact";
  analysisSummary: string;
}

export interface PdfCompressionResult {
  id: string;
  blob: Blob;
  filename: string;
  originalSizeBytes: number;
  compressedSizeBytes: number;
  /** Positive when smaller, negative when larger, 0 when identical */
  savedBytes: number;
  /** Positive = percentage reduced (e.g. 42.5), negative = percentage larger */
  reductionPercent: number;
  isSmaller: boolean;
  pageCount: number;
  preset: CompressQualityPreset | "custom";
  mode: CompressSelectionMode;
  intensity: number;
  levelLabel: string;
  effectiveSettings: {
    jpegQuality: number;
    maxImageDim: number;
    stripOptionalMetadata: boolean;
  };
  imagesOptimized: number;
  imagesInspected: number;
  metadataTrimmedBytes: number;
  streamsDeflated: number;
  notices: string[];
}

function getFilterNames(pdfDoc: PDFDocument, dict: PDFDict): string[] {
  const f = pdfDoc.context.lookup(dict.get(PDFName.of("Filter")));
  if (f instanceof PDFName) {
    return [f.asString()];
  }
  if (f instanceof PDFArray) {
    const out: string[] = [];
    for (let i = 0; i < f.size(); i++) {
      const item = pdfDoc.context.lookup(f.get(i));
      if (item instanceof PDFName) out.push(item.asString());
    }
    return out;
  }
  return [];
}

function resolveColorSpaceComponents(pdfDoc: PDFDocument, dict: PDFDict): 1 | 3 | null {
  const cs = pdfDoc.context.lookup(dict.get(PDFName.of("ColorSpace")));
  if (cs instanceof PDFName) {
    const name = cs.asString();
    if (name === "/DeviceRGB") return 3;
    if (name === "/DeviceGray") return 1;
    return null;
  }
  if (cs instanceof PDFArray && cs.size() >= 2) {
    const csType = pdfDoc.context.lookup(cs.get(0));
    if (csType instanceof PDFName && csType.asString() === "/ICCBased") {
      const profile = pdfDoc.context.lookup(cs.get(1));
      if (profile instanceof PDFRawStream) {
        const nObj = pdfDoc.context.lookup(profile.dict.get(PDFName.of("N")));
        if (nObj instanceof PDFNumber) {
          const n = nObj.asNumber();
          if (n === 3) return 3;
          if (n === 1) return 1;
        }
      }
    }
  }
  return null;
}

function isImageCandidate(
  pdfDoc: PDFDocument,
  raw: PDFRawStream
): {
  eligible: boolean;
  filterKind: "jpeg" | "flate" | "other";
  width: number;
  height: number;
  components: 1 | 3 | null;
  hasSMask: boolean;
} {
  const dict = raw.dict;
  const subtype = pdfDoc.context.lookup(dict.get(PDFName.of("Subtype")));
  if (!(subtype instanceof PDFName) || subtype.asString() !== "/Image") {
    return { eligible: false, filterKind: "other", width: 0, height: 0, components: null, hasSMask: false };
  }

  const wObj = pdfDoc.context.lookup(dict.get(PDFName.of("Width")));
  const hObj = pdfDoc.context.lookup(dict.get(PDFName.of("Height")));
  const width = wObj instanceof PDFNumber ? wObj.asNumber() : 0;
  const height = hObj instanceof PDFNumber ? hObj.asNumber() : 0;
  const filters = getFilterNames(pdfDoc, dict);
  const components = resolveColorSpaceComponents(pdfDoc, dict);
  const hasSMask = dict.has(PDFName.of("SMask"));

  if (
    width <= 0 ||
    height <= 0 ||
    raw.contents.byteLength < 6144 ||
    (width < 48 && height < 48) ||
    dict.has(PDFName.of("ImageMask")) ||
    dict.has(PDFName.of("Mask")) ||
    dict.has(PDFName.of("Decode")) ||
    !components
  ) {
    return { eligible: false, filterKind: "other", width, height, components, hasSMask };
  }

  const bpcObj = pdfDoc.context.lookup(dict.get(PDFName.of("BitsPerComponent")));
  const bpc = bpcObj instanceof PDFNumber ? bpcObj.asNumber() : 8;
  if (bpc !== 8) {
    return { eligible: false, filterKind: "other", width, height, components, hasSMask };
  }

  if (filters.length === 1 && filters[0] === "/DCTDecode") {
    return { eligible: true, filterKind: "jpeg", width, height, components, hasSMask };
  }
  if (filters.length === 0 || (filters.length === 1 && filters[0] === "/FlateDecode")) {
    return { eligible: true, filterKind: "flate", width, height, components, hasSMask };
  }
  return { eligible: false, filterKind: "other", width, height, components, hasSMask };
}

async function decodeJpegBitmap(jpegBytes: Uint8Array): Promise<ImageBitmap | HTMLImageElement | null> {
  const safeCopy = new Uint8Array(jpegBytes.byteLength);
  safeCopy.set(jpegBytes);
  const blob = new Blob([safeCopy], { type: "image/jpeg" });

  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(blob);
    } catch {
      return null;
    }
  }

  const url = URL.createObjectURL(blob);
  try {
    return await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new window.Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function deflateZlibWeb(rawBytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === "undefined") return null;
  try {
    const cs = new CompressionStream("deflate");
    const writer = cs.writable.getWriter();
    const copy = new Uint8Array(rawBytes.byteLength);
    copy.set(rawBytes);
    writer.write(copy);
    writer.close();
    const resBuf = await new Response(cs.readable).arrayBuffer();
    return new Uint8Array(resBuf);
  } catch {
    return null;
  }
}

async function canvasEncodeJpeg(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Uint8Array | null> {
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b), "image/jpeg", quality);
  });
  if (!blob) return null;
  return new Uint8Array(await blob.arrayBuffer());
}

export class CompressPdfService {
  /**
   * Inspects document streams, image XObjects, and metadata bloat before compressing.
   */
  public static async analyze(
    file: File,
    existingBuffer?: ArrayBuffer
  ): Promise<PdfCompressionAnalysis> {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new FileSizeLimitError(file.name, file.size, MAX_FILE_SIZE_BYTES);
    }

    const buffer = existingBuffer ?? (await file.arrayBuffer());
    const pdfDoc = await loadPdfSafely(buffer, file.name);
    const pageCount = pdfDoc.getPageCount();

    let totalImageCount = 0;
    let recompressibleImageCount = 0;
    let totalImageStreamBytes = 0;
    let recompressibleJpegBytes = 0;
    let recompressibleFlateBytes = 0;
    let uncompressedNonImageBytes = 0;
    let metadataBloatBytes = 0;

    // Check catalog XMP / Metadata & PieceInfo
    const metaRef = pdfDoc.catalog.get(PDFName.of("Metadata"));
    if (metaRef) {
      const metaObj = pdfDoc.context.lookup(metaRef);
      if (metaObj instanceof PDFRawStream) {
        metadataBloatBytes += metaObj.contents.byteLength;
      }
    }
    for (const page of pdfDoc.getPages()) {
      const thumbRef = page.node.get(PDFName.of("Thumb"));
      if (thumbRef) {
        const thumbObj = pdfDoc.context.lookup(thumbRef);
        if (thumbObj instanceof PDFRawStream) {
          metadataBloatBytes += thumbObj.contents.byteLength;
        }
      }
    }

    for (const [, obj] of pdfDoc.context.enumerateIndirectObjects()) {
      if (!(obj instanceof PDFRawStream)) continue;
      const subtype = pdfDoc.context.lookup(obj.dict.get(PDFName.of("Subtype")));
      if (subtype instanceof PDFName && subtype.asString() === "/Image") {
        totalImageCount++;
        totalImageStreamBytes += obj.contents.byteLength;
        const cand = isImageCandidate(pdfDoc, obj);
        if (cand.eligible) {
          recompressibleImageCount++;
          if (cand.filterKind === "jpeg") {
            recompressibleJpegBytes += obj.contents.byteLength;
          } else if (cand.filterKind === "flate") {
            recompressibleFlateBytes += obj.contents.byteLength;
          }
        }
      } else {
        const filters = getFilterNames(pdfDoc, obj.dict);
        if (filters.length === 0 && obj.contents.byteLength > 512) {
          uncompressedNonImageBytes += obj.contents.byteLength;
        }
      }
    }

    const imageShare = file.size > 0 ? (totalImageStreamBytes + metadataBloatBytes) / file.size : 0;
    let compressibilityLabel: PdfCompressionAnalysis["compressibilityLabel"] = "Already Compact";
    let analysisSummary =
      "This PDF contains mostly vector text or pre-compressed streams. Optimization preserves sharp text & links, so size reduction may be modest.";

    if (recompressibleImageCount > 0 && imageShare >= 0.35) {
      compressibilityLabel = "High Potential";
      analysisSummary = `Detected ${recompressibleImageCount} compressible embedded ${
        recompressibleImageCount === 1 ? "image" : "images"
      } accounting for ${Math.round(imageShare * 100)}% of the document size. Text, vectors, links, and annotations stay intact.`;
    } else if (recompressibleImageCount > 0 || metadataBloatBytes > 16384) {
      compressibilityLabel = "Moderate Potential";
      analysisSummary = `Detected ${totalImageCount} embedded ${
        totalImageCount === 1 ? "image" : "images"
      } and document structures eligible for optimization while preserving searchable text and links.`;
    }

    return {
      filename: file.name,
      fileSizeBytes: file.size,
      pageCount,
      totalImageCount,
      recompressibleImageCount,
      totalImageStreamBytes,
      recompressibleJpegBytes,
      recompressibleFlateBytes,
      uncompressedNonImageBytes,
      metadataBloatBytes,
      compressibilityLabel,
      analysisSummary,
    };
  }

  /**
   * Compresses the PDF locally using image XObject recompression/downsampling,
   * safe metadata/thumbnail pruning, unfiltered stream deflation, and PDF object streams.
   */
  public static async compress(
    file: File,
    presetOrIntensity:
      | CompressQualityPreset
      | Exclude<CompressSelectionMode, "custom">
      | number
      | { intensity: number; mode?: CompressSelectionMode } = "recommended",
    onProgress?: ProgressCallback
  ): Promise<PdfCompressionResult> {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new FileSizeLimitError(file.name, file.size, MAX_FILE_SIZE_BYTES);
    }

    const preset = resolveCompressionSettings(presetOrIntensity);
    onProgress?.(5, "Validating and loading PDF structure...");

    const inputBuffer = await file.arrayBuffer();
    const originalSizeBytes = inputBuffer.byteLength;
    const pdfDoc = await loadPdfSafely(inputBuffer, file.name);
    const pageCount = pdfDoc.getPageCount();

    const notices: string[] = [];
    let metadataTrimmedBytes = 0;

    // 1. Prune non-essential bloat when configured (keeps bookmarks/outlines, links, annotations intact)
    if (preset.stripOptionalMetadata) {
      onProgress?.(12, "Removing bloated XMP metadata and embedded thumbnails...");
      const metaRef = pdfDoc.catalog.get(PDFName.of("Metadata"));
      if (metaRef) {
        const metaObj = pdfDoc.context.lookup(metaRef);
        if (metaObj instanceof PDFRawStream) {
          metadataTrimmedBytes += metaObj.contents.byteLength;
        }
        pdfDoc.catalog.delete(PDFName.of("Metadata"));
      }
      if (pdfDoc.catalog.has(PDFName.of("PieceInfo"))) {
        pdfDoc.catalog.delete(PDFName.of("PieceInfo"));
      }
      for (const page of pdfDoc.getPages()) {
        const thumbRef = page.node.get(PDFName.of("Thumb"));
        if (thumbRef) {
          const thumbObj = pdfDoc.context.lookup(thumbRef);
          if (thumbObj instanceof PDFRawStream) {
            metadataTrimmedBytes += thumbObj.contents.byteLength;
          }
          page.node.delete(PDFName.of("Thumb"));
        }
        if (page.node.has(PDFName.of("PieceInfo"))) {
          page.node.delete(PDFName.of("PieceInfo"));
        }
      }
    }

    // 2. Collect eligible image XObjects & uncompressed non-image streams
    const imageTargets: Array<{
      ref: PDFRef;
      stream: PDFRawStream;
      filterKind: "jpeg" | "flate";
      width: number;
      height: number;
      components: 1 | 3;
      hasSMask: boolean;
    }> = [];
    const rawNonImageTargets: Array<{ ref: PDFRef; stream: PDFRawStream }> = [];
    let totalImageXObjects = 0;

    for (const [ref, obj] of pdfDoc.context.enumerateIndirectObjects()) {
      if (!(obj instanceof PDFRawStream)) continue;
      const subtype = pdfDoc.context.lookup(obj.dict.get(PDFName.of("Subtype")));
      if (subtype instanceof PDFName && subtype.asString() === "/Image") {
        totalImageXObjects++;
        const cand = isImageCandidate(pdfDoc, obj);
        if (
          cand.eligible &&
          cand.components &&
          (cand.filterKind === "jpeg" || cand.filterKind === "flate")
        ) {
          imageTargets.push({
            ref,
            stream: obj,
            filterKind: cand.filterKind,
            width: cand.width,
            height: cand.height,
            components: cand.components,
            hasSMask: cand.hasSMask,
          });
        }
      } else {
        const filters = getFilterNames(pdfDoc, obj.dict);
        if (filters.length === 0 && obj.contents.byteLength > 512) {
          rawNonImageTargets.push({ ref, stream: obj });
        }
      }
    }

    // 3. Recompress & downsample image XObjects via reusable HTML5 Canvases
    let imagesOptimized = 0;
    const dstCanvas = document.createElement("canvas");
    const dstCtx = dstCanvas.getContext("2d", { alpha: false });
    const srcCanvas = document.createElement("canvas");
    const srcCtx = srcCanvas.getContext("2d", { alpha: false });

    try {
      if (dstCtx) {
        for (let i = 0; i < imageTargets.length; i++) {
          const t = imageTargets[i];
          const pct = 18 + Math.round(((i + 0.5) / Math.max(1, imageTargets.length)) * 62);
          onProgress?.(pct, `Optimizing embedded image ${i + 1} of ${imageTargets.length}...`);

          // If an image has an alpha SMask, keep exact width x height so soft alpha mask coordinates match 1:1
          const scale = t.hasSMask
            ? 1
            : Math.min(1, preset.maxImageDim / Math.max(t.width, t.height));
          const targetW = Math.max(1, Math.round(t.width * scale));
          const targetH = Math.max(1, Math.round(t.height * scale));

          let reencoded: Uint8Array | null = null;

          if (t.filterKind === "jpeg") {
            const bitmap = await decodeJpegBitmap(t.stream.contents);
            if (!bitmap) continue;
            try {
              dstCanvas.width = targetW;
              dstCanvas.height = targetH;
              dstCtx.fillStyle = "#ffffff";
              dstCtx.fillRect(0, 0, targetW, targetH);
              dstCtx.drawImage(bitmap, 0, 0, targetW, targetH);
              reencoded = await canvasEncodeJpeg(dstCanvas, preset.jpegQuality);
            } finally {
              if ("close" in bitmap && typeof bitmap.close === "function") {
                bitmap.close();
              }
            }
          } else if (t.filterKind === "flate" && srcCtx) {
            try {
              const decoded = decodePDFRawStream(t.stream).decode();
              const expectedBytes = t.width * t.height * t.components;
              if (decoded.byteLength !== expectedBytes) {
                continue;
              }
              srcCanvas.width = t.width;
              srcCanvas.height = t.height;
              const imgData = srcCtx.createImageData(t.width, t.height);
              const outPx = imgData.data;
              const pixelCount = t.width * t.height;

              if (t.components === 3) {
                for (let p = 0, s = 0, d = 0; p < pixelCount; p++, s += 3, d += 4) {
                  outPx[d] = decoded[s];
                  outPx[d + 1] = decoded[s + 1];
                  outPx[d + 2] = decoded[s + 2];
                  outPx[d + 3] = 255;
                }
              } else {
                for (let p = 0, d = 0; p < pixelCount; p++, d += 4) {
                  const gray = decoded[p];
                  outPx[d] = gray;
                  outPx[d + 1] = gray;
                  outPx[d + 2] = gray;
                  outPx[d + 3] = 255;
                }
              }
              srcCtx.putImageData(imgData, 0, 0);

              dstCanvas.width = targetW;
              dstCanvas.height = targetH;
              dstCtx.fillStyle = "#ffffff";
              dstCtx.fillRect(0, 0, targetW, targetH);
              dstCtx.drawImage(srcCanvas, 0, 0, targetW, targetH);
              reencoded = await canvasEncodeJpeg(dstCanvas, preset.jpegQuality);
            } catch {
              // Skip incompatible filter/predictor streams safely
              continue;
            }
          }

          if (
            reencoded &&
            reencoded.byteLength < t.stream.contents.byteLength * (1 - preset.minGainRatio)
          ) {
            const newDict = pdfDoc.context.obj({
              Type: "XObject",
              Subtype: "Image",
              Width: targetW,
              Height: targetH,
              ColorSpace: t.components === 1 ? "DeviceGray" : "DeviceRGB",
              BitsPerComponent: 8,
              Filter: "DCTDecode",
              Length: reencoded.byteLength,
            });
            const smaskRef = t.stream.dict.get(PDFName.of("SMask"));
            if (smaskRef) {
              newDict.set(PDFName.of("SMask"), smaskRef);
            }
            pdfDoc.context.assign(t.ref, PDFRawStream.of(newDict, reencoded));
            imagesOptimized++;
          }

          await new Promise((r) => setTimeout(r, 0));
        }
      }
    } finally {
      dstCanvas.width = 0;
      dstCanvas.height = 0;
      srcCanvas.width = 0;
      srcCanvas.height = 0;
    }

    // 4. Compress any uncompressed non-image streams (content streams, metadata)
    let streamsDeflated = 0;
    onProgress?.(84, "Compacting PDF object streams and cross-reference tables...");
    for (const s of rawNonImageTargets) {
      const compressed = await deflateZlibWeb(s.stream.contents);
      if (compressed && compressed.byteLength < s.stream.contents.byteLength * 0.92) {
        const clonedDict = s.stream.dict.clone(pdfDoc.context);
        clonedDict.set(PDFName.of("Filter"), PDFName.of("FlateDecode"));
        clonedDict.set(PDFName.of("Length"), PDFNumber.of(compressed.byteLength));
        pdfDoc.context.assign(s.ref, PDFRawStream.of(clonedDict, compressed));
        streamsDeflated++;
      }
    }

    onProgress?.(94, "Finalizing compressed PDF...");
    const outBytes = await pdfDoc.save({ useObjectStreams: true });
    const compressedSizeBytes = outBytes.byteLength;
    const savedBytes = originalSizeBytes - compressedSizeBytes;
    const reductionPercent =
      originalSizeBytes > 0 ? Math.round((savedBytes / originalSizeBytes) * 1000) / 10 : 0;
    const isSmaller = compressedSizeBytes < originalSizeBytes;

    if (!isSmaller) {
      notices.push(
        "This PDF is already tightly compressed (likely mostly vector text, subset fonts, or already optimized streams). Lossy page rasterization was avoided to keep your text sharp and searchable."
      );
    } else if (totalImageXObjects > 0 && imagesOptimized === 0) {
      notices.push(
        "Savings came from metadata cleanup and PDF object stream compaction; embedded images were already as small as or smaller than re-encoded targets."
      );
    }

    onProgress?.(100, "Optimization complete!");
    const baseName = file.name.replace(/\.pdf$/i, "") || "document";
    const outName = `${baseName}_compressed.pdf`;
    const blobBytes = new Uint8Array(compressedSizeBytes);
    blobBytes.set(outBytes);
    const blob = new Blob([blobBytes], { type: "application/pdf" });

    return {
      id: `compress-${Date.now()}`,
      blob,
      filename: outName,
      originalSizeBytes,
      compressedSizeBytes,
      savedBytes,
      reductionPercent,
      isSmaller,
      pageCount,
      preset: preset.presetKey,
      mode: preset.mode,
      intensity: preset.intensity,
      levelLabel: preset.levelLabel,
      effectiveSettings: {
        jpegQuality: preset.jpegQuality,
        maxImageDim: preset.maxImageDim,
        stripOptionalMetadata: preset.stripOptionalMetadata,
      },
      imagesOptimized,
      imagesInspected: totalImageXObjects,
      metadataTrimmedBytes,
      streamsDeflated,
      notices,
    };
  }
}
