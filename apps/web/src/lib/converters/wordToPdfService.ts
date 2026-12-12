// Client-side Word (.docx) to PDF conversion service.
/**
 * Client-Side Word to PDF (.docx -> .pdf) Conversion Engine
 *
 * Runs 100% locally in the browser using:
 * - JSZip + DOMParser: strict .docx validation, encryption/legacy .doc detection, structural audit
 * - docx-preview (Apache-2.0): faithful OOXML layout rendering (styles, headings, lists, tables, images, headers/footers)
 * - modern-screenshot (MIT, font:false for zero network calls): pixel-accurate DOM-to-PNG page capture
 * - pdf-lib (MIT): exact PDF page generation + invisible searchable text layer
 */

import JSZip from "jszip";
import { renderAsync } from "docx-preview";
import { domToPng, domToJpeg } from "modern-screenshot";
import {
  PDFDocument,
  StandardFonts,
  TextRenderingMode,
  popGraphicsState,
  pushGraphicsState,
  setTextRenderingMode,
} from "pdf-lib";
import {
  MAX_FILE_SIZE_BYTES,
  MAX_TOTAL_PAGES,
  FileSizeLimitError,
  PageCountLimitError,
  EncryptedDocxError,
  CorruptedDocxError,
  UnsupportedDocFormatError,
  ProgressCallback,
  WordToPdfInspection,
  WordToPdfOptions,
  WordToPdfPagePreview,
  WordToPdfResult,
  WordToPdfStats,
} from "./types";

const PX_TO_PT = 72 / 96;

interface ParsedDocxMetadata {
  paragraphCount: number;
  tableCount: number;
  imageCount: number;
  warnings: string[];
}

interface PageSliceSpec {
  sectionIndex: number;
  pageW: number;
  pageH: number;
  padTop: number;
  padRight: number;
  padBottom: number;
  padLeft: number;
  sliceStart: number;
  sliceEnd: number;
  isWholeSection: boolean;
}

interface PositionedTextRun {
  text: string;
  xPx: number;
  bottomPx: number;
  fontSizePx: number;
}

function bufferContainsAsciiOrUtf16(bytes: Uint8Array, needle: string): boolean {
  const limit = Math.min(bytes.length, 262144);
  let ascii = "";
  let stripped = "";
  for (let i = 0; i < limit; i++) {
    const b = bytes[i];
    if (b >= 32 && b <= 126) {
      ascii += String.fromCharCode(b);
      stripped += String.fromCharCode(b);
    } else if (b !== 0) {
      ascii += " ";
    }
  }
  return ascii.includes(needle) || stripped.includes(needle);
}

/**
 * Validates .docx magic bytes, rejects encrypted/legacy .doc/other Office formats,
 * verifies ZIP + word/document.xml well-formedness, and extracts structural counts.
 */
export async function validateAndInspectDocx(
  filename: string,
  buffer: ArrayBuffer
): Promise<ParsedDocxMetadata> {
  if (buffer.byteLength > MAX_FILE_SIZE_BYTES) {
    throw new FileSizeLimitError(filename, buffer.byteLength, MAX_FILE_SIZE_BYTES);
  }

  if (buffer.byteLength < 32) {
    throw new CorruptedDocxError(filename, "File is too small to be a valid .docx document.");
  }

  const bytes = new Uint8Array(buffer);

  // Check OLE2 Compound Binary signature (D0 CF 11 E0 A1 B1 1A E1) -> Encrypted .docx OR Legacy .doc
  const isOle2 =
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0 &&
    bytes[4] === 0xa1 &&
    bytes[5] === 0xb1 &&
    bytes[6] === 0x1a &&
    bytes[7] === 0xe1;

  if (isOle2) {
    if (
      bufferContainsAsciiOrUtf16(bytes, "EncryptedPackage") ||
      bufferContainsAsciiOrUtf16(bytes, "EncryptionInfo")
    ) {
      throw new EncryptedDocxError(filename);
    }
    throw new UnsupportedDocFormatError(
      `Legacy binary .doc files ("${filename}") are not supported in browser-local conversion. Please open the file in Microsoft Word, Google Docs, or LibreOffice and save it as .docx.`
    );
  }

  // Check PDF or RTF accidental upload
  const headerAscii = String.fromCharCode(...bytes.slice(0, 8));
  if (headerAscii.startsWith("%PDF-")) {
    throw new UnsupportedDocFormatError(
      `"${filename}" is a PDF file, not a Word (.docx) document. Use our PDF to Word tool to convert PDFs.`
    );
  }
  if (headerAscii.startsWith("{\\rtf")) {
    throw new UnsupportedDocFormatError(
      `Rich Text Format (.rtf) files like "${filename}" are not supported directly. Please save as .docx first.`
    );
  }

  // Must start with ZIP magic signature "PK"
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    if (filename.toLowerCase().endsWith(".doc")) {
      throw new UnsupportedDocFormatError(
        `Legacy .doc files are not supported. Please convert "${filename}" to .docx first.`
      );
    }
    throw new CorruptedDocxError(filename, "File does not contain a valid ZIP/.docx archive signature.");
  }

  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(buffer);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new CorruptedDocxError(filename, msg);
  }

  const docXmlEntry = zip.file("word/document.xml");
  if (!docXmlEntry) {
    if (zip.file("xl/workbook.xml")) {
      throw new UnsupportedDocFormatError(
        `"${filename}" appears to be an Excel (.xlsx) spreadsheet, not a Word (.docx) document.`
      );
    }
    if (zip.file("ppt/presentation.xml")) {
      throw new UnsupportedDocFormatError(
        `"${filename}" appears to be a PowerPoint (.pptx) presentation, not a Word (.docx) document.`
      );
    }
    if (zip.file("content.xml") && zip.file("mimetype")) {
      throw new UnsupportedDocFormatError(
        `OpenDocument (.odt) files like "${filename}" are not supported directly. Please save as .docx first.`
      );
    }
    throw new UnsupportedDocFormatError(
      `"${filename}" is not a valid Word (.docx) document (missing word/document.xml).`
    );
  }

  let docXmlText: string;
  try {
    docXmlText = await docXmlEntry.async("string");
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new CorruptedDocxError(filename, `Unable to extract word/document.xml (${msg}).`);
  }

  if (typeof DOMParser !== "undefined") {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(docXmlText, "application/xml");
    const parseError = xmlDoc.querySelector("parsererror");
    if (parseError) {
      throw new CorruptedDocxError(filename, "Malformed XML inside word/document.xml.");
    }
  }

  const paragraphCount = (docXmlText.match(/<w:p[\s>]/g) || []).length;
  const tableCount = (docXmlText.match(/<w:tbl[\s>]/g) || []).length;
  const mediaFiles = Object.keys(zip.files).filter((k) => k.startsWith("word/media/") && !zip.files[k].dir);
  const imageCount = mediaFiles.length;

  const warnings: string[] = [];
  if (mediaFiles.some((f) => /\.(emf|wmf)$/i.test(f))) {
    warnings.push(
      "This document contains legacy Windows Metafile (.emf/.wmf) vector graphics, which browsers cannot render natively."
    );
  }

  return { paragraphCount, tableCount, imageCount, warnings };
}

async function waitForContainerImages(container: HTMLElement): Promise<void> {
  const imgs = Array.from(container.querySelectorAll("img"));
  await Promise.all(
    imgs.map(async (img) => {
      try {
        if (!img.complete) {
          await new Promise<void>((resolve) => {
            const timer = setTimeout(resolve, 3000);
            img.addEventListener(
              "load",
              () => {
                clearTimeout(timer);
                resolve();
              },
              { once: true }
            );
            img.addEventListener(
              "error",
              () => {
                clearTimeout(timer);
                resolve();
              },
              { once: true }
            );
          });
        }
        if (typeof img.decode === "function") {
          await img.decode().catch(() => {});
        }
      } catch {
        // ignore single broken image decode
      }
    })
  );
}

/**
 * Collects clean break positions inside a docx-preview <article> so multi-page flowing
 * content never slices lines of text or table rows in half.
 */
function computeSectionSlices(section: HTMLElement, sectionIndex: number): PageSliceSpec[] {
  const cs = getComputedStyle(section);
  const secRect = section.getBoundingClientRect();
  const pageW = Math.max(200, secRect.width || 793.72);
  const parsedMinH = parseFloat(cs.minHeight);
  const pageH = Math.max(200, Number.isFinite(parsedMinH) && parsedMinH > 100 ? parsedMinH : secRect.height || 1122.53);
  const padTop = parseFloat(cs.paddingTop) || 0;
  const padRight = parseFloat(cs.paddingRight) || 0;
  const padBottom = parseFloat(cs.paddingBottom) || 0;
  const padLeft = parseFloat(cs.paddingLeft) || 0;

  if (secRect.height <= pageH + 4) {
    return [
      {
        sectionIndex,
        pageW,
        pageH,
        padTop,
        padRight,
        padBottom,
        padLeft,
        sliceStart: 0,
        sliceEnd: secRect.height,
        isWholeSection: true,
      },
    ];
  }

  const headerEl = section.querySelector(":scope > header") as HTMLElement | null;
  const footerEl = section.querySelector(":scope > footer") as HTMLElement | null;
  const headerH = headerEl ? headerEl.getBoundingClientRect().height : 0;
  const footerH = footerEl ? footerEl.getBoundingClientRect().height : 0;

  const effectiveTopPad = Math.max(padTop, headerH > 0 ? headerH + 24 : padTop);
  const effectiveBottomPad = Math.max(padBottom, footerH > 0 ? footerH + 24 : padBottom);
  const contentMaxH = Math.max(100, pageH - effectiveTopPad - effectiveBottomPad);

  const article = (section.querySelector(":scope > article") as HTMLElement | null) || section;
  const artRect = article.getBoundingClientRect();
  const totalArtH = artRect.height;

  // Gather atomic bottom coordinates (block elements, table rows, AND line rects inside long paragraphs)
  const atomicBottoms: number[] = [];
  const blockEls = article.querySelectorAll("p, h1, h2, h3, h4, h5, h6, li, tr, img");
  blockEls.forEach((el) => {
    if (el.tagName === "P" && el.closest("tr")) return;
    const r = el.getBoundingClientRect();
    if (r.height > 0) {
      atomicBottoms.push(r.bottom - artRect.top);
    }
    // Also add line-box bottoms inside tall paragraphs not inside tables so long paragraphs break cleanly between lines
    if (
      (el.tagName === "P" || el.tagName === "LI") &&
      !el.closest("table") &&
      r.height > 48
    ) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        if (!node.textContent?.trim()) continue;
        try {
          const range = document.createRange();
          range.selectNodeContents(node);
          const rects = range.getClientRects();
          for (let i = 0; i < rects.length; i++) {
            const lr = rects[i];
            if (lr.height > 0) {
              atomicBottoms.push(lr.bottom - artRect.top);
            }
          }
        } catch {
          // ignore range failure
        }
      }
    }
  });

  const slices: PageSliceSpec[] = [];
  let curTop = 0;
  while (curTop < totalArtH - 2) {
    const maxBottom = curTop + contentMaxH;
    if (totalArtH <= maxBottom + 2) {
      slices.push({
        sectionIndex,
        pageW,
        pageH,
        padTop: effectiveTopPad,
        padRight,
        padBottom: effectiveBottomPad,
        padLeft,
        sliceStart: curTop,
        sliceEnd: totalArtH,
        isWholeSection: false,
      });
      break;
    }

    let bestEnd = curTop;
    for (const bottom of atomicBottoms) {
      if (bottom <= maxBottom + 0.5 && bottom > bestEnd) {
        bestEnd = bottom;
      }
    }

    if (bestEnd <= curTop + 20) {
      bestEnd = maxBottom;
    }

    slices.push({
      sectionIndex,
      pageW,
      pageH,
      padTop: effectiveTopPad,
      padRight,
      padBottom: effectiveBottomPad,
      padLeft,
      sliceStart: curTop,
      sliceEnd: bestEnd,
      isWholeSection: false,
    });
    curTop = bestEnd;
  }

  return slices;
}

const TRANSPARENT_1PX_DATA_URL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

function buildCaptureFrameForSlice(
  sections: HTMLElement[],
  slice: PageSliceSpec,
  stylesHtml: string
): { frame: HTMLDivElement; viewportEl: HTMLElement } {
  const origSection = sections[slice.sectionIndex];

  const frame = document.createElement("div");
  frame.style.width = `${slice.pageW}px`;
  frame.style.height = `${slice.pageH}px`;
  frame.style.background = "#ffffff";
  frame.style.position = "relative";
  frame.style.overflow = "hidden";
  frame.style.boxSizing = "border-box";
  frame.style.margin = "0";
  frame.innerHTML = stylesHtml;

  if (slice.isWholeSection) {
    const clonedSec = origSection.cloneNode(true) as HTMLElement;
    clonedSec.style.margin = "0";
    clonedSec.style.boxShadow = "none";
    clonedSec.style.width = `${slice.pageW}px`;
    clonedSec.style.minHeight = `${slice.pageH}px`;
    clonedSec.style.height = `${slice.pageH}px`;
    frame.appendChild(clonedSec);
    return { frame, viewportEl: clonedSec };
  }

  const secWrap = document.createElement("section");
  secWrap.className = origSection.className;
  secWrap.style.width = `${slice.pageW}px`;
  secWrap.style.height = `${slice.pageH}px`;
  secWrap.style.minHeight = `${slice.pageH}px`;
  secWrap.style.padding = "0";
  secWrap.style.margin = "0";
  secWrap.style.position = "relative";
  secWrap.style.boxShadow = "none";
  secWrap.style.background = "#ffffff";

  const origHeader = origSection.querySelector(":scope > header") as HTMLElement | null;
  if (origHeader) {
    const clonedHeader = origHeader.cloneNode(true) as HTMLElement;
    clonedHeader.style.position = "absolute";
    clonedHeader.style.top = "16px";
    clonedHeader.style.left = `${slice.padLeft}px`;
    clonedHeader.style.right = `${slice.padRight}px`;
    secWrap.appendChild(clonedHeader);
  }

  const sliceH = Math.max(20, slice.sliceEnd - slice.sliceStart);
  const viewport = document.createElement("div");
  viewport.style.position = "absolute";
  viewport.style.top = `${slice.padTop}px`;
  viewport.style.left = `${slice.padLeft}px`;
  viewport.style.width = `${Math.max(100, slice.pageW - slice.padLeft - slice.padRight)}px`;
  viewport.style.height = `${sliceH}px`;
  viewport.style.overflow = "hidden";

  const origArticle = (origSection.querySelector(":scope > article") as HTMLElement | null) || origSection;
  const origArtRect = origArticle.getBoundingClientRect();
  const origImgs = Array.from(origArticle.querySelectorAll("img"));
  const imgVisibility = origImgs.map((img) => {
    const r = img.getBoundingClientRect();
    const top = r.top - origArtRect.top;
    const bottom = r.bottom - origArtRect.top;
    return {
      visible: bottom >= slice.sliceStart - 4 && top <= slice.sliceEnd + 4,
      width: r.width,
      height: r.height,
    };
  });

  const clonedArt = origArticle.cloneNode(true) as HTMLElement;
  // Stub off-screen images with a 1px placeholder (preserving box dimensions) so SVG capture
  // never serializes dozens of off-screen multi-megabyte data URLs per page.
  const clonedImgs = Array.from(clonedArt.querySelectorAll("img"));
  for (let idx = 0; idx < clonedImgs.length; idx++) {
    const info = imgVisibility[idx];
    if (info && !info.visible) {
      const cImg = clonedImgs[idx];
      if (info.width > 0) cImg.style.width = `${info.width}px`;
      if (info.height > 0) cImg.style.height = `${info.height}px`;
      cImg.src = TRANSPARENT_1PX_DATA_URL;
    }
  }

  clonedArt.className = origArticle.className;
  clonedArt.style.marginTop = `${-slice.sliceStart}px`;
  viewport.appendChild(clonedArt);
  secWrap.appendChild(viewport);

  const origFooter = origSection.querySelector(":scope > footer") as HTMLElement | null;
  if (origFooter) {
    const clonedFooter = origFooter.cloneNode(true) as HTMLElement;
    clonedFooter.style.position = "absolute";
    clonedFooter.style.bottom = "16px";
    clonedFooter.style.left = `${slice.padLeft}px`;
    clonedFooter.style.right = `${slice.padRight}px`;
    secWrap.appendChild(clonedFooter);
  }

  frame.appendChild(secWrap);
  return { frame, viewportEl: viewport };
}

function sanitizeWinAnsiText(input: string): string {
  const normalized = input
    .replace(/\u00a0/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u2022/g, "*")
    .replace(/\s+/g, " ");

  let out = "";
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);
    if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff)) {
      out += normalized[i];
    }
  }
  return out;
}

function collectVisibleTextRuns(frame: HTMLElement, viewportEl: HTMLElement): PositionedTextRun[] {
  const frameRect = frame.getBoundingClientRect();
  const vpRect = viewportEl.getBoundingClientRect();
  const runs: PositionedTextRun[] = [];
  const walker = document.createTreeWalker(frame, NodeFilter.SHOW_TEXT);

  let node: Node | null;
  while ((node = walker.nextNode())) {
    const raw = node.textContent;
    if (!raw || !raw.trim()) continue;
    const parent = node.parentElement;
    if (!parent || parent.tagName === "STYLE" || parent.tagName === "SCRIPT") continue;

    const cs = getComputedStyle(parent);
    const fontSizePx = Math.max(6, parseFloat(cs.fontSize) || 12);

    try {
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = range.getClientRects();
      if (rects.length === 0) continue;

      if (rects.length === 1) {
        const r = rects[0];
        if (r.width <= 0 || r.height <= 0) continue;
        if (r.bottom < vpRect.top + 1 || r.top > vpRect.bottom - 1) continue;
        if (r.top < frameRect.top - 1 || r.bottom > frameRect.bottom + 1) continue;

        const clean = sanitizeWinAnsiText(raw).trim();
        if (!clean) continue;
        runs.push({
          text: clean,
          xPx: r.left - frameRect.left,
          bottomPx: r.bottom - frameRect.top,
          fontSizePx,
        });
      } else {
        // Multi-line text node: group word tokens by visual line top coordinate
        const tokenRegex = /\S+\s*/g;
        let match: RegExpExecArray | null;
        let curLineTop: number | null = null;
        let curLineLeft = 0;
        let curLineBottom = 0;
        let curLineText = "";

        const flushLine = () => {
          const clean = sanitizeWinAnsiText(curLineText).trim();
          if (clean && curLineBottom >= vpRect.top + 1 && curLineTop !== null && curLineTop <= vpRect.bottom - 1) {
            if (curLineTop >= frameRect.top - 1 && curLineBottom <= frameRect.bottom + 1) {
              runs.push({
                text: clean,
                xPx: curLineLeft - frameRect.left,
                bottomPx: curLineBottom - frameRect.top,
                fontSizePx,
              });
            }
          }
        };

        while ((match = tokenRegex.exec(raw)) !== null) {
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const tokRect = range.getBoundingClientRect();
          if (tokRect.height <= 0) continue;

          if (curLineTop === null || Math.abs(tokRect.top - curLineTop) > fontSizePx * 0.45) {
            flushLine();
            curLineTop = tokRect.top;
            curLineLeft = tokRect.left;
            curLineBottom = tokRect.bottom;
            curLineText = match[0];
          } else {
            curLineText += match[0];
            curLineBottom = Math.max(curLineBottom, tokRect.bottom);
          }
        }
        flushLine();
      }
    } catch {
      // ignore range errors
    }
  }

  return runs;
}

async function renderDocxIntoHiddenSandbox(buffer: ArrayBuffer): Promise<{
  sandbox: HTMLDivElement;
  sections: HTMLElement[];
  stylesHtml: string;
}> {
  const sandbox = document.createElement("div");
  sandbox.setAttribute("aria-hidden", "true");
  sandbox.style.position = "fixed";
  sandbox.style.left = "-99999px";
  sandbox.style.top = "0";
  sandbox.style.width = "1200px";
  sandbox.style.pointerEvents = "none";
  sandbox.style.zIndex = "-1";
  sandbox.style.background = "#ffffff";

  const styleHost = document.createElement("div");
  const bodyHost = document.createElement("div");
  sandbox.appendChild(styleHost);
  sandbox.appendChild(bodyHost);
  document.body.appendChild(sandbox);

  await renderAsync(buffer, bodyHost, styleHost, {
    className: "docx",
    inWrapper: false,
    ignoreWidth: false,
    ignoreHeight: false,
    ignoreFonts: false,
    breakPages: true,
    renderHeaders: true,
    renderFooters: true,
    renderFootnotes: true,
    renderEndnotes: true,
    useBase64URL: true,
  });

  await waitForContainerImages(bodyHost);

  const sections = Array.from(bodyHost.querySelectorAll("section.docx")) as HTMLElement[];
  const stylesHtml = Array.from(styleHost.querySelectorAll("style"))
    .map((s) => s.outerHTML)
    .join("\n");

  return { sandbox, sections, stylesHtml };
}

export class WordToPdfService {
  /**
   * Validates the .docx archive and renders lightweight page preview thumbnails locally.
   */
  public static async inspect(
    file: File,
    onProgress?: ProgressCallback
  ): Promise<WordToPdfInspection> {
    onProgress?.(10, "Validating .docx structure locally...");
    const buffer = await file.arrayBuffer();
    const meta = await validateAndInspectDocx(file.name, buffer);

    if (typeof document === "undefined") {
      throw new UnsupportedDocFormatError("Browser DOM environment is required for Word to PDF rendering.");
    }

    onProgress?.(35, "Rendering Word document layout...");
    const { sandbox, sections, stylesHtml } = await renderDocxIntoHiddenSandbox(buffer);

    try {
      const slices: PageSliceSpec[] = [];
      for (let sIdx = 0; sIdx < sections.length; sIdx++) {
        slices.push(...computeSectionSlices(sections[sIdx], sIdx));
      }

      if (slices.length === 0) {
        throw new CorruptedDocxError(file.name, "No renderable pages were found in the document.");
      }
      if (slices.length > MAX_TOTAL_PAGES) {
        throw new PageCountLimitError(slices.length, MAX_TOTAL_PAGES);
      }

      const previews: WordToPdfPagePreview[] = [];
      for (let i = 0; i < slices.length; i++) {
        const sl = slices[i];
        const pct = 45 + Math.floor(((i + 1) / slices.length) * 50);
        onProgress?.(pct, `Preparing preview for page ${i + 1} of ${slices.length}...`);

        const { frame } = buildCaptureFrameForSlice(sections, sl, stylesHtml);
        sandbox.appendChild(frame);
        try {
          const previewDataUrl = await domToJpeg(frame, {
            scale: 0.45,
            quality: 0.85,
            backgroundColor: "#ffffff",
            font: false,
          });
          previews.push({
            pageNumber: i + 1,
            widthPx: sl.pageW,
            heightPx: sl.pageH,
            previewDataUrl,
          });
        } finally {
          if (frame.parentNode) frame.parentNode.removeChild(frame);
        }
      }

      onProgress?.(100, "Preview ready!");
      return {
        filename: file.name,
        fileSizeBytes: file.size,
        pageCount: previews.length,
        paragraphCount: meta.paragraphCount,
        tableCount: meta.tableCount,
        imageCount: meta.imageCount,
        previews,
        warnings: meta.warnings,
      };
    } finally {
      if (sandbox.parentNode) sandbox.parentNode.removeChild(sandbox);
    }
  }

  /**
   * Renders a high-resolution preview of a single .docx page for the zoom modal.
   */
  public static async renderSinglePageHighRes(
    file: File,
    pageNumber: number
  ): Promise<string | null> {
    const buffer = await file.arrayBuffer();
    await validateAndInspectDocx(file.name, buffer);
    const { sandbox, sections, stylesHtml } = await renderDocxIntoHiddenSandbox(buffer);

    try {
      const slices: PageSliceSpec[] = [];
      for (let sIdx = 0; sIdx < sections.length; sIdx++) {
        slices.push(...computeSectionSlices(sections[sIdx], sIdx));
      }
      const target = slices[pageNumber - 1];
      if (!target) return null;

      const { frame } = buildCaptureFrameForSlice(sections, target, stylesHtml);
      sandbox.appendChild(frame);
      try {
        return await domToPng(frame, {
          scale: 1.5,
          backgroundColor: "#ffffff",
          font: false,
        });
      } finally {
        if (frame.parentNode) frame.parentNode.removeChild(frame);
      }
    } finally {
      if (sandbox.parentNode) sandbox.parentNode.removeChild(sandbox);
    }
  }

  /**
   * Converts a .docx document into a multi-page PDF locally in the browser.
   */
  public static async convert(
    file: File,
    options: WordToPdfOptions = {},
    onProgress?: ProgressCallback
  ): Promise<WordToPdfResult> {
    const {
      includeSearchableText = true,
      qualityScale = 2,
      outputFilename,
    } = options;

    onProgress?.(5, "Validating .docx file locally...");
    let buffer: ArrayBuffer | null = await file.arrayBuffer();
    const meta = await validateAndInspectDocx(file.name, buffer);

    if (typeof document === "undefined") {
      throw new UnsupportedDocFormatError("Browser DOM environment is required for Word to PDF conversion.");
    }

    onProgress?.(15, "Rendering Word formatting, tables, and images...");
    const { sandbox, sections, stylesHtml } = await renderDocxIntoHiddenSandbox(buffer);
    buffer = null; // Release raw zip ArrayBuffer once DOM layout is rendered

    try {
      const slices: PageSliceSpec[] = [];
      for (let sIdx = 0; sIdx < sections.length; sIdx++) {
        slices.push(...computeSectionSlices(sections[sIdx], sIdx));
      }

      if (slices.length === 0) {
        throw new CorruptedDocxError(file.name, "No renderable pages were found in the document.");
      }
      if (slices.length > MAX_TOTAL_PAGES) {
        throw new PageCountLimitError(slices.length, MAX_TOTAL_PAGES);
      }

      const pdfDoc = await PDFDocument.create();
      pdfDoc.setCreator("PDFKarlo (Browser-Local)");
      pdfDoc.setProducer("PDFKarlo Client Engine");
      pdfDoc.setTitle(file.name.replace(/\.docx$/i, ""));

      const helveticaFont = includeSearchableText
        ? await pdfDoc.embedFont(StandardFonts.Helvetica)
        : null;

      let totalSearchableRuns = 0;
      // Adaptive scale keeps memory bounded on dense multi-page documents
      const effectiveScale = slices.length > 30 ? Math.min(qualityScale, 1.5) : qualityScale;

      for (let i = 0; i < slices.length; i++) {
        const sl = slices[i];
        const pct = 25 + Math.floor(((i + 1) / slices.length) * 65);
        onProgress?.(pct, `Rendering PDF page ${i + 1} of ${slices.length}...`);

        const { frame, viewportEl } = buildCaptureFrameForSlice(sections, sl, stylesHtml);
        sandbox.appendChild(frame);

        try {
          const textRuns = includeSearchableText ? collectVisibleTextRuns(frame, viewportEl) : [];
          // JPEG embeds raw DCT stream directly into pdf-lib without expensive JS RGBA inflate/deflate
          const jpgDataUrl = await domToJpeg(frame, {
            scale: effectiveScale,
            quality: 0.93,
            backgroundColor: "#ffffff",
            font: false,
          });

          const base64 = jpgDataUrl.split(",")[1];
          if (!base64) {
            throw new Error(`Failed to encode page ${i + 1} image.`);
          }
          const binStr = atob(base64);
          const jpgBytes = new Uint8Array(binStr.length);
          for (let b = 0; b < binStr.length; b++) {
            jpgBytes[b] = binStr.charCodeAt(b);
          }

          const embeddedJpg = await pdfDoc.embedJpg(jpgBytes);
          const pageWPt = sl.pageW * PX_TO_PT;
          const pageHPt = sl.pageH * PX_TO_PT;
          const pdfPage = pdfDoc.addPage([pageWPt, pageHPt]);

          pdfPage.drawImage(embeddedJpg, {
            x: 0,
            y: 0,
            width: pageWPt,
            height: pageHPt,
          });

          if (helveticaFont && textRuns.length > 0) {
            pdfPage.pushOperators(pushGraphicsState(), setTextRenderingMode(TextRenderingMode.Invisible));
            for (const run of textRuns) {
              const xPt = Math.max(0, run.xPx * PX_TO_PT);
              const sizePt = Math.max(4, Math.min(72, run.fontSizePx * PX_TO_PT));
              const yPt = Math.max(0, pageHPt - run.bottomPx * PX_TO_PT + sizePt * 0.15);
              try {
                pdfPage.drawText(run.text, {
                  x: xPt,
                  y: yPt,
                  size: sizePt,
                  font: helveticaFont,
                });
                totalSearchableRuns++;
              } catch {
                // Skip non-WinAnsi fragments safely; visual layer still displays all Unicode scripts
              }
            }
            pdfPage.pushOperators(popGraphicsState());
          }
        } finally {
          if (frame.parentNode) frame.parentNode.removeChild(frame);
        }
      }

      onProgress?.(94, "Finalizing PDF byte stream locally...");
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
      onProgress?.(100, "PDF ready for download!");

      const baseName = file.name.replace(/\.docx$/i, "");
      const finalName = outputFilename || `${baseName}.pdf`;

      const stats: WordToPdfStats = {
        pageCount: slices.length,
        paragraphCount: meta.paragraphCount,
        tableCount: meta.tableCount,
        imageCount: meta.imageCount,
        hasSearchableTextLayer: totalSearchableRuns > 0,
        warnings: meta.warnings,
      };

      return {
        output: {
          id: `word-to-pdf-${Date.now()}`,
          blob,
          filename: finalName.toLowerCase().endsWith(".pdf") ? finalName : `${finalName}.pdf`,
          fileSizeBytes: blob.size,
          mimeType: "application/pdf",
          pageCount: slices.length,
        },
        stats,
      };
    } finally {
      if (sandbox.parentNode) sandbox.parentNode.removeChild(sandbox);
    }
  }
}
