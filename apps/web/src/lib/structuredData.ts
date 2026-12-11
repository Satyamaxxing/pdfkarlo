// JSON-LD structured data builders for search engine rich results.
import type { FaqItem } from "@/components/ToolSeoSection";
import type { LiveToolDefinition } from "@/lib/toolsRegistry";

export const SITE_URL = "https://pdfkarlo.pages.dev/";
export const ORGANIZATION_ID = "https://pdfkarlo.pages.dev/#organization";
export const LOGO_ID = "https://pdfkarlo.pages.dev/#logo";
export const WEBSITE_ID = "https://pdfkarlo.pages.dev/#website";
export const CREATOR_ID = "https://pdfkarlo.pages.dev/#creator";

export function getGlobalSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: "PDFKarlo",
        alternateName: ["PDF Karlo", "PDFkaro", "PDF karo"],
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          "@id": LOGO_ID,
          url: "https://pdfkarlo.pages.dev/logo.png",
          contentUrl: "https://pdfkarlo.pages.dev/logo.png",
          width: 821,
          height: 199,
          caption: "PDFKarlo",
        },
        sameAs: ["https://github.com/Satyamaxxing/pdfkarlo"],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: "PDFKarlo",
        alternateName: ["PDF Karlo", "PDFkaro", "PDF karo", "PDFKarlo Tools"],
        url: SITE_URL,
        description:
          "Free browser-based PDF tools to merge, split, compress, rotate, reorder, delete pages, and convert between PDF, Word (.docx), and JPG locally with zero server uploads.",
        inLanguage: "en",
        publisher: { "@id": ORGANIZATION_ID },
      },
    ],
  };
}

export function getHomepageFaqJsonLd(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": "https://pdfkarlo.pages.dev/#faq",
    url: SITE_URL,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function getToolsDirectoryJsonLd(tools: LiveToolDefinition[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://pdfkarlo.pages.dev/tools/#webpage",
        name: "All PDFKarlo Tools Directory",
        url: "https://pdfkarlo.pages.dev/tools/",
        description:
          "Complete directory of 10 free browser-based PDF, Word, and JPG utilities that process files locally without server uploads.",
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORGANIZATION_ID },
        breadcrumb: { "@id": "https://pdfkarlo.pages.dev/tools/#breadcrumb" },
        mainEntity: { "@id": "https://pdfkarlo.pages.dev/tools/#itemlist" },
      },
      {
        "@type": "ItemList",
        "@id": "https://pdfkarlo.pages.dev/tools/#itemlist",
        name: "All 10 Free Browser PDF Tools",
        itemListOrder: "https://schema.org/ItemListUnordered",
        numberOfItems: tools.length,
        itemListElement: tools.map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: tool.name,
          url: `https://pdfkarlo.pages.dev${tool.canonicalHref}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://pdfkarlo.pages.dev/tools/#breadcrumb",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "All PDF Tools",
            item: "https://pdfkarlo.pages.dev/tools/",
          },
        ],
      },
    ],
  };
}

export function getAboutPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": "https://pdfkarlo.pages.dev/about/#webpage",
        name: "About PDFKarlo",
        url: "https://pdfkarlo.pages.dev/about/",
        description:
          "Background on PDFKarlo's browser-local document processing architecture, 10 free utilities, permissive open-source stack, and creator contact details.",
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": ORGANIZATION_ID },
        about: [{ "@id": ORGANIZATION_ID }, { "@id": CREATOR_ID }],
        breadcrumb: { "@id": "https://pdfkarlo.pages.dev/about/#breadcrumb" },
      },
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: "PDFKarlo",
        url: SITE_URL,
        logo: { "@id": LOGO_ID },
        founder: { "@id": CREATOR_ID },
      },
      {
        "@type": "Person",
        "@id": CREATOR_ID,
        name: "Satyam Kumar",
        alternateName: "Satyamaxxing",
        jobTitle: "Full-Stack Developer",
        url: "https://www.satyamaxxing.in/",
        sameAs: [
          "https://github.com/Satyamaxxing",
          "https://x.com/Satyamaxxing",
          "https://www.instagram.com/satyamaxxing/",
          "https://www.linkedin.com/in/satyamaxxing/",
        ],
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://pdfkarlo.pages.dev/about/#breadcrumb",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "About PDFKarlo",
            item: "https://pdfkarlo.pages.dev/about/",
          },
        ],
      },
    ],
  };
}

export function buildWebPageJsonLd(opts: {
  path: string;
  name: string;
  description: string;
  breadcrumbName: string;
}) {
  const normalizedPath = opts.path.startsWith("/") ? opts.path : `/${opts.path}`;
  const fullUrl = `https://pdfkarlo.pages.dev${normalizedPath}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${fullUrl}#webpage`,
        name: opts.name,
        url: fullUrl,
        description: opts.description,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORGANIZATION_ID },
        breadcrumb: { "@id": `${fullUrl}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${fullUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: opts.breadcrumbName,
            item: fullUrl,
          },
        ],
      },
    ],
  };
}

export function buildToolPageJsonLd(opts: {
  slug: string;
  name: string;
  breadcrumbName: string;
  description: string;
  applicationCategory: "BusinessApplication" | "UtilitiesApplication";
  browserRequirements?: string;
  featureList: string[];
}) {
  const toolUrl = `https://pdfkarlo.pages.dev/${opts.slug}/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${toolUrl}#webapp`,
        name: opts.name,
        url: toolUrl,
        description: opts.description,
        applicationCategory: opts.applicationCategory,
        operatingSystem: "Any (Web Browser)",
        browserRequirements:
          opts.browserRequirements ??
          "Requires a modern HTML5 browser with JavaScript, Canvas, and Web Worker support",
        isAccessibleForFree: true,
        publisher: { "@id": ORGANIZATION_ID },
        mainEntityOfPage: toolUrl,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        featureList: opts.featureList,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${toolUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "PDF Tools",
            item: "https://pdfkarlo.pages.dev/tools/",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: opts.breadcrumbName,
            item: toolUrl,
          },
        ],
      },
    ],
  };
}

export function buildToolFaqJsonLd(slug: string, faqs: FaqItem[]) {
  const toolUrl = `https://pdfkarlo.pages.dev/${slug}/`;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${toolUrl}#faq`,
    url: toolUrl,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": `${toolUrl}#webapp` },
    breadcrumb: { "@id": `${toolUrl}#breadcrumb` },
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
