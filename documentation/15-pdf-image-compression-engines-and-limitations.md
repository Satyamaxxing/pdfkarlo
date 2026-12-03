# PDF to JPG, JPG to PDF & Compress PDF — Architecture & Known Limitations

All three tools execute 100% client-side in browser memory with zero server uploads, zero external APIs, and permissive open-source dependencies (`pdf-lib` MIT, `pdfjs-dist` Apache-2.0, `jszip` MIT).

---

## 1. PDF to JPG (`/pdf-to-jpg`)

### Architecture
- **Validation & Previews:** Uses `loadPdfSafely` (`%PDF-` signature, encryption blocking, 100 MB & 500 page caps) and `PdfThumbnailService` (`/pdf.worker.min.mjs`).
- **Rendering:** Sequentially renders all or selected pages onto a single reused HTML5 `<canvas>` (`alpha: false`, white `#ffffff` fill) respecting page orientation (`/Rotate`) and exact aspect ratio.
- **Presets:** Standard (`1.5× / ~108 DPI`, q=0.85), High (`2.0× / ~144 DPI`, q=0.92), Ultra Crisp (`3.0× / ~216 DPI`, q=0.95).
- **Downloads:** Supports individual per-page `.jpg` download buttons and one-click `.zip` archive packaging via `JSZip` (`compression: "STORE"`).

### Known Limitations
1. Exported files are raster JPEG images, not editable text or vector objects.
2. Giant pages (architectural/poster PDFs) are bounded to `16,000,000` canvas pixels per page (~4000×4000) to avoid mobile/desktop canvas allocation failures.
3. Password-protected PDFs must be unlocked before conversion.

---

## 2. JPG to PDF (`/jpg-to-pdf`)

### Architecture
- **Strict Format Enforcement:** Validates `.jpg`/`.jpeg` extension, binary `FF D8 FF` JPEG magic bytes, and actual image decode before workspace entry. Non-JPG formats (such as `.png`, `.webp`, `.gif`) are rejected with clear guidance rather than silently failing or forcing broken conversions.
- **Memory & EXIF Hygiene:** UI previews use revocable object URLs (`URL.createObjectURL`) without keeping duplicate `ArrayBuffer`s in React state. Parses JPEG EXIF orientation (`0x0112`): standard orientation-1 JPEGs are embedded raw via `pdfDoc.embedJpg` without recompression inside the Web Worker (`JPG_TO_PDF` with Transferables), while rotated smartphone photos (`orientation !== 1`) are normalized upright cleanly.
- **Limits:** `100 MB` per individual image, **`200 MB` combined aggregate upload cap**, and `500` images max per PDF.

### Known Limitations
1. Only `.jpg` / `.jpeg` images are accepted in this tool; PNG/WebP/HEIC require separate format encoders.
2. Output PDFs contain embedded raster image pages without OCR text extraction.

---

## 3. Compress PDF (`/compress`)

### Architecture (Why Not Naive Resave or Page-to-JPEG Rasterization)
- Simply calling `pdfDoc.save()` does not compress embedded images and can leave bloated PDFs unchanged or slightly larger.
- Rasterizing entire PDF pages into JPEGs destroys selectable text, hyperlinks, vector sharpness, and annotations.
- Instead, PDFKarlo performs **targeted, structure-preserving optimization**:
  1. **Pre-Compression Analysis:** Scans indirect objects to report embedded image count, image stream bytes, and metadata/thumbnail bloat before running optimization.
  2. **In-Place Image XObject Optimization:** Decodes eligible embedded raster XObjects (`/DCTDecode` JPEG and lossless `/FlateDecode` RGB/Grayscale images with 8 bpc, skipping masks/indexed/CMYK/JPX to prevent color shifts or broken transparency), downsamples above preset dimension caps, and re-encodes via JPEG **only when** byte savings exceed the preset threshold.
  3. **Safe Bloat Pruning & Stream Compaction:** Prunes bloated catalog XMP `/Metadata`, `/PieceInfo`, and page `/Thumb` thumbnails in Recommended & High presets while preserving bookmarks, links (`/Annots`), forms, fonts, and page `/Contents`. Deflates unfiltered non-image streams via Web `CompressionStream("deflate")` and saves with `useObjectStreams: true`.
  4. **Honest Metrics:** Always shows exact original size, compressed size, and actual reduction or slight increase without claiming fake savings.

### Known Limitations
1. **Lossy Image Recompression:** Embedded RGB/Grayscale images compressed using **Light** (`25/100`, `q=0.86`, `2400px`, metadata preserved), **Recommended** (`55/100`, `q=0.72`, `1650px`, metadata trimmed), **Strong** (`85/100`, `q=0.50`, `1100px`, metadata trimmed), or the continuous **`0–100` custom intensity slider** (`q=0.92..0.38`, `2800px..850px`, metadata trimmed when intensity >= `40`) use **lossy** JPEG recompression and downsampling — exact lossless pixel identity is not claimed when images are optimized.
2. **Vector-Only & Pre-Optimized PDFs:** PDFs containing mostly compressed vector text and no heavy raster images will see little or `0%` size reduction because PDFKarlo refuses to flatten crisp text into blurry images.
3. **Excluded Special Images:** CMYK print-plate images, palette-indexed images (`/Indexed`), JPEG2000 (`/JPXDecode`), and explicit stencil/chroma masks (`/ImageMask` / `/Mask`) remain untouched for visual fidelity safety.
