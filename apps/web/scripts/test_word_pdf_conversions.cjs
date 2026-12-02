/**
 * End-to-End Real Browser Verification Suite for PDF <-> Word Conversions & Existing 5 Tools
 *
 * Serves the static Next.js export (`apps/web/out`) locally and drives headless Microsoft Edge
 * via puppeteer-core across Desktop (1440x900), Tablet (768x1024), and Mobile (390x844).
 *
 * Tests:
 * 1. Word -> PDF (.docx -> .pdf): simple doc, tables, embedded image, multi-page flowing & explicit break docs
 * 2. PDF -> Word (.pdf -> .docx): simple doc, tables (grid & columnar), embedded image, multi-page PDF
 * 3. Error & edge cases: encrypted PDF, corrupted PDF, scanned image-only PDF, encrypted DOCX, legacy .doc, malformed DOCX, wrong file types
 * 4. All 5 existing PDF tools (Merge, Split, Rotate, Reorder, Remove)
 * 5. Zero upload verification (no POST/PUT requests) & responsive layout check (zero horizontal overflow)
 */

const fs = require("fs");
const path = require("path");
const http = require("http");
const os = require("os");
const zlib = require("zlib");
const puppeteer = require("puppeteer-core");
const JSZip = require("jszip");
const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  ImageRun,
  WidthType,
  AlignmentType,
  HeadingLevel,
  ShadingType,
  PageBreak,
} = require("docx");

const PORT = 3491;
const BASE_URL = `http://localhost:${PORT}`;
const OUT_DIR = path.resolve(__dirname, "../out");
const FIXTURES_DIR = path.resolve(__dirname, "../../../test_fixtures_fidelity");
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const SCREENSHOTS_DIR = "C:\\Users\\Satyam Kumar\\.gemini\\antigravity\\brain\\d453e3b8-22c4-4ecf-a6e4-1bafebed72b5\\scratch\\ui_checks";
fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
const WORK_TEMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "pdfkarlo-e2e-"));
const DOWNLOAD_DIR = path.join(WORK_TEMP_DIR, "downloads");
fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });

const MIME_TYPES = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".mjs": "application/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".xml": "application/xml",
};

function startStaticServer() {
  const server = http.createServer((req, res) => {
    let reqPath = decodeURI((req.url || "/").split("?")[0]);
    if (reqPath.endsWith("/")) reqPath += "index.html";
    let filePath = path.join(OUT_DIR, reqPath);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, "index.html");
    } else if (!fs.existsSync(filePath) && fs.existsSync(filePath + ".html")) {
      filePath = filePath + ".html";
    }
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("404 Not Found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve) => server.listen(PORT, () => resolve(server)));
}

function makePngBuffer(width, height, r, g, b) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < width; x++) {
      const px = rowStart + 1 + x * 4;
      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
      raw[px + 3] = 255;
    }
  }
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[n] = c >>> 0;
  }
  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const t = Buffer.from(type, "ascii");
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
    return Buffer.concat([len, t, data, crc]);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

async function generateFixtures() {
  const pngBuf = makePngBuffer(140, 70, 234, 88, 12);
  const fixtures = {};

  // 1. Simple DOCX
  {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: "Simple Document Heading", heading: HeadingLevel.HEADING_1 }),
            new Paragraph({
              children: [
                new TextRun("Hello PDFKarlo! This paragraph has "),
                new TextRun({ text: "bold text", bold: true }),
                new TextRun(" and "),
                new TextRun({ text: "italic text", italics: true }),
                new TextRun("."),
              ],
            }),
          ],
        },
      ],
    });
    const p = path.join(WORK_TEMP_DIR, "simple.docx");
    fs.writeFileSync(p, await Packer.toBuffer(doc));
    fixtures.simpleDocx = p;
  }

  // 2. Table + Image DOCX
  {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: "Quarterly Sales Report", heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ shading: { type: ShadingType.CLEAR, fill: "EA580C" }, children: [new Paragraph({ children: [new TextRun({ text: "Region", bold: true, color: "FFFFFF" })] })] }),
                    new TableCell({ shading: { type: ShadingType.CLEAR, fill: "EA580C" }, children: [new Paragraph({ children: [new TextRun({ text: "Revenue", bold: true, color: "FFFFFF" })] })] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("North")] }),
                    new TableCell({ children: [new Paragraph("$12,500")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("South")] }),
                    new TableCell({ children: [new Paragraph("$18,900")] }),
                  ],
                }),
              ],
            }),
            new Paragraph({
              children: [new ImageRun({ type: "png", data: pngBuf, transformation: { width: 140, height: 70 } })],
            }),
          ],
        },
      ],
    });
    const p = path.join(WORK_TEMP_DIR, "table_image.docx");
    fs.writeFileSync(p, await Packer.toBuffer(doc));
    fixtures.tableImageDocx = p;
  }

  // 3. Multi-page DOCX (both natural flowing overflow and explicit page break)
  {
    const paras = [
      new Paragraph({ text: "Multi-Page Word Document", heading: HeadingLevel.HEADING_1 }),
    ];
    for (let i = 1; i <= 42; i++) {
      paras.push(
        new Paragraph({
          children: [new TextRun(`Flowing paragraph ${i}: Browser-local layout pagination test with standard typography.`)],
          spacing: { after: 120 },
        })
      );
    }
    paras.push(new Paragraph({ children: [new PageBreak()] }));
    paras.push(new Paragraph({ text: "Explicit Final Appendix Page", heading: HeadingLevel.HEADING_2 }));
    paras.push(new Paragraph("Appendix closing paragraph."));

    const doc = new Document({ sections: [{ children: paras }] });
    const p = path.join(WORK_TEMP_DIR, "multipage.docx");
    fs.writeFileSync(p, await Packer.toBuffer(doc));
    fixtures.multipageDocx = p;
  }

  // 4. Malformed DOCX, Legacy .doc, Encrypted .docx
  {
    const malformed = path.join(WORK_TEMP_DIR, "corrupted.docx");
    fs.writeFileSync(malformed, Buffer.from("PK\x03\x04not-a-valid-zip-archive"));
    fixtures.corruptedDocx = malformed;

    const legacyDoc = path.join(WORK_TEMP_DIR, "legacy.doc");
    const oleHeader = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    fs.writeFileSync(legacyDoc, Buffer.concat([oleHeader, Buffer.from("WordDocument legacy binary mock")]));
    fixtures.legacyDoc = legacyDoc;

    const encDocx = path.join(WORK_TEMP_DIR, "encrypted.docx");
    fs.writeFileSync(encDocx, Buffer.concat([oleHeader, Buffer.from("EncryptionInfo\0EncryptedPackage")]));
    fixtures.encryptedDocx = encDocx;
  }

  // 5. Simple PDF
  {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdf.embedFont(StandardFonts.HelveticaBold);
    const page = pdf.addPage([595, 842]);
    page.drawText("Simple PDF Title", { x: 60, y: 760, size: 22, font: boldFont, color: rgb(0.92, 0.35, 0.05) });
    page.drawText("This is a simple single-page PDF paragraph for Word conversion.", { x: 60, y: 720, size: 12, font });
    page.drawText("Second paragraph with clear spacing below.", { x: 60, y: 690, size: 12, font });
    const p = path.join(WORK_TEMP_DIR, "simple.pdf");
    fs.writeFileSync(p, await pdf.save());
    fixtures.simplePdf = p;
  }

  // 6. Table + Image PDF
  {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdf.embedFont(StandardFonts.HelveticaBold);
    const page = pdf.addPage([595, 842]);
    page.drawText("Invoice Summary", { x: 60, y: 770, size: 20, font: boldFont });

    // Draw bordered 3-row x 2-col table
    const x0 = 60, x1 = 320, x2 = 520;
    const ys = [730, 700, 670, 640];
    page.drawRectangle({ x: x0, y: 700, width: x2 - x0, height: 30, color: rgb(0.98, 0.92, 0.87) });
    for (const y of ys) {
      page.drawLine({ start: { x: x0, y }, end: { x: x2, y }, thickness: 1, color: rgb(0.4, 0.4, 0.4) });
    }
    for (const x of [x0, x1, x2]) {
      page.drawLine({ start: { x, y: ys[0] }, end: { x, y: ys[3] }, thickness: 1, color: rgb(0.4, 0.4, 0.4) });
    }
    page.drawText("Description", { x: 70, y: 710, size: 11, font: boldFont });
    page.drawText("Amount", { x: 330, y: 710, size: 11, font: boldFont });
    page.drawText("Consulting Services", { x: 70, y: 680, size: 11, font });
    page.drawText("$500.00", { x: 330, y: 680, size: 11, font });
    page.drawText("Hosting Credit", { x: 70, y: 650, size: 11, font });
    page.drawText("$0.00", { x: 330, y: 650, size: 11, font });

    const embeddedImg = await pdf.embedPng(pngBuf);
    page.drawImage(embeddedImg, { x: 60, y: 520, width: 140, height: 70 });

    const p = path.join(WORK_TEMP_DIR, "table_image.pdf");
    fs.writeFileSync(p, await pdf.save());
    fixtures.tableImagePdf = p;
  }

  // 7. Multi-page PDF (3 pages)
  {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdf.embedFont(StandardFonts.HelveticaBold);
    for (let i = 1; i <= 3; i++) {
      const page = pdf.addPage([595, 842]);
      page.drawText(`Chapter ${i} Heading`, { x: 60, y: 770, size: 20, font: boldFont });
      page.drawText(`Body text on page ${i} of the multi-page PDF document.`, { x: 60, y: 730, size: 12, font });
    }
    const p = path.join(WORK_TEMP_DIR, "multipage.pdf");
    fs.writeFileSync(p, await pdf.save());
    fixtures.multipagePdf = p;
  }

  // 7b. Borderless columnar table PDF
  {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdf.embedFont(StandardFonts.HelveticaBold);
    const page = pdf.addPage([595, 842]);
    page.drawText("Schedule Breakdown", { x: 60, y: 770, size: 18, font: boldFont });
    const rows = [
      ["Phase", "Owner", "Status"],
      ["Discovery", "Design", "Complete"],
      ["Engine", "Engineering", "Active"],
      ["Testing", "QA", "Passed"],
    ];
    rows.forEach((r, idx) => {
      const y = 720 - idx * 24;
      const f = idx === 0 ? boldFont : font;
      page.drawText(r[0], { x: 60, y, size: 11, font: f });
      page.drawText(r[1], { x: 220, y, size: 11, font: f });
      page.drawText(r[2], { x: 390, y, size: 11, font: f });
    });
    const p = path.join(WORK_TEMP_DIR, "columnar_table.pdf");
    fs.writeFileSync(p, await pdf.save());
    fixtures.columnarTablePdf = p;
  }

  // 8. Scanned / Image-Only PDF (0 text characters, full-page image)
  {
    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595, 842]);
    const scanImg = await pdf.embedPng(makePngBuffer(300, 400, 220, 220, 220));
    page.drawImage(scanImg, { x: 20, y: 20, width: 555, height: 802 });
    const p = path.join(WORK_TEMP_DIR, "scanned.pdf");
    fs.writeFileSync(p, await pdf.save());
    fixtures.scannedPdf = p;
  }

  return fixtures;
}

async function waitForDownload(filenameContains) {
  const start = Date.now();
  while (Date.now() - start < 15000) {
    const files = fs.readdirSync(DOWNLOAD_DIR).filter((f) => !f.endsWith(".crdownload"));
    const match = files.find((f) => f.includes(filenameContains));
    if (match) {
      const fullPath = path.join(DOWNLOAD_DIR, match);
      if (fs.statSync(fullPath).size > 0) return fullPath;
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for downloaded file matching "${filenameContains}"`);
}

function clearDownloads() {
  for (const f of fs.readdirSync(DOWNLOAD_DIR)) {
    fs.unlinkSync(path.join(DOWNLOAD_DIR, f));
  }
}

async function runTests() {
  console.log("=== PDFKARLO END-TO-END CONVERSION & SUITE VERIFICATION ===");
  const fixtures = await generateFixtures();
  const server = await startStaticServer();

  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  const consoleErrors = [];
  const uploadRequests = [];
  const report = {
    wordToPdf: {},
    pdfToWord: {},
    errorHandling: {},
    existingTools: {},
    responsive: {},
  };

  try {
    const page = await browser.newPage();
    const client = await page.createCDPSession();
    await client.send("Page.setDownloadBehavior", {
      behavior: "allow",
      downloadPath: DOWNLOAD_DIR,
    });

    page.on("pageerror", (err) => consoleErrors.push(err.message));
    page.on("request", (req) => {
      const method = req.method();
      if (method === "POST" || method === "PUT") {
        uploadRequests.push({ url: req.url(), method });
      }
    });

    await page.setViewport({ width: 1440, height: 900 });

    // -------------------------------------------------------------
    // 1. WORD -> PDF TESTS (.docx -> .pdf)
    // -------------------------------------------------------------
    console.log("\n[1] Testing Word -> PDF (/word-to-pdf)...");
    for (const [label, filePath, expectedMinPages, expectedText] of [
      ["simple", fixtures.simpleDocx, 1, "Simple Document Heading"],
      ["tableImage", fixtures.tableImageDocx, 1, "Quarterly Sales Report"],
      ["multipage", fixtures.multipageDocx, 3, "Explicit Final Appendix Page"],
    ]) {
      clearDownloads();
      await page.goto(`${BASE_URL}/word-to-pdf/`, { waitUntil: "networkidle0" });
      if (label === "simple") {
        await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "word_to_pdf_idle.png") });
      }
      const input = await page.$("input[type=file]");
      await input.uploadFile(filePath);
      await page.waitForFunction(() => document.body.innerText.includes("Convert to PDF"), { timeout: 20000 });
      if (label === "tableImage") {
        await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "word_to_pdf_workspace.png") });
      }

      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll("button"));
        const btn = btns.find((b) => b.textContent && b.textContent.trim() === "Convert to PDF");
        if (btn) btn.click();
      });

      await page.waitForFunction(() => document.body.innerText.includes("Converted to PDF Successfully!"), { timeout: 30000 });
      if (label === "simple") {
        await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "word_to_pdf_success.png") });
      }
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll("button"));
        const dl = btns.find((b) => b.textContent && b.textContent.includes("Download Converted PDF"));
        if (dl) dl.click();
      });

      const downloadedPath = await waitForDownload(".pdf");
      const pdfBytes = fs.readFileSync(downloadedPath);
      const parsedPdf = await PDFDocument.load(pdfBytes);
      const pageCount = parsedPdf.getPageCount();
      if (pageCount < expectedMinPages) {
        throw new Error(`Word->PDF (${label}) expected >= ${expectedMinPages} pages, got ${pageCount}`);
      }
      // Verify real searchable text extraction via pdfjs-dist across all pages
      const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
      const docProxy = await pdfjsLib.getDocument({ data: new Uint8Array(pdfBytes), verbosity: 0 }).promise;
      let fullExtractedText = "";
      try {
        for (let pIdx = 1; pIdx <= docProxy.numPages; pIdx++) {
          const p = await docProxy.getPage(pIdx);
          const tc = await p.getTextContent();
          fullExtractedText += tc.items.map((it) => ("str" in it ? it.str : "")).join(" ") + "\n";
        }
      } finally {
        await docProxy.destroy();
      }
      if (!fullExtractedText.includes(expectedText)) {
        throw new Error(`Word->PDF (${label}) searchable text layer missing "${expectedText}". Got: ${fullExtractedText.slice(0, 200)}`);
      }
      report.wordToPdf[label] = { status: "PASS", pageCount, bytes: pdfBytes.length, extractedChars: fullExtractedText.trim().length };
      console.log(`  [PASS] Word -> PDF (${label}): ${pageCount} pages, ${pdfBytes.length} bytes, searchableChars=${fullExtractedText.trim().length}`);
    }

    // -------------------------------------------------------------
    // 2. PDF -> WORD TESTS (.pdf -> .docx)
    // -------------------------------------------------------------
    console.log("\n[2] Testing PDF -> Word (/pdf-to-word)...");
    for (const [label, filePath, expectTable, expectImage, expectScannedWarning, expectedTextSubstr, expectPageBreak] of [
      ["simple", fixtures.simplePdf, false, false, false, "Simple PDF Title", false],
      ["tableImage", fixtures.tableImagePdf, true, true, false, "Consulting Services", false],
      ["columnarTable", fixtures.columnarTablePdf, true, false, false, "Discovery", false],
      ["multipage", fixtures.multipagePdf, false, false, false, "Chapter 3 Heading", true],
      ["scanned", fixtures.scannedPdf, false, true, true, null, false],
    ]) {
      clearDownloads();
      await page.goto(`${BASE_URL}/pdf-to-word/`, { waitUntil: "networkidle0" });
      if (label === "simple") {
        await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "pdf_to_word_idle.png") });
      }
      const input = await page.$("input[type=file]");
      await input.uploadFile(filePath);
      await page.waitForFunction(
        () => document.body.innerText.includes("Convert to Word (.docx)") && !document.body.innerText.includes("Counting pages..."),
        { timeout: 20000 }
      );
      if (label === "tableImage") {
        await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "pdf_to_word_workspace.png") });
      }

      if (expectScannedWarning) {
        const hasWarn = await page.evaluate(() => document.body.innerText.includes("Scanned / Image-Only PDF Detected"));
        if (!hasWarn) throw new Error("Scanned PDF warning banner did not appear!");
      }

      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll("button"));
        const btn = btns.find((b) => b.textContent && b.textContent.includes("Convert to Word (.docx)"));
        if (btn) btn.click();
      });

      await page.waitForFunction(() => document.body.innerText.includes("Converted to Word Successfully!"), { timeout: 30000 });
      if (label === "simple") {
        await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "pdf_to_word_success.png") });
      }
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll("button"));
        const dl = btns.find((b) => b.textContent && b.textContent.includes("Download Word Document (.docx)"));
        if (dl) dl.click();
      });

      const downloadedPath = await waitForDownload(".docx");
      const docxBytes = fs.readFileSync(downloadedPath);
      const zip = await JSZip.loadAsync(docxBytes);
      const docXml = await zip.file("word/document.xml")?.async("string");
      if (!docXml) throw new Error(`PDF->Word (${label}) missing word/document.xml`);
      if (!(await zip.file("[Content_Types].xml")?.async("string"))) {
        throw new Error(`PDF->Word (${label}) missing [Content_Types].xml`);
      }
      const hasTable = docXml.includes("<w:tbl>");
      const hasPageBreak = docXml.includes('w:type="page"');
      const mediaCount = Object.keys(zip.files).filter((k) => k.startsWith("word/media/")).length;

      if (expectTable && !hasTable) {
        throw new Error(`PDF->Word (${label}) expected <w:tbl> table in output DOCX!`);
      }
      if (expectImage && mediaCount === 0) {
        throw new Error(`PDF->Word (${label}) expected embedded image in word/media/!`);
      }
      if (expectedTextSubstr && !docXml.includes(expectedTextSubstr)) {
        throw new Error(`PDF->Word (${label}) expected text "${expectedTextSubstr}" in word/document.xml!`);
      }
      if (expectPageBreak && !hasPageBreak) {
        throw new Error(`PDF->Word (${label}) expected page break in multi-page DOCX!`);
      }
      report.pdfToWord[label] = {
        status: "PASS",
        bytes: docxBytes.length,
        hasTable,
        hasPageBreak,
        mediaCount,
      };
      console.log(`  [PASS] PDF -> Word (${label}): ${docxBytes.length} bytes, hasTable=${hasTable}, hasPageBreak=${hasPageBreak}, media=${mediaCount}`);
    }

    // -------------------------------------------------------------
    // 3. ERROR HANDLING TESTS
    // -------------------------------------------------------------
    console.log("\n[3] Testing Graceful Error Handling...");
    const errorCases = [
      ["encryptedPdf", "/pdf-to-word/", path.join(FIXTURES_DIR, "encrypted_protected.pdf"), "Password-Protected PDF"],
      ["corruptedPdf", "/pdf-to-word/", path.join(FIXTURES_DIR, "corrupted.pdf"), "Conversion Error"],
      ["wrongFormatDocxInPdf", "/pdf-to-word/", fixtures.simpleDocx, "Unsupported Document Format"],
      ["encryptedDocx", "/word-to-pdf/", fixtures.encryptedDocx, "Password-Protected Word File"],
      ["legacyDoc", "/word-to-pdf/", fixtures.legacyDoc, "Unsupported Document Format"],
      ["corruptedDocx", "/word-to-pdf/", fixtures.corruptedDocx, "Conversion Error"],
      ["wrongFormatPdfInWord", "/word-to-pdf/", fixtures.simplePdf, "Unsupported Document Format"],
    ];

    for (const [name, route, filePath, expectedText] of errorCases) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle0" });
      const input = await page.$("input[type=file]");
      await input.uploadFile(filePath);
      await page.waitForFunction(
        (txt) => document.body.innerText.includes(txt),
        { timeout: 15000 },
        expectedText
      );
      report.errorHandling[name] = "PASS";
      console.log(`  [PASS] Error case (${name}) handled gracefully: "${expectedText}"`);
    }

    // -------------------------------------------------------------
    // 4. EXISTING 5 TOOLS REGRESSION CHECK
    // -------------------------------------------------------------
    console.log("\n[4] Verifying Existing 5 PDF Tools...");
    // Merge
    await page.goto(`${BASE_URL}/merge/`, { waitUntil: "networkidle0" });
    await (await page.$("input[type=file]")).uploadFile(
      path.join(FIXTURES_DIR, "mixed_orientations.pdf"),
      path.join(FIXTURES_DIR, "annotations_links.pdf")
    );
    await page.waitForFunction(() => document.body.innerText.includes("Merge 2 PDFs"), { timeout: 10000 });
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll("button")).find((b) => b.textContent && b.textContent.includes("Merge 2 PDFs"));
      if (btn) btn.click();
    });
    await page.waitForFunction(() => document.body.innerText.includes("PDFs Merged Successfully!"), { timeout: 15000 });
    report.existingTools.merge = "PASS";

    // Split
    await page.goto(`${BASE_URL}/split/`, { waitUntil: "networkidle0" });
    await (await page.$("input[type=file]")).uploadFile(path.join(FIXTURES_DIR, "mixed_orientations.pdf"));
    await page.waitForFunction(() => document.body.innerText.includes("Split PDF Document"), { timeout: 10000 });
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll("button")).find((b) => b.textContent && b.textContent.includes("Split PDF Document"));
      if (btn) btn.click();
    });
    await page.waitForFunction(() => document.body.innerText.includes("PDF Split Successfully!"), { timeout: 15000 });
    report.existingTools.split = "PASS";

    // Rotate
    await page.goto(`${BASE_URL}/rotate/`, { waitUntil: "networkidle0" });
    await (await page.$("input[type=file]")).uploadFile(path.join(FIXTURES_DIR, "mixed_orientations.pdf"));
    await page.waitForFunction(() => document.body.innerText.includes("Rotate All (+90°)"), { timeout: 10000 });
    await page.evaluate(() => {
      const rAll = Array.from(document.querySelectorAll("button")).find((b) => b.textContent && b.textContent.includes("Rotate All (+90°)"));
      if (rAll) rAll.click();
    });
    await page.evaluate(() => {
      const save = Array.from(document.querySelectorAll("button")).find((b) => b.textContent && b.textContent.includes("Apply Rotation"));
      if (save) save.click();
    });
    await page.waitForFunction(() => document.body.innerText.includes("PDF Rotated Successfully!"), { timeout: 15000 });
    report.existingTools.rotate = "PASS";

    // Reorder
    await page.goto(`${BASE_URL}/reorder/`, { waitUntil: "networkidle0" });
    await (await page.$("input[type=file]")).uploadFile(path.join(FIXTURES_DIR, "mixed_orientations.pdf"));
    await page.waitForFunction(() => document.body.innerText.includes("Reverse Order"), { timeout: 10000 });
    await page.evaluate(() => {
      const rev = Array.from(document.querySelectorAll("button")).find((b) => b.textContent && b.textContent.includes("Reverse Order"));
      if (rev) rev.click();
    });
    await page.evaluate(() => {
      const save = Array.from(document.querySelectorAll("button")).find((b) => b.textContent && b.textContent.includes("Apply Reorder"));
      if (save) save.click();
    });
    await page.waitForFunction(() => document.body.innerText.includes("PDF Reordered Successfully!"), { timeout: 15000 });
    report.existingTools.reorder = "PASS";

    // Remove
    await page.goto(`${BASE_URL}/remove/`, { waitUntil: "networkidle0" });
    await (await page.$("input[type=file]")).uploadFile(path.join(FIXTURES_DIR, "mixed_orientations.pdf"));
    await page.waitForFunction(() => document.body.innerText.includes("Even Pages"), { timeout: 10000 });
    await page.evaluate(() => {
      const evenBtn = Array.from(document.querySelectorAll("button")).find((b) => b.textContent && b.textContent.includes("Even Pages"));
      if (evenBtn) evenBtn.click();
    });
    await page.evaluate(() => {
      const remBtn = Array.from(document.querySelectorAll("button")).find((b) => b.textContent && b.textContent.includes("Remove 2 Pages"));
      if (remBtn) remBtn.click();
    });
    await page.waitForFunction(() => document.body.innerText.includes("Pages Removed Successfully!"), { timeout: 15000 });
    report.existingTools.remove = "PASS";
    console.log("  [PASS] All 5 existing PDF tools passed end-to-end!");

    // -------------------------------------------------------------
    // 5. RESPONSIVE CHECK (Desktop, Tablet, Mobile)
    // -------------------------------------------------------------
    console.log("\n[5] Checking Responsive Layouts (1440px, 768px, 390px)...");
    for (const vp of [
      { name: "desktop", width: 1440, height: 900, isMobile: false },
      { name: "tablet", width: 768, height: 1024, isMobile: false },
      { name: "mobile", width: 390, height: 844, isMobile: true },
    ]) {
      await page.setViewport(vp);
      for (const route of ["/", "/pdf-to-word/", "/word-to-pdf/"]) {
        await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle0" });
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        if (overflow.scrollWidth > overflow.innerWidth) {
          throw new Error(`Horizontal overflow at ${vp.name} (${vp.width}px) on ${route}: ${overflow.scrollWidth} > ${overflow.innerWidth}`);
        }
        if ((vp.name === "desktop" && route === "/") || (vp.name === "mobile" && route !== "/")) {
          const fname = `${vp.name}_${route.replace(/\//g, "_") || "home"}.png`;
          await page.screenshot({ path: path.join(SCREENSHOTS_DIR, fname) });
        }
        report.responsive[`${vp.name}_${route}`] = "PASS";
      }
    }
    console.log("  [PASS] Zero horizontal overflow across Desktop, Tablet, and Mobile!");

    if (uploadRequests.length > 0) {
      throw new Error(`Detected unexpected POST/PUT upload requests: ${JSON.stringify(uploadRequests)}`);
    }
    if (consoleErrors.length > 0) {
      throw new Error(`Uncaught browser page errors: ${JSON.stringify(consoleErrors)}`);
    }

    console.log("\n=== ALL E2E TESTS PASSED (0 uploads, 0 page errors) ===");
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(WORK_TEMP_DIR, { recursive: true, force: true });
  }
}

runTests().catch((err) => {
  console.error("E2E verification failed:", err);
  process.exit(1);
});
