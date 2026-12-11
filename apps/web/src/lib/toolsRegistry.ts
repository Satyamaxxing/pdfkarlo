// Registry of all 10 client-side PDF, Word, and image tools.
/**
 * Central Tool Registry for PDFKarlo
 * Single source of truth for functional tools, upcoming roadmap items,
 * categories, switcher navigation, footer links, and SEO related-tool cards.
 */

export type ToolCategoryId = "organize" | "convert" | "optimize" | "future";

export type LiveToolId =
  | "merge"
  | "split"
  | "rotate"
  | "reorder"
  | "remove"
  | "pdf-to-word"
  | "word-to-pdf"
  | "jpg-to-pdf"
  | "pdf-to-jpg"
  | "compress";

export interface ToolCategoryMeta {
  id: ToolCategoryId;
  title: string;
  description: string;
}

export interface LiveToolDefinition {
  id: LiveToolId;
  name: string;
  shortName: string;
  footerTag: string;
  description: string;
  href: string;
  canonicalHref: string;
  iconSrc: string;
  category: Exclude<ToolCategoryId, "future">;
  status: "live";
  seoTitle?: string;
  seoDescription?: string;
}

export interface FutureToolDefinition {
  id: string;
  name: string;
  description: string;
  category: "future";
  status: "upcoming";
  badgeText: string;
}

export const TOOL_CATEGORIES: ToolCategoryMeta[] = [
  {
    id: "organize",
    title: "Organize PDF",
    description: "Combine, split, rotate, reorder, and delete pages cleanly inside browser memory.",
  },
  {
    id: "convert",
    title: "Convert PDF",
    description: "Convert between PDF, Word (.docx), and image formats locally with zero server uploads.",
  },
  {
    id: "optimize",
    title: "Optimize PDF",
    description: "Reduce PDF file size while preserving text, links, and document structure.",
  },
  {
    id: "future",
    title: "Future Tools",
    description: "Upcoming browser-local PDF utilities planned for future releases.",
  },
];

export const LIVE_TOOLS: LiveToolDefinition[] = [
  // 1. Organize PDF
  {
    id: "merge",
    name: "Merge PDF",
    shortName: "Merge",
    footerTag: "Combine Files",
    description: "Combine multiple PDF documents into a single unified file in your preferred order.",
    href: "/merge",
    canonicalHref: "/merge/",
    iconSrc: "/icons/tool-merge.png",
    category: "organize",
    status: "live",
  },
  {
    id: "split",
    name: "Split PDF",
    shortName: "Split",
    footerTag: "Extract Pages",
    description: "Extract specific page ranges, extract single sheets, or burst each page into standalone files.",
    href: "/split",
    canonicalHref: "/split/",
    iconSrc: "/icons/tool-split.png",
    category: "organize",
    status: "live",
  },
  {
    id: "rotate",
    name: "Rotate PDF",
    shortName: "Rotate",
    footerTag: "Fix Orientation",
    description: "Rotate document pages by 90, 180, or 270 degrees with persistent orientation preservation.",
    href: "/rotate",
    canonicalHref: "/rotate/",
    iconSrc: "/icons/tool-rotate.png",
    category: "organize",
    status: "live",
  },
  {
    id: "reorder",
    name: "Reorder Pages",
    shortName: "Reorder",
    footerTag: "Rearrange Sequence",
    description: "Visually resequence document pages via client-side preview and drag-and-drop orchestration.",
    href: "/reorder",
    canonicalHref: "/reorder/",
    iconSrc: "/icons/tool-reorder.png",
    category: "organize",
    status: "live",
  },
  {
    id: "remove",
    name: "Remove PDF Pages",
    shortName: "Remove",
    footerTag: "Delete Sheets",
    description: "Delete unwanted pages or confidential sheets from your document before sharing.",
    href: "/remove",
    canonicalHref: "/remove/",
    iconSrc: "/icons/tool-remove.png",
    category: "organize",
    status: "live",
  },
  // 2. Convert PDF
  {
    id: "pdf-to-word",
    name: "PDF to Word",
    shortName: "PDF to Word",
    footerTag: "Convert to DOCX",
    description: "Convert PDF documents into editable Word (.docx) files preserving text, tables, and images.",
    href: "/pdf-to-word",
    canonicalHref: "/pdf-to-word/",
    iconSrc: "/icons/tool-pdf-to-word.png",
    category: "convert",
    status: "live",
  },
  {
    id: "word-to-pdf",
    name: "Word to PDF",
    shortName: "Word to PDF",
    footerTag: "DOCX to PDF",
    description: "Convert Word (.docx) documents into share-ready PDFs locally with tables and layout intact.",
    href: "/word-to-pdf",
    canonicalHref: "/word-to-pdf/",
    iconSrc: "/icons/tool-word-to-pdf.png",
    category: "convert",
    status: "live",
  },
  {
    id: "jpg-to-pdf",
    name: "JPG to PDF",
    shortName: "JPG to PDF",
    footerTag: "Images to PDF",
    description: "Combine JPG/JPEG photos into one clean PDF with custom page sizes and drag-and-drop ordering.",
    href: "/jpg-to-pdf",
    canonicalHref: "/jpg-to-pdf/",
    iconSrc: "/icons/tool-jpg-to-pdf.png",
    category: "convert",
    status: "live",
  },
  {
    id: "pdf-to-jpg",
    name: "PDF to JPG",
    shortName: "PDF to JPG",
    footerTag: "Export JPG Images",
    description: "Convert PDF pages into crisp JPG images locally and download individual pages or a ZIP bundle.",
    href: "/pdf-to-jpg",
    canonicalHref: "/pdf-to-jpg/",
    iconSrc: "/icons/tool-pdf-to-jpg.png",
    category: "convert",
    status: "live",
  },
  // 3. Optimize PDF
  {
    id: "compress",
    name: "Compress PDF",
    shortName: "Compress",
    footerTag: "Optimize Size",
    description: "Reduce PDF file size via embedded image optimization and stream compaction while keeping text intact.",
    href: "/compress",
    canonicalHref: "/compress/",
    iconSrc: "/icons/tool-compress.png",
    category: "optimize",
    status: "live",
  },
];

export const FUTURE_TOOLS: FutureToolDefinition[] = [
  {
    id: "protect-pdf",
    name: "Protect PDF (AES-256)",
    description: "Password-protect documents",
    category: "future",
    status: "upcoming",
    badgeText: "Post-Launch",
  },
  {
    id: "unlock-pdf",
    name: "Unlock PDF",
    description: "Remove restrictions",
    category: "future",
    status: "upcoming",
    badgeText: "Post-Launch",
  },
  {
    id: "add-watermark-upcoming",
    name: "Add Watermark",
    description: "Apply text or image watermarks to PDF pages.",
    category: "future",
    status: "upcoming",
    badgeText: "Post-Launch",
  },
  {
    id: "sign-pdf-upcoming",
    name: "Sign PDF",
    description: "Add a signature to PDF documents.",
    category: "future",
    status: "upcoming",
    badgeText: "Post-Launch",
  },
  {
    id: "extract-pdf-images-upcoming",
    name: "Extract PDF Images",
    description: "Extract embedded images from PDF documents.",
    category: "future",
    status: "upcoming",
    badgeText: "Post-Launch",
  },
];

export function getLiveTools(): LiveToolDefinition[] {
  return LIVE_TOOLS;
}

export function getLiveToolById(id: LiveToolId): LiveToolDefinition {
  const found = LIVE_TOOLS.find((t) => t.id === id);
  if (!found) {
    throw new Error(`Tool "${id}" not found in registry.`);
  }
  return found;
}

export function getLiveToolsByCategory(
  category: Exclude<ToolCategoryId, "future">
): LiveToolDefinition[] {
  return LIVE_TOOLS.filter((tool) => tool.category === category);
}

export function getToolCategoriesWithItems() {
  const organize = getLiveToolsByCategory("organize");
  const convert = getLiveToolsByCategory("convert");
  const optimize = getLiveToolsByCategory("optimize");

  return [
    {
      ...TOOL_CATEGORIES[0],
      tools: organize,
    },
    {
      ...TOOL_CATEGORIES[1],
      tools: convert,
    },
    {
      ...TOOL_CATEGORIES[2],
      tools: optimize,
    },
  ].filter((group) => group.tools.length > 0);
}
