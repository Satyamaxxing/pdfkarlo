# PDF to Word & Word to PDF — Browser-Local Engines & Known Limitations

## 1. Architecture & Library Evaluation

Both **PDF to Word** (`/pdf-to-word`) and **Word to PDF** (`/word-to-pdf`) execute 100% locally inside the user's web browser with zero server uploads, zero accounts, and permissive open-source licenses:

| Conversion | Selected Libraries | License | Why Selected |
| :--- | :--- | :--- | :--- |
| **PDF → DOCX** | `pdfjs-dist` (`^4.10.38`) + `pdf-lib` (`^1.17.1`) + `docx` (`^9.16.2`) | Apache-2.0 / MIT | `pdfjs-dist` parses text items, font flags, vector gridlines/fills, and image XObjects locally via `/pdf.worker.min.mjs`. `pdf-lib` enforces `%PDF-` signature and encryption checks. `docx` generates standards-compliant `.docx` OOXML packages in browser memory. |
| **DOCX → PDF** | `jszip` (`^3.10.2`) + `docx-preview` (`^0.4.1`) + `modern-screenshot` (`^4.7.0`) + `pdf-lib` (`^1.17.1`) | MIT / Apache-2.0 | `JSZip` + `DOMParser` validates OOXML archives and rejects encrypted or legacy `.doc` files. `docx-preview` preserves styles, tables, lists, headers/footers, and base64 images cleanly. `modern-screenshot` (`font: false`) captures crisp pages locally without external network calls, and `pdf-lib` builds multi-page PDFs with an invisible searchable text layer. |

### Rejected Alternatives
- **Cloud APIs / Server Workers:** Excluded by PDFKarlo's zero-cost, zero-upload browser-local architecture.
- **LibreOffice WASM (`zetajs`):** Excluded due to multi-dozen-megabyte static asset payloads exceeding Cloudflare Pages' 25 MiB per-file limit and slow cold starts.
- **`mammoth` for DOCX → PDF:** Excluded because it intentionally strips visual layout, colors, alignments, borders, and column widths.

---

## 2. Known Conversion Limitations

Perfect 1:1 formatting parity across PDF and Word is not claimed because PDF (fixed visual drawing coordinates) and DOCX (reflowable semantic document structure) are fundamentally different models.

### PDF to Word (`PDF → DOCX`)
1. **Complex Multi-Column & Magazine Layouts:** Overlapping floating boxes, multi-column newspaper layouts, and intricate vector diagrams may simplify into sequential top-to-bottom blocks.
2. **Scanned / Image-Only PDFs:** No cloud or local OCR engine is bundled. Scanned PDFs with little or no embedded text layer are flagged clearly and preserved as embedded page images inside the `.docx` rather than editable text.
3. **Font Substitution:** Embedded PDF fonts not present on the local operating system map to standard Word-compatible families (`Calibri`, `Times New Roman`, `Courier New`), which can change line wrapping slightly.
4. **Borderless & Irregular Tables:** Bordered tables and aligned multi-column schedules are reconstructed as native Word tables, but irregular borderless layouts or rotated text may revert to paragraphs.
5. **Encrypted / Corrupted Files:** Password-protected PDFs and files failing `%PDF-` header validation are cleanly rejected.

### Word to PDF (`DOCX → PDF`)
1. **Supported Input Formats:** Only unencrypted `.docx` (OOXML) files up to 100 MB (max 500 pages) are supported. Legacy binary `.doc` (Word 97–2003), `.rtf`, `.odt`, and password-encrypted `.docx` files are rejected with clear guidance. Note that large, image-dense `.docx` conversions render HTML snapshots per page in the browser, so files near 75–100 MB take longer (around 20–30 seconds on desktop) and require sufficient device RAM.
2. **Font Substitution:** Proprietary desktop Microsoft Word fonts not installed on the user's device fall back to system equivalents, which may slightly shift line breaks or page counts.
3. **Legacy Vector Graphics & Advanced Word Features:** Windows Metafiles (`.emf`/`.wmf`) cannot render natively in browsers; dynamic TOC page numbers, VBA macros, SmartArt, and tracked-change balloons may render with differences.
4. **Output Composition:** Output PDF pages are rendered from high-resolution browser layout snapshots with an optional invisible searchable text layer (`TextRenderingMode.Invisible`) for standard Latin/WinAnsi text; non-WinAnsi scripts remain visually crisp in the page image but are skipped in the invisible text layer.
