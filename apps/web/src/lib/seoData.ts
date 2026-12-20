// Centralized SEO metadata, FAQ entries, and route descriptions.
import { ToolSeoData, RelatedToolItem, FaqItem, ContextualWorkflowLink } from "@/components/ToolSeoSection";
import { getLiveToolById, LiveToolId } from "@/lib/toolsRegistry";

function toRelatedTool(id: LiveToolId): RelatedToolItem {
  const tool = getLiveToolById(id);
  return {
    id: tool.id,
    name: tool.name,
    description: tool.description,
    href: tool.canonicalHref,
    iconSrc: tool.iconSrc,
  };
}

const ALL_TOOLS_CATALOG: Record<string, RelatedToolItem> = {
  merge: toRelatedTool("merge"),
  split: toRelatedTool("split"),
  rotate: toRelatedTool("rotate"),
  reorder: toRelatedTool("reorder"),
  remove: toRelatedTool("remove"),
  pdfToWord: toRelatedTool("pdf-to-word"),
  wordToPdf: toRelatedTool("word-to-pdf"),
  jpgToPdf: toRelatedTool("jpg-to-pdf"),
  pdfToJpg: toRelatedTool("pdf-to-jpg"),
  compress: toRelatedTool("compress"),
};

export const MERGE_SEO_DATA: ToolSeoData = {
  toolId: "merge",
  toolName: "Merge PDF Files Online",
  shortLabel: "PDF Merger",
  tagline: "Combine multiple PDF documents into a single unified file with custom sequencing",
  summary:
    "Combine multiple PDF documents into one organized file. Arrange files in custom order, preview page sequences, and merge locally in your browser with zero server uploads.",
  howToSteps: [
    {
      step: 1,
      title: "Select or Drop PDF Files",
      description:
        "Choose two or more PDF documents from your computer or mobile device. PDFKarlo supports files up to 100 MB each (200 MB combined).",
    },
    {
      step: 2,
      title: "Arrange Document & Page Order",
      description:
        "Switch between Unified Page Sequence view or Document Grouping. Use up and down controls to set the exact file sequence.",
    },
    {
      step: 3,
      title: "Merge In-Browser Privately",
      description:
        "Click 'Merge PDFs'. The client-side Web Worker engine processes the files locally in your device RAM without uploading data.",
    },
    {
      step: 4,
      title: "Download Unified PDF",
      description:
        "Your merged document is ready instantly. Click Download to save the clean, merged PDF directly to your downloads folder.",
    },
  ],
  technicalDetails: {
    heading: "How PDFKarlo Merges PDFs Locally in Your Browser",
    paragraphs: [
      "Traditional online PDF mergers upload your sensitive documents to remote cloud servers, exposing contracts, tax forms, and bank statements to potential data breaches and third-party logging. PDFKarlo runs on an entirely client-side architecture powered by modern JavaScript and Web Worker threads.",
      "When you add PDF files to PDFKarlo, they are read directly into browser memory as ArrayBuffers using the standard HTML5 FileReader API. The pdf-lib engine extracts the native page dictionaries, content streams, and embedded vector resources from each document, combining them into a pristine new PDF document without converting pages into lossy images.",
      "Because zero bytes are uploaded across the internet, there is no bandwidth delay, no waiting in remote server queues, and no risk of your files lingering in a remote database or cloud storage bucket. Your confidential documents remain strictly inside your browser sandbox.",
    ],
  },
  useCases: [
    {
      tag: "Business & Legal",
      title: "Assembling Contracts & Annexures",
      description:
        "Combine primary master service agreements with exhibits, scope-of-work schedules, and signature pages into one comprehensive PDF packet for clients.",
    },
    {
      tag: "Financial & Tax",
      title: "Organizing Tax Documents & Receipts",
      description:
        "Merge annual tax returns, 1099/W2 statements, expense spreadsheets, and receipts into a single organized dossier for your accountant.",
    },
    {
      tag: "Academic & Study",
      title: "Consolidating Lecture Notes & Papers",
      description:
        "Join individual chapter readings, professor lecture slides, and research bibliography sheets into a complete, easy-to-read textbook or revision binder.",
    },
  ],
  specifications: {
    maxFileSize: "100 MB per file (200 MB combined)",
    engine: "pdf-lib & isolated Web Workers",
    privacy: "100% In-Browser (0 bytes uploaded)",
    outputFormat: "Standard Vector PDF (.pdf)",
    browserSupport: "Chrome, Edge, Safari, Firefox, Opera",
  },
  faqs: [
    {
      question: "Is PDFKarlo's PDF merger really 100% free?",
      answer:
        "Yes, PDFKarlo is completely free. We do not charge subscriptions, require credit cards, or enforce daily usage paywalls. All 10 PDFKarlo tools are free to use.",
    },
    {
      question: "Are my confidential PDF files uploaded to your servers?",
      answer:
        "No. Unlike other websites, PDFKarlo processes your documents entirely within your local browser memory using client-side Web Workers. Your files never touch our servers, are never logged, and are wiped the moment you close the browser tab.",
    },
    {
      question: "Can I rearrange the order of documents before merging?",
      answer:
        "Yes. In the Document Group view, use the Move Up and Move Down arrow buttons to set your exact desired file sequence before clicking Merge.",
    },
    {
      question: "What is the maximum supported PDF file size?",
      answer:
        "PDFKarlo supports individual PDF files up to 100 MB each (up to 200 MB combined when merging). These limits are designed to ensure smooth, responsive memory allocation within your browser without causing tab crashes.",
    },
    {
      question: "Can I merge password-protected PDFs?",
      answer:
        "If a PDF is password-protected, PDFKarlo's magic-byte inspection detects the encryption and prompts you to unlock the document before merging. For security reasons, encrypted files cannot be combined until decrypted.",
    },
    {
      question: "PDF kaise merge kare (How to merge in Hindi)?",
      answer:
        "PDFKarlo par PDF merge karna bahut aasan hai: 'Select PDF files' par click karke apne 2 ya usse zyada PDF documents choose karein, unka order arrange karein, aur 'Merge' button dabayein. Kuch hi seconds mein aapka combined PDF download ke liye ready ho jayega — wo bhi bina kisi server upload ke aur 100% free.",
    },
  ],
  contextualWorkflows: [
    { toolId: "reorder", leadText: "Combined your files in the wrong sequence?", anchorText: "Reorder PDF pages", trailText: " before sharing the final document." },
    { toolId: "compress", leadText: "Need a smaller attachment after combining?", anchorText: "Compress PDF", trailText: " to reduce file size locally." },
    { toolId: "remove", leadText: "Spotted extra cover sheets or blank pages?", anchorText: "Remove PDF pages", trailText: " cleanly in your browser." },
  ],
  relatedTools: [
    ALL_TOOLS_CATALOG.split,
    ALL_TOOLS_CATALOG.pdfToWord,
    ALL_TOOLS_CATALOG.wordToPdf,
    ALL_TOOLS_CATALOG.remove,
  ],
};

export const SPLIT_SEO_DATA: ToolSeoData = {
  toolId: "split",
  toolName: "Split PDF Files Online",
  shortLabel: "PDF Splitter",
  tagline: "Extract specific page ranges, pull individual pages, or burst documents into separate files",
  summary:
    "Split large PDF documents into smaller parts. Extract custom page ranges (e.g. 1-4, 5-10), pick individual pages, or burst every single sheet into standalone files inside a ZIP archive.",
  howToSteps: [
    {
      step: 1,
      title: "Upload Your PDF Document",
      description:
        "Choose any PDF document up to 100 MB from your device. PDFKarlo renders real-time page thumbnails in your browser.",
    },
    {
      step: 2,
      title: "Select Your Split Mode",
      description:
        "Choose 'Split by Ranges' for multi-part division, 'Extract Pages' to select specific sheets, or 'Burst Mode' to split all pages.",
    },
    {
      step: 3,
      title: "Configure Ranges or Pages",
      description:
        "Type your target page numbers or click on page preview thumbnails. Live badges verify the exact pages included in each split part.",
    },
    {
      step: 4,
      title: "Extract & Download Instantly",
      description:
        "Click 'Split PDF'. Your extracted PDF files or ZIP package will be generated locally in browser RAM for immediate download.",
    },
  ],
  technicalDetails: {
    heading: "Precise Page Extraction Without Quality Degradation",
    paragraphs: [
      "Splitting a PDF requires navigating the document's internal cross-reference table and page tree hierarchy. Lesser online tools convert pages to low-resolution JPEG images, re-assembling them into blurry documents with lost text selection and broken hyperlinks.",
      "PDFKarlo operates directly on the underlying PDF stream objects. Our client engine copies exact page objects, font descriptors, and vector coordinate matrices into the target output files. Text remains sharp, searchable, and crystal-clear at any zoom level.",
      "When using Burst Mode or multi-part splitting, PDFKarlo uses JSZip to bundle the generated documents into a clean, organized ZIP archive directly in your browser memory, eliminating upload bandwidth delays completely.",
    ],
  },
  useCases: [
    {
      tag: "Legal Practice",
      title: "Extracting Signed Execution Pages",
      description:
        "Pull out just the notarized signature and acknowledgment pages from a 100-page loan agreement or deed without sharing the entire confidential file.",
    },
    {
      tag: "Publishing & Education",
      title: "Splitting E-Books & Syllabi into Chapters",
      description:
        "Divide massive 500-page textbooks or comprehensive course syllabi into weekly reading modules for students and study groups.",
    },
    {
      tag: "Enterprise HR",
      title: "Partitioning Bulk Employee Reports",
      description:
        "Split concatenated payroll runs, performance reviews, or quarterly department statements into individual files for distribution.",
    },
  ],
  specifications: {
    maxFileSize: "100 MB per file",
    engine: "pdf-lib, JSZip & Web Workers",
    privacy: "100% In-Browser (0 bytes uploaded)",
    outputFormat: "Individual PDFs (.pdf) or ZIP Archive (.zip)",
    browserSupport: "Chrome, Edge, Safari, Firefox, Opera",
  },
  faqs: [
    {
      question: "Can I split a PDF by custom page ranges?",
      answer:
        "Yes. In 'Split by Ranges' mode, you can specify custom intervals like '1-3' and '4-8'. Each range is validated in real-time and exported as a distinct document.",
    },
    {
      question: "What is Burst Mode?",
      answer:
        "Burst Mode splits every single page of your PDF into an individual, numbered PDF document (e.g., page-1.pdf, page-2.pdf) and bundles them into an instant ZIP download.",
    },
    {
      question: "Does splitting a PDF reduce its visual quality?",
      answer:
        "No. PDFKarlo copies vector objects and font tables directly, so selectable text stays sharp and embedded image streams are preserved without re-encoding.",
    },
    {
      question: "Are my documents kept private during splitting?",
      answer:
        "Yes, absolutely. The splitting algorithm runs locally on your machine using Web Workers. No file data is sent to any server.",
    },
    {
      question: "PDF kaise split kare (How to split in Hindi)?",
      answer:
        "PDFKarlo par PDF split karne ke liye: apna PDF upload karein, 'Split by Ranges' ya 'Extract Pages' chunein, page numbers select karein, aur Split button par click karein. Files turant aapke browser me bina kisi upload ke alag ho jayengi.",
    },
  ],
  contextualWorkflows: [
    { toolId: "rotate", leadText: "Extracted pages appearing sideways?", anchorText: "Rotate PDF pages", trailText: " to fix orientation permanently." },
    { toolId: "merge", leadText: "Want to recombine selected chapters?", anchorText: "Merge PDF files", trailText: " into a single document." },
    { toolId: "remove", leadText: "Need to trim a few unwanted sheets instead?", anchorText: "Remove PDF pages", trailText: " without splitting everything." },
  ],
  relatedTools: [
    ALL_TOOLS_CATALOG.merge,
    ALL_TOOLS_CATALOG.pdfToWord,
    ALL_TOOLS_CATALOG.reorder,
    ALL_TOOLS_CATALOG.remove,
  ],
};

export const ROTATE_SEO_DATA: ToolSeoData = {
  toolId: "rotate",
  toolName: "Rotate PDF Pages Online",
  shortLabel: "PDF Rotation",
  tagline: "Permanently fix PDF page orientation by 90, 180, or 270 degrees with live visual preview",
  summary:
    "Rotate upside-down or sideways PDF pages online for free. Adjust individual pages or rotate all pages simultaneously clockwise or counterclockwise with permanent orientation preservation.",
  howToSteps: [
    {
      step: 1,
      title: "Choose PDF Document",
      description:
        "Select your PDF file (up to 100 MB). Real-time thumbnails will render locally for every page in your document.",
    },
    {
      step: 2,
      title: "Rotate Individual or All Pages",
      description:
        "Use the dedicated +90° (Clockwise) or -90° (Counterclockwise) buttons on each thumbnail card, or click 'Rotate All'.",
    },
    {
      step: 3,
      title: "Inspect in High-Resolution Modal",
      description:
        "Click the zoom icon on any page to open a full-resolution preview and verify that fine print, tables, and charts are upright.",
    },
    {
      step: 4,
      title: "Save Permanent Orientation",
      description:
        "Click 'Apply & Download'. PDFKarlo permanently updates the PDF rotation dictionaries in memory and exports your file.",
    },
  ],
  technicalDetails: {
    heading: "Permanent Orientation Preservation in PDF Specifications",
    paragraphs: [
      "In standard PDF document architecture, each page dictionary contains an optional `/Rotate` entry specifying a clockwise rotation in multiples of 90 degrees (0, 90, 180, 270). Many viewer apps only temporarily rotate pages in memory during a single reading session without saving the change back to the file.",
      "PDFKarlo permanently rewrites the page dictionary tags directly in the document catalog. When you rotate a page with PDFKarlo, the orientation is permanently preserved across Adobe Acrobat, Apple Preview, Google Chrome, web browsers, and physical printers.",
      "Furthermore, because our engine modifies vector rotation metadata rather than re-rasterizing the underlying page pixels, document file sizes remain lean and typography retains 100% vector sharpness.",
    ],
  },
  useCases: [
    {
      tag: "Scans & Documentation",
      title: "Fixing Sideways Mobile Camera Scans",
      description:
        "Correct receipts, invoices, and IDs photographed sideways or upside-down so they read properly in tax software and HR records.",
    },
    {
      tag: "Engineering & Architecture",
      title: "Reorienting Wide Blueprints & CAD Drawings",
      description:
        "Rotate landscape architectural elevations and electrical schematics embedded inside predominantly portrait specification manuals.",
    },
    {
      tag: "Print & Publishing",
      title: "Preparing Multi-Page Documents for Print",
      description:
        "Ensure uniform page orientation across all sheets before sending files to commercial print shops or office binding machines.",
    },
  ],
  specifications: {
    maxFileSize: "100 MB per file",
    engine: "pdf-lib & Web Workers",
    privacy: "100% In-Browser (0 bytes uploaded)",
    outputFormat: "Standard Vector PDF (.pdf)",
    browserSupport: "Chrome, Edge, Safari, Firefox, Opera",
  },
  faqs: [
    {
      question: "Can I rotate just one page instead of the whole PDF?",
      answer:
        "Yes! PDFKarlo provides dedicated +90° and -90° rotation buttons on every individual page thumbnail, allowing you to rotate single pages independently.",
    },
    {
      question: "Is the rotation permanent when I open the PDF elsewhere?",
      answer:
        "Yes. PDFKarlo writes standard `/Rotate` entries into the PDF binary metadata. The rotation is permanent across Adobe Acrobat, Chrome, Apple Preview, and print drivers.",
    },
    {
      question: "Will rotating a page reduce its text or image sharpness?",
      answer:
        "No. Rotation modifies document metadata coordinates and does not re-compress images or re-rasterize vector typography. Quality remains 100% identical.",
    },
    {
      question: "What is the file size limit for rotating PDFs?",
      answer:
        "You can rotate PDF files up to 100 MB per file directly in your browser without any upload lag.",
    },
    {
      question: "PDF rotate kaise kare (How to rotate in Hindi)?",
      answer:
        "PDFKarlo par PDF rotate karna behad aasan hai: file upload karein, jis page ko rotate karna ho uspar bane rotate icon (+90° ya -90°) par click karein, aur 'Apply & Download' par click karke save kar lein.",
    },
  ],
  contextualWorkflows: [
    { toolId: "reorder", leadText: "Pages upright but out of order?", anchorText: "Reorder PDF pages", trailText: " with drag-and-drop." },
    { toolId: "merge", leadText: "Combining multiple scanned handouts?", anchorText: "Merge PDF files", trailText: " after fixing orientation." },
  ],
  relatedTools: [
    ALL_TOOLS_CATALOG.reorder,
    ALL_TOOLS_CATALOG.remove,
    ALL_TOOLS_CATALOG.merge,
    ALL_TOOLS_CATALOG.split,
  ],
};

export const REORDER_SEO_DATA: ToolSeoData = {
  toolId: "reorder",
  toolName: "Reorder PDF Pages Online",
  shortLabel: "PDF Page Reordering",
  tagline: "Rearrange, sort, or reverse PDF page sequences visually with intuitive drag and drop",
  summary:
    "Visually change the order of pages in any PDF document. Drag and drop thumbnails, move pages to start or end, reverse the whole document, and export your reorganised PDF with zero server uploads.",
  howToSteps: [
    {
      step: 1,
      title: "Add PDF Document",
      description:
        "Select your PDF file (up to 100 MB). Real-time thumbnails will render locally so you can see every page clearly.",
    },
    {
      step: 2,
      title: "Drag & Drop into New Sequence",
      description:
        "Click and drag any page thumbnail to its new position, or use the quick position arrow buttons (Move to Start, Left, Right, End).",
    },
    {
      step: 3,
      title: "Utilize Instant Reordering Tools",
      description:
        "Need to flip the entire document? Use 'Reverse Order' with one click, or click 'Reset to Original' to undo changes.",
    },
    {
      step: 4,
      title: "Export Reordered PDF",
      description:
        "Click 'Apply & Download'. The client-side Web Worker compiles the new page sequence into a clean PDF ready for download.",
    },
  ],
  technicalDetails: {
    heading: "Client-Side Page Tree Re-indexing with Zero Quality Loss",
    paragraphs: [
      "In PDF documents, page sequences are defined by an indexed array inside the document's central `/Pages` tree. Reordering pages manually in traditional desktop software often requires costly licenses or cumbersome export procedures.",
      "PDFKarlo provides an intuitive visual drag-and-drop workspace powered by HTML5 drag events and live canvas rendering. When you move a page, PDFKarlo adjusts the page reference pointers in browser memory.",
      "Because document compilation runs locally using `pdf-lib` inside a Web Worker, all original vector artwork, annotations, hyperlinks, and form fields remain intact with zero compression artifacts.",
    ],
  },
  useCases: [
    {
      tag: "Office Administration",
      title: "Fixing Scanner Feeder Misorders",
      description:
        "Rearrange documents scanned out of sequence or double-sided sheets fed in reverse order by automatic document feeders.",
    },
    {
      tag: "Creative & Design",
      title: "Reorganizing Portfolios & Slide Decks",
      description:
        "Fine-tune the narrative flow of pitch decks, design portfolios, and case studies before sharing them with prospective clients.",
    },
    {
      tag: "Academic Publishing",
      title: "Structuring Theses & Research Papers",
      description:
        "Position title pages, abstracts, tables of contents, methodology chapters, and appendices in the exact mandatory institutional sequence.",
    },
  ],
  specifications: {
    maxFileSize: "100 MB per file",
    engine: "pdf-lib & Web Workers",
    privacy: "100% In-Browser (0 bytes uploaded)",
    outputFormat: "Standard Vector PDF (.pdf)",
    browserSupport: "Chrome, Edge, Safari, Firefox, Opera",
  },
  faqs: [
    {
      question: "How do I rearrange pages in my PDF?",
      answer:
        "Simply drag and drop the page preview cards into your preferred sequence, or use the card position controls (Move to Start, Move Left, Move Right, Move to End).",
    },
    {
      question: "Can I reverse the entire page order with one click?",
      answer:
        "Yes! PDFKarlo has a dedicated 'Reverse Order' button that instantly flips your document from back-to-front, ideal for reversing upside-down scanner outputs.",
    },
    {
      question: "Will moving pages affect fonts or links?",
      answer:
        "No. PDFKarlo re-indexes the native page pointers without re-encoding page content. Fonts, vector shapes, and hyperlinks remain intact.",
    },
    {
      question: "What is the maximum file size for reordering?",
      answer:
        "PDFKarlo supports PDF files up to 100 MB per file directly within client memory.",
    },
    {
      question: "PDF page order kaise change kare (How to reorder in Hindi)?",
      answer:
        "PDFKarlo par PDF upload karein, pages ko drag karke apni marzi ke sequence me lagayein, aur 'Apply & Download' par click karke naya PDF download kar lein.",
    },
  ],
  contextualWorkflows: [
    { toolId: "rotate", leadText: "Notice a sideways scan while sorting?", anchorText: "Rotate PDF pages", trailText: " to fix its orientation." },
    { toolId: "merge", leadText: "Need to add more documents to this sequence?", anchorText: "Merge PDF files", trailText: " before exporting." },
    { toolId: "compress", leadText: "Ready to send the reordered file?", anchorText: "Compress PDF", trailText: " for faster email sharing." },
  ],
  relatedTools: [
    ALL_TOOLS_CATALOG.remove,
    ALL_TOOLS_CATALOG.rotate,
    ALL_TOOLS_CATALOG.merge,
    ALL_TOOLS_CATALOG.split,
  ],
};

export const REMOVE_SEO_DATA: ToolSeoData = {
  toolId: "remove",
  toolName: "Remove PDF Pages Online Free",
  shortLabel: "Removing PDF Pages",
  tagline: "Delete unwanted, blank, or confidential pages from PDF documents with instant preview",
  summary:
    "Delete unwanted or confidential pages from any PDF document. Click pages to mark for deletion, specify custom page ranges, and download a clean, pruned PDF with zero server uploads.",
  howToSteps: [
    {
      step: 1,
      title: "Upload PDF File",
      description:
        "Select your PDF document (up to 100 MB). Live visual thumbnails will be generated for every page in your file.",
    },
    {
      step: 2,
      title: "Mark Pages for Deletion",
      description:
        "Click on any page thumbnail to flag it with a red deletion overlay, or type a page range (e.g. 2-5, 8) in the quick selection bar.",
    },
    {
      step: 3,
      title: "Verify Retained Pages",
      description:
        "A live summary shows the exact number of pages remaining. Our built-in safeguard prevents accidental deletion of all pages.",
    },
    {
      step: 4,
      title: "Download Cleaned PDF",
      description:
        "Click 'Remove Pages'. The client-side Web Worker strips out the deleted streams and compiles your streamlined PDF.",
    },
  ],
  technicalDetails: {
    heading: "Clean Object Pruning and Confidential Data Removal",
    paragraphs: [
      "Simply hiding a page in a PDF viewer does not remove its underlying text, images, or metadata from the document file. If confidential data remains in orphaned object dictionaries, sensitive information can be recovered by tech-savvy third parties.",
      "PDFKarlo uses `pdf-lib` to completely exclude marked pages from the newly compiled PDF document catalog. Excluded page streams, font subsets, and associated annotations are omitted from the output cross-reference table, ensuring permanent deletion.",
      "Because all document manipulation runs inside your browser sandbox, confidential sheets never leave your device, giving you complete data privacy for legal contracts, medical charts, and financial filings.",
    ],
  },
  useCases: [
    {
      tag: "Document Cleanup",
      title: "Deleting Blank Scanner Sheets",
      description:
        "Strip out trailing blank pages and accidental empty scans generated by automatic multi-page office scanners.",
    },
    {
      tag: "Privacy & Confidentiality",
      title: "Removing Sensitive Pricing & Vendor Sheets",
      description:
        "Remove internal wholesale pricing sheets, confidential partner terms, or executive signatures before emailing proposals to prospects.",
    },
    {
      tag: "Email & File Optimization",
      title: "Pruning Heavy Unneeded Pages",
      description:
        "Delete bulky appendix sections and high-resolution cover photos to reduce document size before attaching to email.",
    },
  ],
  specifications: {
    maxFileSize: "100 MB per file",
    engine: "pdf-lib & Web Workers",
    privacy: "100% In-Browser (0 bytes uploaded)",
    outputFormat: "Standard Vector PDF (.pdf)",
    browserSupport: "Chrome, Edge, Safari, Firefox, Opera",
  },
  faqs: [
    {
      question: "How do I remove specific pages from a PDF?",
      answer:
        "Click on the page thumbnails you wish to delete (they will show a red trash badge and semi-transparent overlay) or type a range like '2-4' in the selection box, then click 'Remove Pages'.",
    },
    {
      question: "Can I accidentally delete all pages from my PDF?",
      answer:
        "No. PDFKarlo includes an automatic safeguard that disables deletion if all pages are selected, ensuring you always retain at least one valid page.",
    },
    {
      question: "Are removed pages permanently deleted?",
      answer:
        "Yes. PDFKarlo compiles a new PDF that excludes the discarded page streams entirely. The data cannot be recovered from the exported document.",
    },
    {
      question: "Is there any cost or subscription to remove PDF pages?",
      answer:
        "No. Removing PDF pages on PDFKarlo is 100% free with no account registration and no watermark.",
    },
    {
      question: "PDF se pages kaise delete kare (How to delete pages in Hindi)?",
      answer:
        "PDFKarlo par PDF upload karein, jin pages ko hatana ho un par click karke select karein (red mark lag jayega), aur 'Remove Pages' par click karein. Aapka clean PDF turant download ho jayega.",
    },
  ],
  contextualWorkflows: [
    { toolId: "reorder", leadText: "Need to rearrange the remaining sheets?", anchorText: "Reorder PDF pages", trailText: " into the right sequence." },
    { toolId: "compress", leadText: "Want an even smaller final file?", anchorText: "Compress PDF", trailText: " after deleting extra pages." },
  ],
  relatedTools: [
    ALL_TOOLS_CATALOG.split,
    ALL_TOOLS_CATALOG.reorder,
    ALL_TOOLS_CATALOG.wordToPdf,
    ALL_TOOLS_CATALOG.pdfToWord,
  ],
};

export const PDF_TO_WORD_SEO_DATA: ToolSeoData = {
  toolId: "pdf-to-word",
  toolName: "Convert PDF to Word Online Free",
  shortLabel: "PDF to Word Conversion",
  tagline: "Turn PDF documents into editable Word (.docx) files locally in your browser with zero uploads",
  summary:
    "Extract text, headings, tables, and embedded images from any unencrypted PDF into a standard .docx document directly inside your browser without uploading files to external servers.",
  howToSteps: [
    {
      step: 1,
      title: "Select Your PDF Document",
      description:
        "Choose a PDF file (up to 100 MB) from your device. PDFKarlo checks file signatures, page counts, and whether an embedded text layer is present.",
    },
    {
      step: 2,
      title: "Preview Pages & Conversion Options",
      description:
        "Inspect local page thumbnails in the preview grid and toggle table reconstruction, embedded image extraction, or page breaks as needed.",
    },
    {
      step: 3,
      title: "Reconstruct Word Layout Locally",
      description:
        "Click 'Convert to Word (.docx)'. PDF.js extracts positioned text, font styles, table grids, and images to assemble an OOXML .docx archive in browser RAM.",
    },
    {
      step: 4,
      title: "Download Editable .DOCX File",
      description:
        "Review the conversion summary (paragraphs, tables, images, and any layout notices) and click Download to save your .docx file immediately.",
    },
  ],
  technicalDetails: {
    heading: "How In-Browser PDF to Word Reconstruction Works",
    paragraphs: [
      "Unlike Word files, PDF documents store fixed-position drawing instructions rather than semantic paragraphs or tables. Converting a PDF back into an editable Word (.docx) document requires inspecting text coordinates, baseline groupings, font weights, vector borders, and embedded image streams.",
      "PDFKarlo uses Mozilla PDF.js inside a local Web Worker to analyze each page's text runs, font styles, fill colors, vector line segments, and image XObjects. Our client-side layout reconstructor groups lines into paragraphs and headings, detects bordered and columnar tables, and packs a standards-compliant .docx file using the MIT-licensed docx library.",
      "Because all parsing and packaging stay inside your browser tab with zero server uploads, sensitive contracts, resumes, and financial statements remain completely private. For complex layouts, we document known formatting trade-offs transparently rather than overpromising pixel-identical reconstruction.",
    ],
  },
  useCases: [
    {
      tag: "Editing & Revisions",
      title: "Updating Resumes, Contracts & Proposals",
      description:
        "Convert a finalized PDF back into an editable .docx file when you need to update clauses, refresh dates, or revise copy without retyping everything manually.",
    },
    {
      tag: "Reports & Data",
      title: "Extracting Structured Tables & Paragraphs",
      description:
        "Recover structured grid tables and multi-section report text into Microsoft Word, Google Docs, or LibreOffice Writer for editing and reuse.",
    },
    {
      tag: "Confidential Documents",
      title: "Private Legal & Financial Conversions",
      description:
        "Keep NDAs, tax notices, and medical forms completely off external conversion servers while producing clean editable drafts on your own machine.",
    },
  ],
  specifications: {
    maxFileSize: "100 MB per file (up to 500 pages)",
    engine: "pdfjs-dist, pdf-lib & docx (Client-Side)",
    privacy: "100% In-Browser (0 bytes uploaded)",
    outputFormat: "Microsoft Word (.docx)",
    browserSupport: "Chrome, Edge, Safari, Firefox, Opera",
  },
  limitations: [
    "PDF is a fixed-layout format, so complex multi-column magazine designs, overlapping text boxes, or custom positioning may simplify into linear document flow.",
    "Scanned or image-only PDFs without an embedded text layer cannot be turned into editable text because PDFKarlo runs locally without cloud OCR; scanned pages are preserved as embedded images.",
    "Embedded PDF fonts not installed locally map to standard Word equivalents (Calibri, Times New Roman, or Courier New), which can slightly affect line wrapping.",
    "Borderless tables with irregular column spacing, mathematical equations, rotated text, and password-protected PDFs may require manual cleanup or prior decryption.",
  ],
  faqs: [
    {
      question: "Does PDFKarlo preserve tables, images, and headings when converting PDF to Word?",
      answer:
        "Yes, as accurately as browser-local layout reconstruction permits. PDFKarlo detects heading sizes, bold/italic styles, embedded PNG/JPEG images, bordered grid tables, and aligned multi-column tables. However, intricate multi-column magazine layouts or overlapping vector diagrams may not match the original PDF pixel-for-pixel.",
    },
    {
      question: "What happens if I upload a scanned PDF without selectable text?",
      answer:
        "PDFKarlo detects scanned image-only PDFs during inspection and notifies you clearly. Because no server uploads or cloud OCR are performed, scanned pages are preserved as embedded images inside the generated .docx file rather than editable text.",
    },
    {
      question: "Can I convert a password-protected PDF to Word?",
      answer:
        "No. Password-protected or encrypted PDFs are cleanly rejected during local magic-byte and security inspection. Please remove password protection before converting.",
    },
    {
      question: "Are my PDF or Word files sent to any server during conversion?",
      answer:
        "Never. Zero bytes leave your browser. All PDF parsing, image decoding, and .docx ZIP generation happen strictly in local browser memory.",
    },
    {
      question: "PDF ko Word (.docx) me free mein kaise convert kare (Hindi)?",
      answer:
        "PDFKarlo par apna PDF select karein, preview check karein, aur 'Convert to Word (.docx)' button par click karein. Kuch hi seconds mein aapka editable Word file bina kisi server upload ke download ke liye ready ho jayega.",
    },
  ],
  contextualWorkflows: [
    { toolId: "word-to-pdf", leadText: "Finished editing your exported .docx?", anchorText: "Convert Word to PDF", trailText: " for a share-ready copy." },
    { toolId: "split", leadText: "Only need a few chapters converted?", anchorText: "Split PDF", trailText: " first to isolate those pages." },
  ],
  relatedTools: [
    ALL_TOOLS_CATALOG.wordToPdf,
    ALL_TOOLS_CATALOG.merge,
    ALL_TOOLS_CATALOG.split,
    ALL_TOOLS_CATALOG.remove,
  ],
};

export const WORD_TO_PDF_SEO_DATA: ToolSeoData = {
  toolId: "word-to-pdf",
  toolName: "Convert Word to PDF Online Free",
  shortLabel: "Word to PDF Conversion",
  tagline: "Turn Microsoft Word (.docx) documents into crisp, share-ready PDFs locally in your browser",
  summary:
    "Convert .docx Word files into multi-page PDF documents directly in your browser. Preserves headings, styled text, bordered tables, lists, and embedded images with zero server uploads.",
  howToSteps: [
    {
      step: 1,
      title: "Select a .DOCX Word Document",
      description:
        "Choose or drop a .docx file (up to 100 MB) from your computer or phone. PDFKarlo validates the OOXML archive and checks for encryption or legacy .doc files.",
    },
    {
      step: 2,
      title: "Review Rendered Page Previews",
      description:
        "Inspect local page thumbnails of your Word document right in the workspace and zoom into any page to check margins, tables, and image placement.",
    },
    {
      step: 3,
      title: "Convert to PDF Locally",
      description:
        "Click 'Convert to PDF'. The browser-local renderer paginates sections cleanly without slicing lines or table rows and compiles a standard PDF via pdf-lib.",
    },
    {
      step: 4,
      title: "Download Your PDF",
      description:
        "Save your generated PDF instantly with zero watermarks, zero signups, and zero network transfers of your confidential Word content.",
    },
  ],
  technicalDetails: {
    heading: "How Client-Side Word (.docx) to PDF Conversion Works",
    paragraphs: [
      "Most online Word-to-PDF converters upload your .docx files to cloud servers running Microsoft Office or LibreOffice. PDFKarlo preserves 100% browser-local privacy by parsing the OOXML package (.docx) directly in your browser using JSZip and docx-preview.",
      "Our local renderer interprets Word styles, paragraph alignments, numbered lists, bordered and shaded tables, headers, footers, and base64-embedded images at exact A4 or Letter page dimensions. Long flowing sections are paginated cleanly at paragraph, line, and table-row boundaries before assembling the PDF with pdf-lib.",
      "For English and Latin text, PDFKarlo also overlays an invisible searchable text layer inside the generated PDF so text search (Ctrl+F) works in PDF viewers while keeping complex typography, tables, and Unicode scripts visually intact.",
    ],
  },
  useCases: [
    {
      tag: "Job Applications",
      title: "Sending Fixed-Layout Resumes & Cover Letters",
      description:
        "Lock your .docx resume formatting into a clean PDF before uploading to job portals so recruiters see consistent margins and tables.",
    },
    {
      tag: "Invoices & Business",
      title: "Archiving Client Proposals & Invoices",
      description:
        "Convert Word invoices, purchase orders, and statements containing shaded pricing tables and company logos into portable PDFs.",
    },
    {
      tag: "Academic & Personal",
      title: "Submitting Assignments & Official Letters",
      description:
        "Export multi-page reports, essays, and formal applications into PDF right in your browser without creating an account or uploading private drafts.",
    },
  ],
  specifications: {
    maxFileSize: "100 MB per .docx file (up to 500 pages)",
    engine: "docx-preview, modern-screenshot & pdf-lib",
    privacy: "100% In-Browser (0 bytes uploaded)",
    outputFormat: "Standard Portable Document Format (.pdf)",
    browserSupport: "Chrome, Edge, Safari, Firefox, Opera",
  },
  limitations: [
    "Only .docx (Office Open XML) files are supported. Legacy binary .doc (Word 97-2003), .rtf, .odt, and password-encrypted .docx files are rejected with clear guidance.",
    "Desktop-only fonts not installed on your operating system fall back to local system equivalents, which can cause slight line-break or pagination differences compared to Microsoft Word.",
    "Advanced Word features such as dynamic Table of Contents page numbers, VBA macros, tracked-change balloons, SmartArt, and legacy .emf/.wmf metafiles may not render identically.",
    "PDF pages are rendered from browser layout snapshots with an optional invisible searchable text layer for standard Latin text; visual fidelity is prioritized over editable vector text streams.",
  ],
  faqs: [
    {
      question: "Which Word file formats are supported?",
      answer:
        "PDFKarlo supports modern Microsoft Word .docx files up to 100 MB. Legacy binary .doc files, .rtf, .odt, and password-encrypted Word files are cleanly detected and rejected with instructions on how to re-save as unencrypted .docx.",
    },
    {
      question: "Does Word to PDF preserve tables, colors, and embedded images?",
      answer:
        "Yes. Bordered and shaded tables, headings, bold/italic/colored text, bulleted or numbered lists, and embedded PNG/JPEG images are rendered locally and preserved across multi-page PDFs.",
    },
    {
      question: "Will the output PDF look 100% identical to Microsoft Word on desktop?",
      answer:
        "We aim for high visual accuracy, but browser-local conversion cannot guarantee 100% identical pagination for every proprietary Microsoft Word font, SmartArt graphic, or complex floating text wrap. Always preview pages before downloading.",
    },
    {
      question: "Can I search text inside the converted PDF?",
      answer:
        "Yes. By default, PDFKarlo embeds an invisible searchable text layer alongside the high-resolution page render for standard Latin text so Ctrl+F search works in PDF readers.",
    },
    {
      question: "Word (.docx) file ko PDF me free mein kaise badle (Hindi)?",
      answer:
        "PDFKarlo par apni .docx Word file chunein, page previews dekhein, aur 'Convert to PDF' par click karein. Bina kisi server upload ya signup ke aapka PDF turant download ho jayega.",
    },
  ],
  contextualWorkflows: [
    { toolId: "compress", leadText: "Converted PDF too large for upload portals?", anchorText: "Compress PDF", trailText: " locally in your browser." },
    { toolId: "merge", leadText: "Combining your report with other PDFs?", anchorText: "Merge PDF files", trailText: " into one packet." },
  ],
  relatedTools: [
    ALL_TOOLS_CATALOG.pdfToWord,
    ALL_TOOLS_CATALOG.merge,
    ALL_TOOLS_CATALOG.split,
    ALL_TOOLS_CATALOG.rotate,
  ],
};

export const PDF_TO_JPG_SEO_DATA: ToolSeoData = {
  toolId: "pdf-to-jpg",
  toolName: "Convert PDF to JPG Online Free",
  shortLabel: "PDF to JPG Conversion",
  tagline: "Render PDF pages into high-resolution JPG images locally inside your browser",
  summary:
    "Convert all pages or selected pages from any unencrypted PDF document into sharp JPEG images. Download individual JPG files or bundle all converted pages in a single ZIP archive with zero server uploads.",
  howToSteps: [
    {
      step: 1,
      title: "Select Your PDF Document",
      description:
        "Choose or drop a PDF file up to 100 MB (max 500 pages). PDFKarlo validates the document structure and renders live thumbnails locally.",
    },
    {
      step: 2,
      title: "Choose Pages & Quality",
      description:
        "Convert all pages or pick specific page cards, and choose Standard (108 DPI), High Quality (144 DPI), or Ultra Crisp (216 DPI) output.",
    },
    {
      step: 3,
      title: "Render JPG Images Locally",
      description:
        "Click Convert to JPG. PDF.js rasterizes each page directly on HTML5 Canvas while preserving original page rotation and aspect ratio.",
    },
    {
      step: 4,
      title: "Download Single JPGs or ZIP",
      description:
        "Preview every converted image and download individual pages directly, or grab all converted JPGs together in one instant ZIP download.",
    },
  ],
  technicalDetails: {
    heading: "Client-Side High-DPI Rasterization via Mozilla PDF.js",
    paragraphs: [
      "PDFKarlo uses Mozilla PDF.js with a local Web Worker to decode PDF vector graphics, embedded images, and font glyphs into crisp HTML5 Canvas bitmaps inside your browser memory.",
      "Each page renders against a solid white canvas background (since JPEG does not support alpha transparency) using each page's inherent orientation and aspect ratio, then encodes directly to binary JPEG blobs via canvas.toBlob without keeping giant base64 copies in RAM.",
      "Multi-page exports are packaged into a ZIP archive with zero-overhead STORE framing because JPEG files are already compressed, giving fast downloads with zero external server transfers.",
    ],
  },
  useCases: [
    {
      tag: "Presentations & Social",
      title: "Sharing Slides & Brochures as Images",
      description:
        "Turn PDF flyers, product catalogs, and slide decks into crisp JPG images ready for WhatsApp, LinkedIn, presentations, and websites.",
    },
    {
      tag: "Design & Review",
      title: "Extracting Selected Proof Pages",
      description:
        "Pick just the specific pages you need from a 100-page proof PDF and export only those sheets cleanly as individual JPGs.",
    },
    {
      tag: "Confidential Documents",
      title: "Offline-Safe Document Snapshots",
      description:
        "Convert sensitive tax receipts, forms, and certificates into image snapshots without uploading confidential files to third-party servers.",
    },
  ],
  specifications: {
    maxFileSize: "100 MB per file (up to 500 pages)",
    engine: "pdfjs-dist Web Worker, HTML5 Canvas & JSZip",
    privacy: "100% In-Browser (0 bytes uploaded)",
    outputFormat: "JPEG (.jpg) or ZIP Archive (.zip)",
    browserSupport: "Chrome, Edge, Safari, Firefox, Opera",
  },
  limitations: [
    "Exported JPG files are raster images rather than editable text or vector PDFs.",
    "Very large poster or CAD PDF sheets are automatically capped around 16 megapixels per page so browser tabs do not run out of canvas memory.",
    "Password-protected PDFs must be unlocked before conversion.",
  ],
  faqs: [
    {
      question: "Can I convert only specific pages of a PDF to JPG?",
      answer:
        "Yes! Switch to 'Select Pages' mode, click the exact page cards you want, and export only those selected pages.",
    },
    {
      question: "Can I download each page as a separate JPG or all pages together?",
      answer:
        "Both options are available after conversion: download any individual JPG directly from the results grid, or click 'Download All as ZIP' to save every converted page in one archive.",
    },
    {
      question: "Does PDF to JPG preserve rotated or landscape PDF pages?",
      answer:
        "Yes. PDFKarlo respects each page's PDF rotation flag and exact dimensions so landscape and portrait pages keep their correct aspect ratio.",
    },
    {
      question: "Are my PDF files uploaded anywhere during conversion?",
      answer:
        "No. Every page is decoded and encoded inside your own browser tab using local memory with zero server uploads.",
    },
    {
      question: "PDF ko JPG image me free mein kaise convert kare (Hindi)?",
      answer:
        "PDFKarlo par apna PDF select karein, saare pages ya specific page cards chunein, quality preset (Standard 108 DPI, High 144 DPI ya Ultra Crisp 216 DPI) set karein, aur Convert to JPG dabayein. Bina kisi upload ke aap single JPG ya ZIP download kar sakte hain.",
    },
  ],
  contextualWorkflows: [
    { toolId: "jpg-to-pdf", leadText: "Need to bundle exported images back together?", anchorText: "Convert JPG to PDF", trailText: " in your preferred order." },
    { toolId: "rotate", leadText: "Source pages oriented sideways?", anchorText: "Rotate PDF pages", trailText: " before exporting images." },
  ],
  relatedTools: [
    ALL_TOOLS_CATALOG.split,
    ALL_TOOLS_CATALOG.merge,
    ALL_TOOLS_CATALOG.jpgToPdf,
    ALL_TOOLS_CATALOG.pdfToWord,
  ],
};

export const JPG_TO_PDF_SEO_DATA: ToolSeoData = {
  toolId: "jpg-to-pdf",
  toolName: "Convert JPG to PDF Online Free",
  shortLabel: "JPG to PDF Conversion",
  tagline: "Combine JPG/JPEG photos into a share-ready PDF document locally inside your browser",
  summary:
    "Convert single or multiple JPG/JPEG images into one clean PDF document. Drag and drop images into any order, adjust page size (Fit to Image, A4, US Letter) and margins, and build your PDF in a local Web Worker.",
  howToSteps: [
    {
      step: 1,
      title: "Select or Drop JPG Images",
      description:
        "Upload one or multiple .jpg / .jpeg images (up to 100 MB each, 200 MB combined, up to 500 images). PDFKarlo validates authentic JPEG signatures locally.",
    },
    {
      step: 2,
      title: "Reorder & Configure Layout",
      description:
        "Drag cards into your preferred sequence or reverse order, remove unwanted shots, and choose Fit to Image, A4, or US Letter sizing.",
    },
    {
      step: 3,
      title: "Build PDF in Web Worker",
      description:
        "Click Convert Images to PDF. Transferred JPEG streams are compiled into a standards-compliant PDF off the main thread while preserving aspect ratios.",
    },
    {
      step: 4,
      title: "Download Combined PDF",
      description:
        "Save your generated PDF instantly with zero watermarks, zero signups, and zero network uploads.",
    },
  ],
  technicalDetails: {
    heading: "Zero-Upload JPEG Encapsulation & EXIF-Aware Page Layout",
    paragraphs: [
      "PDFKarlo inspects uploaded files client-side for valid .jpg/.jpeg extensions and FF D8 FF JPEG magic bytes before creating lightweight object-URL previews without duplicating image ArrayBuffers in UI state.",
      "For standard JPEGs, raw compressed image streams are transferred into an isolated Web Worker and embedded directly via pdf-lib without degrading image quality through unnecessary re-encoding. Smartphone photos carrying non-default EXIF orientation flags are normalized upright cleanly so pages never appear sideways.",
      "Every page scales images proportionally using preserved aspect ratios within Fit-to-Image dimensions or centered A4/US Letter sheets.",
    ],
  },
  useCases: [
    {
      tag: "Scans & Forms",
      title: "Combining Photo Scans into One PDF",
      description:
        "Assemble multi-page passport copies, bills, or handwritten notes photographed on your phone into a single clean PDF packet.",
    },
    {
      tag: "Portfolios & Proofing",
      title: "Compiling Product & Design Sheets",
      description:
        "Order multiple JPEG mockups or photography sheets into an A4 or original-dimension PDF brochure.",
    },
    {
      tag: "Private Records",
      title: "Zero-Upload ID & Document Archiving",
      description:
        "Convert sensitive ID photos and receipts locally on your device without uploading files to external PDF cloud APIs.",
    },
  ],
  specifications: {
    maxFileSize: "100 MB per JPG (200 MB combined, max 500 images)",
    engine: "pdf-lib Transferable Web Worker",
    privacy: "100% In-Browser (0 bytes uploaded)",
    outputFormat: "Standard Portable Document Format (.pdf)",
    browserSupport: "Chrome, Edge, Safari, Firefox, Opera",
  },
  limitations: [
    "Only .jpg and .jpeg image files are supported right now; PNG, WebP, GIF, and HEIC files are explicitly rejected with clear guidance.",
    "Maximum 500 images per PDF and 200 MB combined upload size are enforced to protect browser tab memory.",
    "Exported PDFs contain embedded image pages rather than OCR-searchable text.",
  ],
  faqs: [
    {
      question: "Which image formats does JPG to PDF accept?",
      answer:
        "Only authentic .jpg and .jpeg images (verified by binary JPEG signature) are accepted. Non-JPG formats such as PNG or WebP are clearly rejected instead of failing silently.",
    },
    {
      question: "Can I rearrange JPG pages before creating the PDF?",
      answer:
        "Yes! Drag and drop preview cards or use the Move Left / Move Right and Reverse Order controls before clicking Convert.",
    },
    {
      question: "Does JPG to PDF stretch or crop my photos?",
      answer:
        "No. Every image keeps its exact natural aspect ratio whether you choose Fit to Image, A4, or US Letter sizing.",
    },
    {
      question: "How large can my JPG files be?",
      answer:
        "Each individual JPG can be up to 100 MB, with a combined total limit of 200 MB and up to 500 images per PDF.",
    },
    {
      question: "Photo ya JPG ko PDF kaise banaye (Hindi)?",
      answer:
        "PDFKarlo ke JPG to PDF tool mein ek ya multiple JPG/JPEG photos select karein, unhe drag karke sahi order mein lagayein, aur A4, US Letter ya Fit to Image size chunein. Sidha browser mein bina upload ke clean PDF ready ho jayega.",
    },
  ],
  contextualWorkflows: [
    { toolId: "compress", leadText: "High-resolution photos making the PDF heavy?", anchorText: "Compress PDF", trailText: " to shrink file size." },
    { toolId: "reorder", leadText: "Want to adjust page sequence after export?", anchorText: "Reorder PDF pages", trailText: " visually." },
  ],
  relatedTools: [
    ALL_TOOLS_CATALOG.pdfToJpg,
    ALL_TOOLS_CATALOG.compress,
    ALL_TOOLS_CATALOG.merge,
    ALL_TOOLS_CATALOG.split,
  ],
};

export const COMPRESS_SEO_DATA: ToolSeoData = {
  toolId: "compress",
  toolName: "Compress PDF Online Free",
  shortLabel: "PDF Compression",
  tagline: "Shrink PDF file sizes in browser memory while preserving searchable text and hyperlinks",
  summary:
    "Analyze and compress PDF files up to 100 MB directly in your browser. Optimize oversized embedded images, prune redundant metadata bloat, and compact PDF object streams with honest size reduction metrics and zero uploads.",
  howToSteps: [
    {
      step: 1,
      title: "Select a PDF up to 100 MB",
      description:
        "Choose or drop your PDF file. PDFKarlo inspects embedded images, metadata streams, and structure locally before compression.",
    },
    {
      step: 2,
      title: "Select Compression Level or Slider",
      description:
        "Pick Strong, Recommended, or Light Compression—or fine-tune the 0–100 intensity slider while viewing a live stream-based size estimate.",
    },
    {
      step: 3,
      title: "Optimize Locally in Browser",
      description:
        "Click Compress PDF. Embedded raster images are selectively recompressed while keeping vector typography, links, and annotations untouched.",
    },
    {
      step: 4,
      title: "Compare Exact Sizes & Download",
      description:
        "Review original size, compressed size, and exact reduction percentage before downloading your compressed PDF.",
    },
  ],
  technicalDetails: {
    heading: "In-Place Image Optimization & PDF Object Stream Compaction",
    paragraphs: [
      "Many web-based PDF compressors flatten every page into raster JPEG snapshots, which breaks text selection, Ctrl+F search, vector sharp lines, and clickable hyperlinks. PDFKarlo preserves document structure cleanly by modifying embedded PDF image XObjects directly inside the PDF object tree.",
      "High-resolution JPEG (/DCTDecode) and heavy lossless raster bitmaps (/FlateDecode RGB/Grayscale) are selectively downsampled to preset dimension caps and re-encoded only when byte savings exceed a minimum threshold, while uncompressed content streams are zlib-deflated and object tables are packed using PDF Object Streams.",
      "Pure text/vector PDFs already encoded tightly by Word, LaTeX, or Acrobat have little redundant data left to remove losslessly. PDFKarlo reports actual byte differences honestly and never displays fabricated savings when a file cannot shrink further.",
    ],
  },
  useCases: [
    {
      tag: "Email & Portals",
      title: "Shrinking Photo-Heavy Application Packets",
      description:
        "Compress scanned forms, portfolio PDFs, and Word exports containing heavy embedded pictures so they pass strict upload size caps.",
    },
    {
      tag: "Reports & Decks",
      title: "Keeping Vector Text & Hyperlinks Intact",
      description:
        "Reduce oversized marketing decks or academic reports while keeping every table, font glyph, bookmark, and URL clickable.",
    },
    {
      tag: "Confidential Filings",
      title: "Zero-Upload Document Optimization",
      description:
        "Shrink legal contracts and tax PDFs strictly inside client RAM without uploading sensitive files to external servers.",
    },
  ],
  specifications: {
    maxFileSize: "100 MB per file (up to 500 pages)",
    engine: "pdf-lib XObject Stream Optimizer & HTML5 Canvas",
    privacy: "100% In-Browser (0 bytes uploaded)",
    outputFormat: "Optimized Vector/Hybrid PDF (.pdf)",
    browserSupport: "Chrome, Edge, Safari, Firefox, Opera",
  },
  limitations: [
    "Image compression across Strong, Recommended, Light, and custom slider levels is lossy on embedded RGB/Grayscale raster images; pure lossless mode is not guaranteed when image downsampling is applied.",
    "Pure vector-text PDFs with no heavy images (or PDFs already tightly compressed) may achieve small or zero byte reduction without destructive rasterization.",
    "CMYK print-plate, indexed-palette, JPEG2000 (/JPXDecode), and stencil-mask images are preserved untouched to avoid color distortion or broken transparency.",
  ],
  faqs: [
    {
      question: "Does Compress PDF turn selectable text into blurry images?",
      answer:
        "No. PDFKarlo optimizes embedded image XObjects, removes redundant metadata bloat, and compacts object streams while preserving vector text, fonts, hyperlinks, and annotations.",
    },
    {
      question: "Why did my text-only PDF barely shrink?",
      answer:
        "Most text-heavy PDFs already use compressed font subsets and Flate-compressed text streams. Because PDFKarlo refuses to degrade crisp text into blurry images or fabricate fake percentages, already-optimized text files report minimal or 0% reduction honestly.",
    },
    {
      question: "Which compression preset or slider value should I pick?",
      answer:
        "Start with Recommended Compression (55/100) for balanced quality and strong savings on image-heavy PDFs. Choose Light Compression (25/100) for finer detail, Strong Compression (85/100) for tight upload limits, or drag the 0–100 slider for a custom level.",
    },
    {
      question: "Is my file uploaded to a server to compress?",
      answer:
        "Never. Document analysis, image re-encoding, and PDF reassembly happen 100% locally inside your web browser.",
    },
    {
      question: "PDF ka size kam kaise kare (200KB / 500KB forms ke liye)?",
      answer:
        "Apna PDF upload karke Strong, Recommended ya Light preset chunein, ya 0–100 slider ko adjust karke Live Output Estimate dekhein. Image-heavy PDFs mein size kaafi kam hota hai, jabki fixed KB exact target depend karta hai ki file mein kitni images hain — par text aur links hamesha sharp rehte hain.",
    },
  ],
  contextualWorkflows: [
    { toolId: "merge", leadText: "Need to combine multiple compressed files?", anchorText: "Merge PDF files", trailText: " into one document." },
    { toolId: "remove", leadText: "Want to cut file size further by trimming pages?", anchorText: "Remove PDF pages", trailText: " you no longer need." },
  ],
  relatedTools: [
    ALL_TOOLS_CATALOG.merge,
    ALL_TOOLS_CATALOG.split,
    ALL_TOOLS_CATALOG.pdfToJpg,
    ALL_TOOLS_CATALOG.wordToPdf,
  ],
};

export const HOMEPAGE_FAQS: FaqItem[] = [
  {
    question: "What is PDFKarlo?",
    answer:
      "PDFKarlo is a free, privacy-first online PDF utility platform. It provides 10 essential tools to merge, split, rotate, reorder, remove PDF pages, compress PDFs, and convert between PDF, Word (.docx), and JPG directly inside your web browser without uploading documents to remote servers.",
  },
  {
    question: "Are all tools on PDFKarlo really free to use?",
    answer:
      "Yes. All 10 currently live PDF tools on PDFKarlo are completely free. There are no subscriptions, no credit card requirements, no paywalls, and no watermarks added to your exported files.",
  },
  {
    question: "How is PDFKarlo different from traditional online PDF editors?",
    answer:
      "Traditional online PDF tools upload your confidential documents (contracts, financial records, medical forms) to external cloud servers. PDFKarlo operates on an entirely client-side architecture using browser-local JavaScript and Web Worker threads. Your PDF files are processed directly in your device's memory and never leave your machine.",
  },
  {
    question: "What is the maximum PDF file size supported?",
    answer:
      "PDFKarlo supports individual files up to 100 MB per file (and up to 200 MB combined when merging PDFs), up to 500 pages. This limit is intentionally configured to guarantee fast, responsive memory allocation directly inside your browser without causing browser tabs to crash.",
  },
  {
    question: "Do I need to create an account or install any software?",
    answer:
      "No account, email signup, or software installation is required. PDFKarlo runs instantly in any modern web browser on desktop, laptop, tablet, or mobile phone.",
  },
  {
    question: "Can I use PDFKarlo on my mobile phone (Android / iPhone)?",
    answer:
      "Yes. PDFKarlo is fully mobile-responsive and works seamlessly on mobile web browsers including Google Chrome, Apple Safari, Samsung Internet, and Firefox.",
  },
  {
    question: "PDF ka kaam online bina signup ke kaise kare (Conversational search)?",
    answer:
      "PDFKarlo ke saath aap bina kisi account ya signup ke apne PDF documents ko merge, split, rotate, reorder aur clean kar sakte hain. Bas tool choose karein, file select karein, aur turant processed PDF download karein — 100% free aur secure.",
  },
];

