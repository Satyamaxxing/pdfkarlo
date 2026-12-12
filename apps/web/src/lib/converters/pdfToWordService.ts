// Client-side PDF-to-Word (.docx) conversion service.
/**
 * Client-Side PDF to Word (.pdf -> .docx) Conversion Engine
 *
 * Runs 100% locally in the browser using:
 * - pdf-lib: binary header, encryption, and structural safety validation
 * - pdfjs-dist (local Web Worker): text layout, font descriptors, vector lines/rects, and image extraction
 * - docx: OOXML (.docx) generation with sections, headings, styled runs, tables, and embedded images
 */

import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { loadPdfSafely } from "@/lib/pdf/engine";
import {
  MAX_FILE_SIZE_BYTES,
  FileSizeLimitError,
  UnsupportedDocFormatError,
  ProgressCallback,
  PdfToWordInspection,
  PdfToWordOptions,
  PdfToWordResult,
  PdfToWordStats,
} from "./types";

let pdfjsModule: typeof import("pdfjs-dist") | null = null;
let workerConfigured = false;

async function getPdfJs(): Promise<typeof import("pdfjs-dist")> {
  if (!pdfjsModule) {
    pdfjsModule = await import("pdfjs-dist");
  }
  if (!workerConfigured && typeof window !== "undefined") {
    pdfjsModule.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    workerConfigured = true;
  }
  return pdfjsModule;
}

const PT_TO_TWIPS = 20;
const PT_TO_PX_96 = 96 / 72;

interface TextSpan {
  text: string;
  x: number;
  top: number;
  width: number;
  height: number;
  fontSize: number;
  fontName: string;
  fontFamily: string;
  bold: boolean;
  italic: boolean;
  mono: boolean;
  colorHex: string | null;
}

interface TextLine {
  top: number;
  bottom: number;
  xMin: number;
  xMax: number;
  fontSize: number;
  spans: TextSpan[];
}

interface HSegment {
  y: number;
  x1: number;
  x2: number;
}

interface VSegment {
  x: number;
  y1: number;
  y2: number;
}

interface FillRect {
  x: number;
  top: number;
  width: number;
  height: number;
  fillHex: string;
}

interface ExtractedImage {
  x: number;
  top: number;
  widthPt: number;
  heightPt: number;
  pixelWidth: number;
  pixelHeight: number;
  imageType: "png" | "jpg";
  bytes: Uint8Array;
}

interface ColorSample {
  x: number;
  top: number;
  hex: string;
}

interface ExtractedTableCell {
  spans: TextSpan[];
  fillHex: string | null;
}

interface ExtractedTableBlock {
  kind: "table";
  top: number;
  bottom: number;
  colWidthsPt: number[];
  hasBorders: boolean;
  rows: ExtractedTableCell[][];
}

interface ExtractedParagraphBlock {
  kind: "paragraph";
  top: number;
  bottom: number;
  lines: TextLine[];
}

interface ExtractedImageBlock {
  kind: "image";
  top: number;
  bottom: number;
  image: ExtractedImage;
}

type PageBlock = ExtractedTableBlock | ExtractedParagraphBlock | ExtractedImageBlock;

interface PageExtraction {
  pageNumber: number;
  widthPt: number;
  heightPt: number;
  spans: TextSpan[];
  hSegments: HSegment[];
  vSegments: VSegment[];
  fillRects: FillRect[];
  images: ExtractedImage[];
  hadImageOps: boolean;
}

function multiplyMatrices(m1: number[], m2: number[]): number[] {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}

function transformPoint(m: number[], x: number, y: number): [number, number] {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

function toHexByte(n: number): string {
  const clamped = Math.max(0, Math.min(255, Math.round(n)));
  return clamped.toString(16).padStart(2, "0").toUpperCase();
}

function parseRgbArgsToHex(args: unknown[]): string | null {
  if (!args || args.length === 0) return null;
  if (typeof args[0] === "string") {
    const s = args[0].trim();
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.slice(1).toUpperCase();
    const rgbMatch = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (rgbMatch) {
      return (
        toHexByte(Number(rgbMatch[1])) +
        toHexByte(Number(rgbMatch[2])) +
        toHexByte(Number(rgbMatch[3]))
      );
    }
    return null;
  }
  if (args.length >= 3 && typeof args[0] === "number" && typeof args[1] === "number" && typeof args[2] === "number") {
    const r = args[0] <= 1 && args[1] <= 1 && args[2] <= 1 ? args[0] * 255 : args[0];
    const g = args[0] <= 1 && args[1] <= 1 && args[2] <= 1 ? args[1] * 255 : args[1];
    const b = args[0] <= 1 && args[1] <= 1 && args[2] <= 1 ? args[2] * 255 : args[2];
    return toHexByte(r) + toHexByte(g) + toHexByte(b);
  }
  return null;
}

function parseGrayArgsToHex(args: unknown[]): string | null {
  if (!args || typeof args[0] !== "number") return null;
  const g = args[0] <= 1 ? args[0] * 255 : args[0];
  const hex = toHexByte(g);
  return hex + hex + hex;
}

function parseCmykArgsToHex(args: unknown[]): string | null {
  if (!args || args.length < 4) return null;
  const c = Number(args[0]);
  const m = Number(args[1]);
  const y = Number(args[2]);
  const k = Number(args[3]);
  if ([c, m, y, k].some((v) => Number.isNaN(v))) return null;
  const r = 255 * (1 - c) * (1 - k);
  const g = 255 * (1 - m) * (1 - k);
  const b = 255 * (1 - y) * (1 - k);
  return toHexByte(r) + toHexByte(g) + toHexByte(b);
}

function isNearWhite(hex: string | null): boolean {
  if (!hex || hex.length !== 6) return false;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return r >= 248 && g >= 248 && b >= 248;
}

function isNearBlack(hex: string | null): boolean {
  if (!hex || hex.length !== 6) return true;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return r <= 28 && g <= 28 && b <= 28;
}

async function resolvePdfObj(
  objs: { has: (id: string) => boolean; get: (id: string, cb?: (d: unknown) => void) => unknown },
  objId: string
): Promise<unknown> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 1500);
    try {
      if (objs.has(objId)) {
        clearTimeout(timer);
        resolve(objs.get(objId));
      } else {
        objs.get(objId, (data: unknown) => {
          clearTimeout(timer);
          resolve(data);
        });
      }
    } catch {
      clearTimeout(timer);
      resolve(null);
    }
  });
}

const MAX_EXTRACTED_IMAGE_DIM = 2000;

async function imageDataToEncodedBytes(
  imgData: unknown
): Promise<{ bytes: Uint8Array; imageType: "png" | "jpg"; pixelWidth: number; pixelHeight: number } | null> {
  if (!imgData || typeof imgData !== "object") return null;
  const obj = imgData as {
    width?: number;
    height?: number;
    kind?: number;
    data?: Uint8ClampedArray | Uint8Array;
    bitmap?: ImageBitmap;
  };
  const width = obj.width || obj.bitmap?.width || 0;
  const height = obj.height || obj.bitmap?.height || 0;
  if (width < 5 || height < 5) return null;
  if (typeof document === "undefined") return null;

  // Bound oversized scan images so a single PDF image canvas doesn't allocate 100+ MB
  const longest = Math.max(width, height);
  const downscale = longest > MAX_EXTRACTED_IMAGE_DIM ? MAX_EXTRACTED_IMAGE_DIM / longest : 1;
  const targetW = Math.max(5, Math.round(width * downscale));
  const targetH = Math.max(5, Math.round(height * downscale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  let hasTransparency = false;

  try {
    if (obj.bitmap) {
      ctx.drawImage(obj.bitmap, 0, 0, targetW, targetH);
    } else if (typeof HTMLElement !== "undefined" && imgData instanceof HTMLElement) {
      ctx.drawImage(imgData as unknown as CanvasImageSource, 0, 0, targetW, targetH);
    } else if (obj.data && obj.data.length > 0) {
      const rgba = new Uint8ClampedArray(width * height * 4);
      const src = obj.data;
      const expectedRgba = width * height * 4;
      const expectedRgb = width * height * 3;
      const expectedGray8 = width * height;

      if (src.length === expectedRgba) {
        rgba.set(src);
        for (let a = 3; a < expectedRgba; a += 16) {
          if (src[a] < 250) {
            hasTransparency = true;
            break;
          }
        }
      } else if (src.length === expectedRgb) {
        for (let i = 0, j = 0; i < expectedRgb; i += 3, j += 4) {
          rgba[j] = src[i];
          rgba[j + 1] = src[i + 1];
          rgba[j + 2] = src[i + 2];
          rgba[j + 3] = 255;
        }
      } else if (src.length === expectedGray8) {
        for (let i = 0, j = 0; i < expectedGray8; i++, j += 4) {
          const v = src[i];
          rgba[j] = v;
          rgba[j + 1] = v;
          rgba[j + 2] = v;
          rgba[j + 3] = 255;
        }
      } else {
        const rowBytes = Math.ceil(width / 8);
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const byteIdx = y * rowBytes + (x >> 3);
            const bit = (src[byteIdx] >> (7 - (x & 7))) & 1;
            const v = bit ? 255 : 0;
            const j = (y * width + x) * 4;
            rgba[j] = v;
            rgba[j + 1] = v;
            rgba[j + 2] = v;
            rgba[j + 3] = 255;
          }
        }
      }

      if (downscale < 1) {
        const srcCanvas = document.createElement("canvas");
        srcCanvas.width = width;
        srcCanvas.height = height;
        const srcCtx = srcCanvas.getContext("2d");
        if (srcCtx) {
          srcCtx.putImageData(new ImageData(rgba, width, height), 0, 0);
          ctx.drawImage(srcCanvas, 0, 0, targetW, targetH);
          srcCanvas.width = 0;
          srcCanvas.height = 0;
        }
      } else {
        ctx.putImageData(new ImageData(rgba, width, height), 0, 0);
      }
    } else {
      return null;
    }

    // Use JPEG for opaque large raster images to avoid multi-fold PNG inflation in 50-100 MB PDFs
    const useJpeg = !hasTransparency && targetW * targetH > 16000;
    const mime = useJpeg ? "image/jpeg" : "image/png";
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), mime, useJpeg ? 0.88 : undefined)
    );
    canvas.width = 0;
    canvas.height = 0;
    if (!blob) return null;
    const buf = await blob.arrayBuffer();
    return {
      bytes: new Uint8Array(buf),
      imageType: useJpeg ? "jpg" : "png",
      pixelWidth: targetW,
      pixelHeight: targetH,
    };
  } catch {
    canvas.width = 0;
    canvas.height = 0;
    return null;
  }
}

function inferFontFlags(
  fontObj: { name?: string; bold?: boolean; italic?: boolean; monospace?: boolean } | null | undefined,
  fontFamily: string
): { bold: boolean; italic: boolean; mono: boolean; cleanFamily: string } {
  const rawName = (fontObj?.name || fontFamily || "").toLowerCase();
  const strippedName = rawName.replace(/^[a-z]{6}\+/, "");
  const bold =
    Boolean(fontObj?.bold) ||
    /(?:^|[-_,+])(bold|black|heavy|semibold|demi|medi(?:um)?|bd|blk)(?:$|[-_,+a-z]*)/i.test(strippedName);
  const italic =
    Boolean(fontObj?.italic) ||
    /(italic|oblique|slant|ital|it\b)/i.test(strippedName);
  const mono =
    Boolean(fontObj?.monospace) ||
    /(courier|consolas|mono|menlo|monaco|code)/i.test(strippedName);

  let cleanFamily = "Calibri";
  if (mono) {
    cleanFamily = "Courier New";
  } else if (/times|georgia|garamond|cambria|palatino|serif/i.test(strippedName) && !/sans/i.test(strippedName)) {
    cleanFamily = "Times New Roman";
  } else if (/arial|helvetica|verdana|tahoma|segoe|inter|roboto|calibri|sans/i.test(strippedName)) {
    cleanFamily = "Calibri";
  }

  return { bold, italic, mono, cleanFamily };
}

function clusterValues(values: number[], tolerance: number): number[] {
  if (values.length === 0) return [];
  const sorted = [...values].sort((a, b) => a - b);
  const clusters: number[][] = [[sorted[0]]];
  for (let i = 1; i < sorted.length; i++) {
    const last = clusters[clusters.length - 1];
    if (sorted[i] - last[last.length - 1] <= tolerance) {
      last.push(sorted[i]);
    } else {
      clusters.push([sorted[i]]);
    }
  }
  return clusters.map((c) => c.reduce((s, v) => s + v, 0) / c.length);
}

/**
 * Extracts text spans, vector gridlines/rectangles, and embedded images from a single PDF.js page.
 */
async function extractPageData(
  pdfjs: typeof import("pdfjs-dist"),
  page: import("pdfjs-dist").PDFPageProxy,
  pageNumber: number,
  includeImages: boolean
): Promise<PageExtraction> {
  const viewport = page.getViewport({ scale: 1 });
  const widthPt = viewport.width;
  const heightPt = viewport.height;
  const OPS = pdfjs.OPS;

  const [opList, textContent] = await Promise.all([
    page.getOperatorList(),
    page.getTextContent(),
  ]);

  const hSegments: HSegment[] = [];
  const vSegments: VSegment[] = [];
  const fillRects: FillRect[] = [];
  const images: ExtractedImage[] = [];
  const textColorSamples: ColorSample[] = [];
  let hadImageOps = false;

  // Walk operator list with CTM + graphics state stack
  interface GState {
    ctm: number[];
    fillHex: string | null;
    strokeHex: string | null;
    lineWidth: number;
  }

  const stack: GState[] = [];
  let state: GState = {
    ctm: [1, 0, 0, 1, 0, 0],
    fillHex: "000000",
    strokeHex: "000000",
    lineWidth: 1,
  };

  let pendingRects: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  let pendingLines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  let curX = 0;
  let curY = 0;
  let textMatrix = [1, 0, 0, 1, 0, 0];
  let textLeading = 0;
  let textLineX = 0;
  let textLineY = 0;
  let textPosX = 0;
  let textPosY = 0;

  const pushRectAsSegments = (x1: number, top1: number, x2: number, top2: number) => {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minTop = Math.min(top1, top2);
    const maxTop = Math.max(top1, top2);
    if (maxX - minX > 6) {
      hSegments.push({ y: minTop, x1: minX, x2: maxX });
      hSegments.push({ y: maxTop, x1: minX, x2: maxX });
    }
    if (maxTop - minTop > 6) {
      vSegments.push({ x: minX, y1: minTop, y2: maxTop });
      vSegments.push({ x: maxX, y1: minTop, y2: maxTop });
    }
  };

  for (let i = 0; i < opList.fnArray.length; i++) {
    const fn = opList.fnArray[i];
    const args = opList.argsArray[i] || [];

    if (fn === OPS.save) {
      stack.push({
        ctm: [...state.ctm],
        fillHex: state.fillHex,
        strokeHex: state.strokeHex,
        lineWidth: state.lineWidth,
      });
    } else if (fn === OPS.restore) {
      const prev = stack.pop();
      if (prev) state = prev;
    } else if (fn === OPS.transform) {
      state.ctm = multiplyMatrices(state.ctm, args as number[]);
    } else if (fn === OPS.setLineWidth) {
      if (typeof args[0] === "number") state.lineWidth = args[0];
    } else if (fn === OPS.setFillRGBColor) {
      state.fillHex = parseRgbArgsToHex(args) ?? state.fillHex;
    } else if (fn === OPS.setFillGray) {
      state.fillHex = parseGrayArgsToHex(args) ?? state.fillHex;
    } else if (fn === OPS.setFillCMYKColor) {
      state.fillHex = parseCmykArgsToHex(args) ?? state.fillHex;
    } else if (fn === OPS.setStrokeRGBColor) {
      state.strokeHex = parseRgbArgsToHex(args) ?? state.strokeHex;
    } else if (fn === OPS.setStrokeGray) {
      state.strokeHex = parseGrayArgsToHex(args) ?? state.strokeHex;
    } else if (fn === OPS.setStrokeCMYKColor) {
      state.strokeHex = parseCmykArgsToHex(args) ?? state.strokeHex;
    } else if (fn === OPS.setFillTransparent) {
      state.fillHex = null;
    } else if (fn === OPS.setStrokeTransparent) {
      state.strokeHex = null;
    } else if (fn === OPS.beginText) {
      textMatrix = [1, 0, 0, 1, 0, 0];
      textLineX = 0;
      textLineY = 0;
      textPosX = 0;
      textPosY = 0;
    } else if (fn === OPS.setTextMatrix && args.length >= 6) {
      textMatrix = args.slice(0, 6) as number[];
      textLineX = 0;
      textLineY = 0;
      textPosX = 0;
      textPosY = 0;
    } else if (fn === OPS.moveText && args.length >= 2) {
      textLineX += Number(args[0]) || 0;
      textLineY += Number(args[1]) || 0;
      textPosX = textLineX;
      textPosY = textLineY;
    } else if (fn === OPS.setLeadingMoveText && args.length >= 2) {
      textLeading = -(Number(args[1]) || 0);
      textLineX += Number(args[0]) || 0;
      textLineY += Number(args[1]) || 0;
      textPosX = textLineX;
      textPosY = textLineY;
    } else if (fn === OPS.nextLine) {
      textLineY += textLeading;
      textPosX = textLineX;
      textPosY = textLineY;
    } else if (
      fn === OPS.showText ||
      fn === OPS.showSpacedText ||
      fn === OPS.nextLineShowText ||
      fn === OPS.nextLineSetSpacingShowText
    ) {
      if (state.fillHex) {
        const tmInUser = multiplyMatrices(state.ctm, textMatrix);
        const [ux, uy] = transformPoint(tmInUser, textPosX, textPosY);
        textColorSamples.push({
          x: ux,
          top: heightPt - uy,
          hex: state.fillHex,
        });
      }
    } else if (fn === OPS.constructPath) {
      const subOps = (args[0] as number[]) || [];
      const subArgs = (args[1] as number[]) || [];
      let aIdx = 0;
      for (let s = 0; s < subOps.length; s++) {
        const sop = subOps[s] | 0;
        if (sop === OPS.rectangle) {
          const rx = subArgs[aIdx++];
          const ry = subArgs[aIdx++];
          const rw = subArgs[aIdx++];
          const rh = subArgs[aIdx++];
          const [px1, py1] = transformPoint(state.ctm, rx, ry);
          const [px2, py2] = transformPoint(state.ctm, rx + rw, ry + rh);
          pendingRects.push({
            x1: Math.min(px1, px2),
            y1: Math.min(heightPt - py1, heightPt - py2),
            x2: Math.max(px1, px2),
            y2: Math.max(heightPt - py1, heightPt - py2),
          });
          curX = rx;
          curY = ry;
        } else if (sop === OPS.moveTo) {
          curX = subArgs[aIdx++];
          curY = subArgs[aIdx++];
        } else if (sop === OPS.lineTo) {
          const nx = subArgs[aIdx++];
          const ny = subArgs[aIdx++];
          const [px1, py1] = transformPoint(state.ctm, curX, curY);
          const [px2, py2] = transformPoint(state.ctm, nx, ny);
          pendingLines.push({
            x1: px1,
            y1: heightPt - py1,
            x2: px2,
            y2: heightPt - py2,
          });
          curX = nx;
          curY = ny;
        } else if (sop === OPS.curveTo) {
          curX = subArgs[aIdx + 4];
          curY = subArgs[aIdx + 5];
          aIdx += 6;
        } else if (sop === OPS.curveTo2 || sop === OPS.curveTo3) {
          curX = subArgs[aIdx + 2];
          curY = subArgs[aIdx + 3];
          aIdx += 4;
        }
      }
    } else if (
      fn === OPS.stroke ||
      fn === OPS.closeStroke ||
      fn === OPS.fill ||
      fn === OPS.eoFill ||
      fn === OPS.fillStroke ||
      fn === OPS.eoFillStroke ||
      fn === OPS.closeFillStroke ||
      fn === OPS.closeEOFillStroke
    ) {
      const isStroke =
        fn === OPS.stroke ||
        fn === OPS.closeStroke ||
        fn === OPS.fillStroke ||
        fn === OPS.eoFillStroke ||
        fn === OPS.closeFillStroke ||
        fn === OPS.closeEOFillStroke;
      const isFill = fn !== OPS.stroke && fn !== OPS.closeStroke;

      for (const r of pendingRects) {
        const w = r.x2 - r.x1;
        const h = r.y2 - r.y1;
        // Skip huge page-level background rectangles
        const isPageBg = w > widthPt * 0.88 && h > heightPt * 0.88;
        if (isPageBg) continue;

        if (isFill && h <= 3.5 && w > 12) {
          hSegments.push({ y: (r.y1 + r.y2) / 2, x1: r.x1, x2: r.x2 });
        } else if (isFill && w <= 3.5 && h > 12) {
          vSegments.push({ x: (r.x1 + r.x2) / 2, y1: r.y1, y2: r.y2 });
        } else {
          if (isStroke && state.strokeHex && !isNearWhite(state.strokeHex)) {
            pushRectAsSegments(r.x1, r.y1, r.x2, r.y2);
          }
          if (isFill && state.fillHex && w > 4 && h > 4) {
            fillRects.push({
              x: r.x1,
              top: r.y1,
              width: w,
              height: h,
              fillHex: state.fillHex,
            });
            if (!isNearWhite(state.fillHex)) {
              pushRectAsSegments(r.x1, r.y1, r.x2, r.y2);
            }
          }
        }
      }

      if (isStroke) {
        for (const ln of pendingLines) {
          const dx = Math.abs(ln.x2 - ln.x1);
          const dy = Math.abs(ln.y2 - ln.y1);
          if (dy <= 1.8 && dx > 6) {
            hSegments.push({ y: (ln.y1 + ln.y2) / 2, x1: Math.min(ln.x1, ln.x2), x2: Math.max(ln.x1, ln.x2) });
          } else if (dx <= 1.8 && dy > 6) {
            vSegments.push({ x: (ln.x1 + ln.x2) / 2, y1: Math.min(ln.y1, ln.y2), y2: Math.max(ln.y1, ln.y2) });
          }
        }
      }

      pendingRects = [];
      pendingLines = [];
    } else if (fn === OPS.endPath) {
      pendingRects = [];
      pendingLines = [];
    } else if (
      fn === OPS.paintImageXObject ||
      fn === OPS.paintInlineImageXObject ||
      fn === OPS.paintImageMaskXObject
    ) {
      hadImageOps = true;
      if (!includeImages) continue;

      const corners = [
        transformPoint(state.ctm, 0, 0),
        transformPoint(state.ctm, 1, 0),
        transformPoint(state.ctm, 0, 1),
        transformPoint(state.ctm, 1, 1),
      ];
      const xs = corners.map((c) => c[0]);
      const ysTop = corners.map((c) => heightPt - c[1]);
      const minX = Math.max(0, Math.min(...xs));
      const maxX = Math.min(widthPt, Math.max(...xs));
      const minTop = Math.max(0, Math.min(...ysTop));
      const maxTop = Math.min(heightPt, Math.max(...ysTop));
      const imgW = maxX - minX;
      const imgH = maxTop - minTop;

      if (imgW < 6 || imgH < 6) continue;

      let imgObj: unknown = null;
      if (fn === OPS.paintInlineImageXObject) {
        imgObj = args[0];
      } else if (typeof args[0] === "string") {
        const objId = args[0];
        imgObj = objId.startsWith("g_")
          ? await resolvePdfObj(page.commonObjs as never, objId)
          : await resolvePdfObj(page.objs as never, objId);
      }

      const encoded = await imageDataToEncodedBytes(imgObj);
      if (encoded) {
        images.push({
          x: minX,
          top: minTop,
          widthPt: imgW,
          heightPt: imgH,
          pixelWidth: encoded.pixelWidth,
          pixelHeight: encoded.pixelHeight,
          imageType: encoded.imageType,
          bytes: encoded.bytes,
        });
      }
    }
  }

  // Convert textContent items into positioned TextSpans with font metadata & color matching
  const spans: TextSpan[] = [];
  for (const raw of textContent.items) {
    if (!("str" in raw)) continue;
    const item = raw as {
      str: string;
      transform: number[];
      width: number;
      height: number;
      fontName: string;
    };
    if (!item.str) continue;

    const tx = item.transform[4];
    const ty = item.transform[5];
    const fontSize = Math.max(
      4,
      Math.hypot(item.transform[0], item.transform[1]) || item.height || 10
    );
    const top = heightPt - ty - fontSize * 0.85;
    const style = (textContent.styles as Record<string, { fontFamily?: string } | undefined>)[item.fontName];
    let fontObj: { name?: string; bold?: boolean; italic?: boolean; monospace?: boolean } | null = null;
    try {
      if (page.commonObjs.has(item.fontName)) {
        fontObj = page.commonObjs.get(item.fontName) as {
          name?: string;
          bold?: boolean;
          italic?: boolean;
          monospace?: boolean;
        };
      }
    } catch {
      fontObj = null;
    }

    const flags = inferFontFlags(fontObj, style?.fontFamily || "");

    // Match closest color sample by baseline proximity
    let matchedColor: string | null = null;
    let bestDist = 18;
    const baselineTop = heightPt - ty;
    for (const cs of textColorSamples) {
      const dist = Math.abs(cs.top - baselineTop) + Math.abs(cs.x - tx) * 0.15;
      if (dist < bestDist) {
        bestDist = dist;
        matchedColor = cs.hex;
      }
    }

    spans.push({
      text: item.str,
      x: tx,
      top,
      width: Math.max(0, item.width || item.str.length * fontSize * 0.45),
      height: fontSize,
      fontSize,
      fontName: item.fontName,
      fontFamily: flags.cleanFamily,
      bold: flags.bold,
      italic: flags.italic,
      mono: flags.mono,
      colorHex: matchedColor && !isNearBlack(matchedColor) && !isNearWhite(matchedColor) ? matchedColor : null,
    });
  }

  return {
    pageNumber,
    widthPt,
    heightPt,
    spans,
    hSegments,
    vSegments,
    fillRects,
    images,
    hadImageOps,
  };
}

/**
 * Fallback full-page snapshot for scanned / non-text vector pages when no XObject image could be decoded directly.
 */
async function renderScannedPageFallbackImage(
  page: import("pdfjs-dist").PDFPageProxy
): Promise<ExtractedImage | null> {
  if (typeof document === "undefined") return null;
  const viewport = page.getViewport({ scale: 1.5 });
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return null;

  try {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((b) => resolve(b), "image/jpeg", 0.88));
    canvas.width = 0;
    canvas.height = 0;
    page.cleanup();
    if (!blob) return null;
    const buf = await blob.arrayBuffer();
    const baseVp = page.getViewport({ scale: 1 });
    return {
      x: 0,
      top: 0,
      widthPt: baseVp.width,
      heightPt: baseVp.height,
      pixelWidth: Math.floor(viewport.width),
      pixelHeight: Math.floor(viewport.height),
      imageType: "jpg",
      bytes: new Uint8Array(buf),
    };
  } catch {
    canvas.width = 0;
    canvas.height = 0;
    return null;
  }
}

/**
 * Detects explicit line-grid tables from horizontal & vertical PDF path segments.
 */
function detectGridTables(
  page: PageExtraction
): { tables: ExtractedTableBlock[]; consumedSpans: Set<TextSpan> } {
  const tables: ExtractedTableBlock[] = [];
  const consumedSpans = new Set<TextSpan>();

  if (page.hSegments.length < 3 || page.vSegments.length < 2) {
    return { tables, consumedSpans };
  }

  // Group horizontal segments into candidate table bands where multiple lines share overlapping X spans
  const sortedH = [...page.hSegments].sort((a, b) => a.y - b.y);
  const usedV = new Set<VSegment>();

  // Cluster V segments by X to locate tabular columns
  const vClusters = clusterValues(
    page.vSegments.map((v) => v.x),
    3.5
  );
  if (vClusters.length < 3) {
    return { tables, consumedSpans };
  }

  // Group V segments that overlap vertically into table candidates
  const vGroups: VSegment[][] = [];
  const sortedV = [...page.vSegments].sort((a, b) => a.y1 - b.y1);
  for (const seg of sortedV) {
    if (usedV.has(seg)) continue;
    let placed = false;
    for (const grp of vGroups) {
      const grpMinY = Math.min(...grp.map((g) => g.y1));
      const grpMaxY = Math.max(...grp.map((g) => g.y2));
      if (seg.y1 <= grpMaxY + 6 && seg.y2 >= grpMinY - 6) {
        grp.push(seg);
        usedV.add(seg);
        placed = true;
        break;
      }
    }
    if (!placed) {
      vGroups.push([seg]);
      usedV.add(seg);
    }
  }

  for (const grp of vGroups) {
    const colLines = clusterValues(grp.map((g) => g.x), 3.5);
    if (colLines.length < 3) continue; // need >= 2 columns (3 vertical boundaries)

    const minY = Math.min(...grp.map((g) => g.y1)) - 4;
    const maxY = Math.max(...grp.map((g) => g.y2)) + 4;
    const minX = colLines[0] - 4;
    const maxX = colLines[colLines.length - 1] + 4;

    // Collect horizontal lines inside this grid bounding box
    const innerH = sortedH.filter(
      (h) => h.y >= minY && h.y <= maxY && h.x2 >= minX && h.x1 <= maxX && h.x2 - h.x1 > (maxX - minX) * 0.35
    );
    const rowLines = clusterValues(
      [minY + 4, ...innerH.map((h) => h.y), maxY - 4],
      3.5
    );
    if (rowLines.length < 3) continue; // need >= 2 rows (3 horizontal boundaries)

    const numRows = rowLines.length - 1;
    const numCols = colLines.length - 1;
    const colWidthsPt: number[] = [];
    for (let c = 0; c < numCols; c++) {
      colWidthsPt.push(Math.max(24, colLines[c + 1] - colLines[c]));
    }

    const rows: ExtractedTableCell[][] = [];
    let nonEmptyCells = 0;
    const candidateSpansInBox: TextSpan[] = [];

    for (let r = 0; r < numRows; r++) {
      const rTop = rowLines[r];
      const rBottom = rowLines[r + 1];
      const rowCells: ExtractedTableCell[] = [];

      for (let c = 0; c < numCols; c++) {
        const cLeft = colLines[c];
        const cRight = colLines[c + 1];

        const cellSpans = page.spans.filter((sp) => {
          const cx = sp.x + sp.width * 0.5;
          const cy = sp.top + sp.height * 0.5;
          return cx >= cLeft - 3 && cx <= cRight + 3 && cy >= rTop - 2 && cy <= rBottom + 2;
        });

        if (cellSpans.length > 0) {
          nonEmptyCells++;
          candidateSpansInBox.push(...cellSpans);
        }

        // Check cell fill rect background
        let cellFill: string | null = null;
        for (const rect of page.fillRects) {
          const overlapX = Math.min(cRight, rect.x + rect.width) - Math.max(cLeft, rect.x);
          const overlapY = Math.min(rBottom, rect.top + rect.height) - Math.max(rTop, rect.top);
          if (overlapX > (cRight - cLeft) * 0.5 && overlapY > (rBottom - rTop) * 0.5 && !isNearWhite(rect.fillHex)) {
            cellFill = rect.fillHex;
            break;
          }
        }

        rowCells.push({ spans: cellSpans, fillHex: cellFill });
      }
      rows.push(rowCells);
    }

    if (nonEmptyCells < 2) continue;

    for (const sp of candidateSpansInBox) {
      consumedSpans.add(sp);
    }

    tables.push({
      kind: "table",
      top: rowLines[0],
      bottom: rowLines[rowLines.length - 1],
      colWidthsPt,
      hasBorders: true,
      rows,
    });
  }

  return { tables, consumedSpans };
}

function groupSpansIntoLines(spans: TextSpan[]): TextLine[] {
  if (spans.length === 0) return [];
  const sorted = [...spans].sort((a, b) => a.top - b.top || a.x - b.x);
  const lines: TextLine[] = [];

  for (const sp of sorted) {
    const tol = Math.max(3, sp.fontSize * 0.45);
    let targetLine: TextLine | null = null;
    for (let i = lines.length - 1; i >= 0; i--) {
      if (Math.abs(lines[i].top - sp.top) <= tol) {
        targetLine = lines[i];
        break;
      }
      if (sp.top - lines[i].top > 24) break;
    }

    if (!targetLine) {
      lines.push({
        top: sp.top,
        bottom: sp.top + sp.height,
        xMin: sp.x,
        xMax: sp.x + sp.width,
        fontSize: sp.fontSize,
        spans: [sp],
      });
    } else {
      targetLine.spans.push(sp);
      targetLine.bottom = Math.max(targetLine.bottom, sp.top + sp.height);
      targetLine.xMin = Math.min(targetLine.xMin, sp.x);
      targetLine.xMax = Math.max(targetLine.xMax, sp.x + sp.width);
      targetLine.fontSize = Math.max(targetLine.fontSize, sp.fontSize);
    }
  }

  for (const line of lines) {
    line.spans.sort((a, b) => a.x - b.x);
  }
  lines.sort((a, b) => a.top - b.top);
  return lines;
}

/**
 * Splits a single line into horizontal cell chunks separated by wide whitespace gaps.
 */
function splitLineIntoChunks(line: TextLine): Array<{ x: number; xMax: number; spans: TextSpan[] }> {
  const chunks: Array<{ x: number; xMax: number; spans: TextSpan[] }> = [];
  for (const sp of line.spans) {
    if (!sp.text.trim()) continue;
    const prev = chunks[chunks.length - 1];
    const gapThreshold = Math.max(18, line.fontSize * 1.65);
    if (!prev || sp.x - prev.xMax > gapThreshold) {
      chunks.push({ x: sp.x, xMax: sp.x + sp.width, spans: [sp] });
    } else {
      prev.spans.push(sp);
      prev.xMax = Math.max(prev.xMax, sp.x + sp.width);
    }
  }
  return chunks;
}

/**
 * Detects borderless columnar tables from aligned multi-chunk lines.
 */
function detectColumnarTables(
  lines: TextLine[],
  pageWidthPt: number
): { tables: ExtractedTableBlock[]; consumedLines: Set<TextLine> } {
  const tables: ExtractedTableBlock[] = [];
  const consumedLines = new Set<TextLine>();
  const lineChunks = lines.map((line) => ({ line, chunks: splitLineIntoChunks(line) }));

  let i = 0;
  while (i < lineChunks.length) {
    if (lineChunks[i].chunks.length < 2) {
      i++;
      continue;
    }

    // Collect consecutive multi-chunk lines with reasonable vertical spacing
    let j = i;
    while (
      j + 1 < lineChunks.length &&
      lineChunks[j + 1].chunks.length >= 2 &&
      lineChunks[j + 1].line.top - lineChunks[j].line.bottom < Math.max(24, lineChunks[j].line.fontSize * 2.4)
    ) {
      j++;
    }

    const rowCount = j - i + 1;
    if (rowCount >= 2) {
      const slice = lineChunks.slice(i, j + 1);
      const allChunkStarts = slice.flatMap((s) => s.chunks.map((c) => c.x));
      const colAnchors = clusterValues(allChunkStarts, 18);

      // Verify columns genuinely align across rows (each anchor matched by >=2 rows or majority)
      if (colAnchors.length >= 2 && colAnchors.length <= 8) {
        const anchorCounts = colAnchors.map(
          (ax) => slice.filter((s) => s.chunks.some((c) => Math.abs(c.x - ax) <= 18)).length
        );
        const validCols = colAnchors.filter((_, idx) => anchorCounts[idx] >= 2);
        if (validCols.length >= 2) {
          const contentWidth = Math.max(200, pageWidthPt - 96);
          const colWidthsPt = validCols.map((ax, idx) => {
            const nextAx = idx < validCols.length - 1 ? validCols[idx + 1] : validCols[0] + contentWidth;
            return Math.max(56, nextAx - ax);
          });

          const rows: ExtractedTableCell[][] = slice.map((s) => {
            const rowCells: ExtractedTableCell[] = validCols.map(() => ({ spans: [], fillHex: null }));
            for (const ch of s.chunks) {
              let bestCol = 0;
              let bestDist = Infinity;
              validCols.forEach((ax, idx) => {
                const d = Math.abs(ch.x - ax);
                if (d < bestDist) {
                  bestDist = d;
                  bestCol = idx;
                }
              });
              rowCells[bestCol].spans.push(...ch.spans);
            }
            return rowCells;
          });

          slice.forEach((s) => consumedLines.add(s.line));
          tables.push({
            kind: "table",
            top: slice[0].line.top,
            bottom: slice[slice.length - 1].line.bottom,
            colWidthsPt,
            hasBorders: false,
            rows,
          });
          i = j + 1;
          continue;
        }
      }
    }
    i++;
  }

  return { tables, consumedLines };
}

function lineText(line: TextLine): string {
  let out = "";
  let prevEnd: number | null = null;
  for (const sp of line.spans) {
    if (prevEnd !== null && sp.x - prevEnd > sp.fontSize * 0.18 && !out.endsWith(" ") && !sp.text.startsWith(" ")) {
      out += " ";
    }
    out += sp.text;
    prevEnd = sp.x + sp.width;
  }
  return out.replace(/\s+/g, " ").trim();
}

function buildTextRunsFromSpans(
  spans: TextSpan[],
  overrideFontSizePt?: number,
  forceBold?: boolean
): TextRun[] {
  const sorted = [...spans].sort((a, b) => a.top - b.top || a.x - b.x);
  if (sorted.length === 0) return [new TextRun("")];

  // Merge spans into line-ordered runs preserving inline spaces & formatting
  const lines = groupSpansIntoLines(sorted);
  const runs: TextRun[] = [];

  lines.forEach((ln, lineIdx) => {
    if (lineIdx > 0) {
      runs.push(new TextRun({ text: " " }));
    }
    let prevEnd: number | null = null;
    for (const sp of ln.spans) {
      const needsSpace =
        prevEnd !== null &&
        sp.x - prevEnd > sp.fontSize * 0.18 &&
        !sp.text.startsWith(" ");
      const txt = (needsSpace ? " " : "") + sp.text;
      if (txt) {
        const sizeHalfPt = Math.max(12, Math.round((overrideFontSizePt ?? sp.fontSize) * 2));
        runs.push(
          new TextRun({
            text: txt,
            bold: forceBold || sp.bold,
            italics: sp.italic,
            font: sp.fontFamily,
            size: sizeHalfPt,
            color: sp.colorHex || undefined,
          })
        );
      }
      prevEnd = sp.x + sp.width;
    }
  });

  return runs.length > 0 ? runs : [new TextRun("")];
}

function computeBodyFontSize(pages: PageExtraction[]): number {
  const freq = new Map<number, number>();
  for (const p of pages) {
    for (const sp of p.spans) {
      const txt = sp.text.trim();
      if (!txt) continue;
      const rounded = Math.round(sp.fontSize * 2) / 2;
      freq.set(rounded, (freq.get(rounded) || 0) + txt.length);
    }
  }
  let bestSize = 11;
  let bestCount = -1;
  for (const [size, count] of freq.entries()) {
    if (count > bestCount) {
      bestCount = count;
      bestSize = size;
    }
  }
  return bestSize;
}

function buildParagraphBlocks(lines: TextLine[], pageWidthPt: number, bodyFontSize: number): ExtractedParagraphBlock[] {
  if (lines.length === 0) return [];
  const blocks: ExtractedParagraphBlock[] = [];
  const contentLeft = Math.min(...lines.map((l) => l.xMin));
  const contentRight = Math.max(...lines.map((l) => l.xMax), pageWidthPt - contentLeft);
  const contentWidth = Math.max(150, contentRight - contentLeft);

  const isListLine = (txt: string) =>
    /^(?:[•◦▪▫●○\-–\*✓]\s+|\d{1,3}[.)]\s+|[a-zA-Z][.)]\s+)/.test(txt);

  let currentLines: TextLine[] = [lines[0]];

  for (let i = 1; i < lines.length; i++) {
    const prev = currentLines[currentLines.length - 1];
    const curr = lines[i];
    const vGap = curr.top - prev.bottom;
    const avgFont = (prev.fontSize + curr.fontSize) / 2;
    const prevText = lineText(prev);
    const currText = lineText(curr);

    const sameFontBand = Math.abs(prev.fontSize - curr.fontSize) <= 1.2;
    const isHeadingLine = prev.fontSize >= bodyFontSize * 1.18 || curr.fontSize >= bodyFontSize * 1.18;
    const prevFilledWidth = (prev.xMax - prev.xMin) / contentWidth > 0.62;
    const startsNewList = isListLine(currText);
    const prevEndsSentence = /[.!?:]$/.test(prevText);
    const largeVerticalBreak = vGap > avgFont * 0.95;
    const bigIndentShift = Math.abs(curr.xMin - prev.xMin) > 22;

    if (
      sameFontBand &&
      !isHeadingLine &&
      !startsNewList &&
      !largeVerticalBreak &&
      !bigIndentShift &&
      (prevFilledWidth || !prevEndsSentence)
    ) {
      currentLines.push(curr);
    } else {
      blocks.push({
        kind: "paragraph",
        top: currentLines[0].top,
        bottom: currentLines[currentLines.length - 1].bottom,
        lines: currentLines,
      });
      currentLines = [curr];
    }
  }

  blocks.push({
    kind: "paragraph",
    top: currentLines[0].top,
    bottom: currentLines[currentLines.length - 1].bottom,
    lines: currentLines,
  });

  return blocks;
}

function renderParagraphBlock(
  block: ExtractedParagraphBlock,
  pageWidthPt: number,
  bodyFontSize: number
): { paragraph: Paragraph; isHeading: boolean } {
  const allSpans = block.lines.flatMap((l) => l.spans);
  const fullText = block.lines.map(lineText).join(" ").trim();
  const maxFont = Math.max(...block.lines.map((l) => l.fontSize));
  const avgCenter =
    block.lines.reduce((s, l) => s + (l.xMin + l.xMax) / 2, 0) / block.lines.length;
  const maxLineWidth = Math.max(...block.lines.map((l) => l.xMax - l.xMin));
  const avgXMin = block.lines.reduce((s, l) => s + l.xMin, 0) / block.lines.length;
  const avgXMax = block.lines.reduce((s, l) => s + l.xMax, 0) / block.lines.length;

  let alignment: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.LEFT;
  if (
    Math.abs(avgCenter - pageWidthPt / 2) < 22 &&
    maxLineWidth < pageWidthPt * 0.72 &&
    avgXMin > 72
  ) {
    alignment = AlignmentType.CENTER;
  } else if (
    avgXMin > pageWidthPt * 0.45 &&
    pageWidthPt - avgXMax < 84 &&
    maxLineWidth < pageWidthPt * 0.48
  ) {
    alignment = AlignmentType.RIGHT;
  }

  // Heading classification
  let heading: (typeof HeadingLevel)[keyof typeof HeadingLevel] | undefined;
  let isHeading = false;
  if (fullText.length <= 160) {
    if (maxFont >= bodyFontSize * 1.48) {
      heading = HeadingLevel.HEADING_1;
      isHeading = true;
    } else if (maxFont >= bodyFontSize * 1.24) {
      heading = HeadingLevel.HEADING_2;
      isHeading = true;
    } else if (maxFont >= bodyFontSize * 1.1 && allSpans.some((s) => s.bold)) {
      heading = HeadingLevel.HEADING_3;
      isHeading = true;
    }
  }

  // Bullet detection
  const bulletMatch = fullText.match(/^([•◦▪▫●○✓]|-(?=\s)|(?:\*(?=\s)))\s+(.*)$/);
  if (bulletMatch && !isHeading) {
    // Strip leading bullet glyph from first non-empty span
    const cleanedSpans = [...allSpans];
    if (cleanedSpans.length > 0) {
      cleanedSpans[0] = {
        ...cleanedSpans[0],
        text: cleanedSpans[0].text.replace(/^\s*([•◦▪▫●○✓]|-|\*)\s*/, ""),
      };
    }
    return {
      isHeading: false,
      paragraph: new Paragraph({
        bullet: { level: 0 },
        alignment,
        spacing: { before: 40, after: 80 },
        children: buildTextRunsFromSpans(cleanedSpans),
      }),
    };
  }

  return {
    isHeading,
    paragraph: new Paragraph({
      heading,
      alignment,
      spacing: {
        before: isHeading ? 180 : 40,
        after: isHeading ? 100 : 120,
      },
      children: buildTextRunsFromSpans(allSpans),
    }),
  };
}

function renderTableBlock(
  tableBlock: ExtractedTableBlock,
  maxContentWidthPt: number
): Table {
  const rawTotalW = tableBlock.colWidthsPt.reduce((s, w) => s + w, 0) || maxContentWidthPt;
  const scale = rawTotalW > maxContentWidthPt ? maxContentWidthPt / rawTotalW : 1;
  const scaledWidthsTwips = tableBlock.colWidthsPt.map((w) =>
    Math.max(480, Math.round(w * scale * PT_TO_TWIPS))
  );

  const borderDef = tableBlock.hasBorders
    ? { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1" }
    : { style: BorderStyle.SINGLE, size: 4, color: "E2E8F0" };

  const tableRows = tableBlock.rows.map((row) => {
    const cells = row.map((cell, cIdx) => {
      const fillHex = cell.fillHex && !isNearWhite(cell.fillHex) ? cell.fillHex : undefined;
      return new TableCell({
        width: { size: scaledWidthsTwips[cIdx] || 1800, type: WidthType.DXA },
        shading: fillHex ? { type: ShadingType.CLEAR, fill: fillHex } : undefined,
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [
          new Paragraph({
            spacing: { before: 20, after: 20 },
            children: buildTextRunsFromSpans(cell.spans),
          }),
        ],
      });
    });
    return new TableRow({ children: cells });
  });

  return new Table({
    width: {
      size: scaledWidthsTwips.reduce((s, w) => s + w, 0),
      type: WidthType.DXA,
    },
    columnWidths: scaledWidthsTwips,
    borders: {
      top: borderDef,
      bottom: borderDef,
      left: tableBlock.hasBorders ? borderDef : { style: BorderStyle.NONE, size: 0, color: "auto" },
      right: tableBlock.hasBorders ? borderDef : { style: BorderStyle.NONE, size: 0, color: "auto" },
      insideHorizontal: borderDef,
      insideVertical: tableBlock.hasBorders ? borderDef : { style: BorderStyle.NONE, size: 0, color: "auto" },
    },
    rows: tableRows,
  });
}

function checkNonPdfUpload(filename: string, buffer: ArrayBuffer): void {
  if (buffer.byteLength >= 4) {
    const bytes = new Uint8Array(buffer.slice(0, 8));
    const lowerName = filename.toLowerCase();
    const isZip = bytes[0] === 0x50 && bytes[1] === 0x4b;
    const isOle2 =
      bytes[0] === 0xd0 &&
      bytes[1] === 0xcf &&
      bytes[2] === 0x11 &&
      bytes[3] === 0xe0;
    if (lowerName.endsWith(".docx") || (isZip && !lowerName.endsWith(".pdf"))) {
      throw new UnsupportedDocFormatError(
        `"${filename}" is a Word/ZIP archive rather than a PDF file. Use our Word to PDF tool to convert .docx files.`
      );
    }
    if (lowerName.endsWith(".doc") || isOle2) {
      throw new UnsupportedDocFormatError(
        `"${filename}" appears to be a legacy Word (.doc) or Office binary file, not a PDF.`
      );
    }
  }
}

export class PdfToWordService {
  /**
   * Validates PDF bytes, rejects password-protected or malformed files, and samples
   * early pages to flag scanned image-only PDFs before conversion begins.
   */
  public static async inspect(file: File, existingBuffer?: ArrayBuffer): Promise<PdfToWordInspection> {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new FileSizeLimitError(file.name, file.size, MAX_FILE_SIZE_BYTES);
    }

    const buffer = existingBuffer ?? (await file.arrayBuffer());
    checkNonPdfUpload(file.name, buffer);
    const pdfDoc = await loadPdfSafely(buffer, file.name);
    const pageCount = pdfDoc.getPageCount();

    let sampleTextChars = 0;
    let sampleImageCount = 0;

    try {
      const pdfjs = await getPdfJs();
      // Only copy buffer if caller owns existingBuffer and needs it kept un-detached for previews
      const dataView = existingBuffer ? new Uint8Array(buffer.slice(0)) : new Uint8Array(buffer);
      const loadingTask = pdfjs.getDocument({
        data: dataView,
        useSystemFonts: true,
        stopAtErrors: false,
      });
      const proxy = await loadingTask.promise;
      try {
        const sampleLimit = Math.min(pageCount, 3);
        for (let p = 1; p <= sampleLimit; p++) {
          const page = await proxy.getPage(p);
          const tc = await page.getTextContent();
          for (const item of tc.items) {
            if ("str" in item && typeof item.str === "string") {
              sampleTextChars += item.str.trim().length;
            }
          }
          const ops = await page.getOperatorList();
          for (const fn of ops.fnArray) {
            if (
              fn === pdfjs.OPS.paintImageXObject ||
              fn === pdfjs.OPS.paintInlineImageXObject ||
              fn === pdfjs.OPS.paintImageMaskXObject
            ) {
              sampleImageCount++;
            }
          }
        }
      } finally {
        await proxy.destroy();
      }
    } catch {
      // Fallback: inspection succeeded via pdf-lib; leave sample counts conservative
    }

    const isLikelyScanned = sampleTextChars < 20 && sampleImageCount > 0;

    return {
      filename: file.name,
      fileSizeBytes: file.size,
      pageCount,
      sampleTextChars,
      sampleImageCount,
      isLikelyScanned,
    };
  }

  /**
   * Converts an unencrypted PDF into a structured, editable OOXML (.docx) file locally in the browser.
   */
  public static async convert(
    file: File,
    options: PdfToWordOptions = {},
    onProgress?: ProgressCallback
  ): Promise<PdfToWordResult> {
    const {
      preservePageBreaks = true,
      detectTables = true,
      includeImages = true,
      outputFilename,
    } = options;

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new FileSizeLimitError(file.name, file.size, MAX_FILE_SIZE_BYTES);
    }

    onProgress?.(5, "Validating PDF signature and security boundaries...");
    const buffer = await file.arrayBuffer();
    checkNonPdfUpload(file.name, buffer);
    const pdfLibDoc = await loadPdfSafely(buffer, file.name);
    const totalPages = pdfLibDoc.getPageCount();

    onProgress?.(12, "Starting local PDF layout engine...");
    const pdfjs = await getPdfJs();
    // Pass buffer directly without .slice(0) copy since pdfLibDoc validation is done
    const loadingTask = pdfjs.getDocument({
      data: new Uint8Array(buffer),
      useSystemFonts: true,
      stopAtErrors: false,
    });
    const proxy = await loadingTask.promise;

    const extractedPages: PageExtraction[] = [];
    const warnings: string[] = [];

    try {
      for (let p = 1; p <= totalPages; p++) {
        const pct = 12 + Math.floor((p / totalPages) * 48);
        onProgress?.(pct, `Extracting text, tables & images from page ${p} of ${totalPages}...`);
        const page = await proxy.getPage(p);
        const data = await extractPageData(pdfjs, page, p, includeImages);

        if (
          includeImages &&
          data.spans.every((s) => !s.text.trim()) &&
          data.images.length === 0 &&
          data.hadImageOps
        ) {
          const fallbackImg = await renderScannedPageFallbackImage(page);
          if (fallbackImg) {
            data.images.push(fallbackImg);
          }
        }
        page.cleanup();
        extractedPages.push(data);
        if (p % 10 === 0) {
          await new Promise((r) => setTimeout(r, 0));
        }
      }
    } finally {
      await proxy.destroy();
    }

    onProgress?.(66, "Reconstructing headings, paragraphs, and tables...");
    const bodyFontSize = computeBodyFontSize(extractedPages);

    let totalParagraphs = 0;
    let totalHeadings = 0;
    let totalTables = 0;
    let totalImages = 0;
    let totalCharacters = 0;

    for (const p of extractedPages) {
      for (const s of p.spans) {
        totalCharacters += s.text.trim().length;
      }
    }

    const totalOpsImages = extractedPages.reduce((s, p) => s + p.images.length + (p.hadImageOps ? 1 : 0), 0);
    const isLikelyScanned = totalCharacters < 25 && totalOpsImages > 0;
    if (isLikelyScanned) {
      warnings.push(
        "This PDF appears to be scanned or image-only with little or no embedded text layer. Because PDFKarlo converts locally without cloud OCR, scanned pages are preserved as embedded images."
      );
    } else if (totalCharacters === 0 && extractedPages.every((p) => p.images.length === 0)) {
      warnings.push(
        "No extractable text or raster images were found in this PDF (pages may contain blank sheets or complex vector graphics)."
      );
    }

    const firstPage = extractedPages[0];
    const marginTwips = 1080; // 0.75 in margins for comfortable PDF content fit
    const marginPt = marginTwips / PT_TO_TWIPS;

    type SectionData = {
      widthPt: number;
      heightPt: number;
      children: Array<Paragraph | Table>;
    };

    const sections: SectionData[] = [];

    for (let idx = 0; idx < extractedPages.length; idx++) {
      const pageData = extractedPages[idx];
      const pct = 66 + Math.floor(((idx + 1) / extractedPages.length) * 20);
      onProgress?.(pct, `Formatting Word layout for page ${idx + 1} of ${extractedPages.length}...`);

      const maxContentWidthPt = Math.max(240, pageData.widthPt - marginPt * 2);
      const blocks: PageBlock[] = [];
      let consumedSpans = new Set<TextSpan>();

      if (detectTables) {
        const gridResult = detectGridTables(pageData);
        blocks.push(...gridResult.tables);
        consumedSpans = gridResult.consumedSpans;
      }

      const remainingSpans = pageData.spans.filter((s) => !consumedSpans.has(s) && s.text.trim().length > 0);
      const rawLines = groupSpansIntoLines(remainingSpans);

      let consumedLines = new Set<TextLine>();
      if (detectTables) {
        const colResult = detectColumnarTables(rawLines, pageData.widthPt);
        blocks.push(...colResult.tables);
        consumedLines = colResult.consumedLines;
      }

      const paragraphLines = rawLines.filter((l) => !consumedLines.has(l));
      const paraBlocks = buildParagraphBlocks(paragraphLines, pageData.widthPt, bodyFontSize);
      blocks.push(...paraBlocks);

      for (const img of pageData.images) {
        blocks.push({
          kind: "image",
          top: img.top,
          bottom: img.top + img.heightPt,
          image: img,
        });
      }

      blocks.sort((a, b) => a.top - b.top);

      const pageChildren: Array<Paragraph | Table> = [];
      for (const blk of blocks) {
        if (blk.kind === "table") {
          pageChildren.push(renderTableBlock(blk, maxContentWidthPt));
          totalTables++;
        } else if (blk.kind === "paragraph") {
          const { paragraph, isHeading } = renderParagraphBlock(blk, pageData.widthPt, bodyFontSize);
          pageChildren.push(paragraph);
          totalParagraphs++;
          if (isHeading) totalHeadings++;
        } else if (blk.kind === "image") {
          const targetWPt = Math.min(blk.image.widthPt, maxContentWidthPt);
          const scaleRatio = targetWPt / Math.max(1, blk.image.widthPt);
          const targetHPt = Math.min(
            blk.image.heightPt * scaleRatio,
            Math.max(100, pageData.heightPt - marginPt * 2)
          );
          const widthPx = Math.max(16, Math.round(targetWPt * PT_TO_PX_96));
          const heightPx = Math.max(16, Math.round(targetHPt * PT_TO_PX_96));

          pageChildren.push(
            new Paragraph({
              spacing: { before: 80, after: 120 },
              alignment: AlignmentType.CENTER,
              children: [
                new ImageRun({
                  type: blk.image.imageType,
                  data: blk.image.bytes,
                  transformation: { width: widthPx, height: heightPx },
                }),
              ],
            })
          );
          totalImages++;
        }
      }

      if (pageChildren.length === 0) {
        pageChildren.push(new Paragraph({ text: "" }));
      }

      // Group pages into same section when page dimensions match within 8pt
      const lastSection = sections[sections.length - 1];
      const samePageSize =
        lastSection &&
        Math.abs(lastSection.widthPt - pageData.widthPt) <= 8 &&
        Math.abs(lastSection.heightPt - pageData.heightPt) <= 8;

      if (samePageSize && lastSection) {
        if (preservePageBreaks) {
          lastSection.children.push(new Paragraph({ children: [new PageBreak()] }));
        }
        lastSection.children.push(...pageChildren);
      } else {
        sections.push({
          widthPt: pageData.widthPt,
          heightPt: pageData.heightPt,
          children: pageChildren,
        });
      }

      // Drop references to intermediate page geometry/buffers once converted into DOCX nodes
      pageData.spans = [];
      pageData.hSegments = [];
      pageData.vSegments = [];
      pageData.fillRects = [];
      pageData.images = [];
    }

    onProgress?.(90, "Packaging OOXML (.docx) archive locally...");
    const docxDocument = new Document({
      creator: "PDFKarlo (Browser-Local)",
      title: file.name.replace(/\.pdf$/i, ""),
      description: "Converted locally in browser via PDFKarlo",
      sections: sections.map((sec) => ({
        properties: {
          page: {
            size: {
              width: Math.round((sec.widthPt || firstPage.widthPt) * PT_TO_TWIPS),
              height: Math.round((sec.heightPt || firstPage.heightPt) * PT_TO_TWIPS),
            },
            margin: {
              top: marginTwips,
              bottom: marginTwips,
              left: marginTwips,
              right: marginTwips,
            },
          },
        },
        children: sec.children,
      })),
    });

    const blob = await Packer.toBlob(docxDocument);
    onProgress?.(100, "Word document ready!");

    const baseName = file.name.replace(/\.pdf$/i, "");
    const finalName = outputFilename || `${baseName}.docx`;

    const stats: PdfToWordStats = {
      pageCount: totalPages,
      paragraphCount: totalParagraphs,
      headingCount: totalHeadings,
      tableCount: totalTables,
      imageCount: totalImages,
      totalCharacters,
      isLikelyScanned,
      warnings,
    };

    return {
      output: {
        id: `pdf-to-word-${Date.now()}`,
        blob,
        filename: finalName.toLowerCase().endsWith(".docx") ? finalName : `${finalName}.docx`,
        fileSizeBytes: blob.size,
        mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        pageCount: totalPages,
      },
      stats,
    };
  }
}
