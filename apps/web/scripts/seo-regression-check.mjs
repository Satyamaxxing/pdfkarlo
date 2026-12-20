import fs from "node:fs";
import path from "node:path";

const outDirArg = process.argv[2];
const outDir = outDirArg ? path.resolve(outDirArg) : path.resolve(process.cwd(), "out");
if (!fs.existsSync(outDir)) {
  console.error(`ERROR: Output directory does not exist: ${outDir}`);
  process.exit(1);
}

const canonicalRoutes = [
  "/",
  "/tools/",
  "/merge/",
  "/split/",
  "/rotate/",
  "/reorder/",
  "/remove/",
  "/pdf-to-word/",
  "/word-to-pdf/",
  "/pdf-to-jpg/",
  "/jpg-to-pdf/",
  "/compress/",
  "/security/",
  "/about/",
  "/privacy/",
  "/terms/",
];

const expectedWorkflows = {
  "/merge/": ["/reorder/", "/compress/", "/remove/"],
  "/split/": ["/rotate/", "/merge/", "/remove/"],
  "/rotate/": ["/reorder/", "/merge/"],
  "/reorder/": ["/rotate/", "/merge/", "/compress/"],
  "/remove/": ["/reorder/", "/compress/"],
  "/compress/": ["/merge/", "/remove/"],
  "/pdf-to-word/": ["/word-to-pdf/", "/split/"],
  "/word-to-pdf/": ["/compress/", "/merge/"],
  "/pdf-to-jpg/": ["/jpg-to-pdf/", "/rotate/"],
  "/jpg-to-pdf/": ["/compress/", "/reorder/"],
};

const titles = new Map();
const descriptions = new Map();
let failures = 0;

// 1. Validate sitemap.xml inventory matches canonicalRoutes
const sitemapPath = path.join(outDir, "sitemap.xml");
if (!fs.existsSync(sitemapPath)) {
  console.error("FAIL [sitemap.xml]: Missing sitemap.xml in output directory");
  failures++;
} else {
  const sm = fs.readFileSync(sitemapPath, "utf8");
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
    m[1].replace("https://pdfkarlo.pages.dev", "")
  );
  for (const r of canonicalRoutes) {
    if (!locs.includes(r)) {
      console.error(`FAIL [sitemap.xml]: Missing canonical route ${r}`);
      failures++;
    }
  }
}

for (const route of canonicalRoutes) {
  const rel = route === "/" ? "index.html" : `${route.slice(1)}index.html`;
  const filePath = path.join(outDir, rel);
  if (!fs.existsSync(filePath)) {
    console.error(`FAIL [${route}]: Missing static HTML at ${rel}`);
    failures++;
    continue;
  }

  const html = fs.readFileSync(filePath, "utf8");
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/);
  const descMatch = html.match(/<meta[^>]*name="description"[^>]*content="([^"]+)"/);
  const canonMatch = html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/);
  const h1Match = html.match(/<h1[^>]*>[\s\S]*?<\/h1>/);
  const noindex = /<meta[^>]*name="robots"[^>]*noindex/i.test(html);

  if (!titleMatch) {
    console.error(`FAIL [${route}]: Missing <title>`);
    failures++;
  } else {
    const t = titleMatch[1].trim();
    if (titles.has(t)) {
      console.error(`FAIL [${route}]: Duplicate <title> with ${titles.get(t)}`);
      failures++;
    }
    titles.set(t, route);
  }

  if (!descMatch) {
    console.error(`FAIL [${route}]: Missing meta description`);
    failures++;
  } else {
    const d = descMatch[1].trim();
    if (descriptions.has(d)) {
      console.error(`FAIL [${route}]: Duplicate meta description with ${descriptions.get(d)}`);
      failures++;
    }
    descriptions.set(d, route);
  }

  const expectedCanon = `https://pdfkarlo.pages.dev${route}`;
  if (!canonMatch || canonMatch[1] !== expectedCanon) {
    console.error(`FAIL [${route}]: Canonical mismatch (got ${canonMatch?.[1]}, expected ${expectedCanon})`);
    failures++;
  }

  if (!h1Match) {
    console.error(`FAIL [${route}]: Missing <h1>`);
    failures++;
  }

  if (noindex) {
    console.error(`FAIL [${route}]: Accidental noindex directive`);
    failures++;
  }

  // Validate all internal <a href="/..."> destinations exist in outDir
  const allInternalHrefs = [...html.matchAll(/<a[^>]*href="(\/[^"#?]*)"/g)].map((m) => m[1]);
  for (const href of allInternalHrefs) {
    if (/\.(png|jpg|jpeg|svg|ico|json|xml|txt|css|js|mjs)$/i.test(href)) continue;
    const targetRel = href === "/" ? "index.html" : `${href.replace(/^\/|\/$/g, "")}/index.html`;
    if (!fs.existsSync(path.join(outDir, targetRel))) {
      console.error(`FAIL [${route}]: Broken internal link to ${href}`);
      failures++;
    }
  }

  // Validate contextual workflow <a href="..."> elements
  if (expectedWorkflows[route]) {
    const nextStepsBlock = html.match(/Common Next Steps[\s\S]*?<\/ul>/);
    if (!nextStepsBlock) {
      console.error(`FAIL [${route}]: Missing Common Next Steps contextual block`);
      failures++;
    } else {
      const hrefs = [...nextStepsBlock[0].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
      if (hrefs.includes(route)) {
        console.error(`FAIL [${route}]: Self-referencing contextual link`);
        failures++;
      }
      if (new Set(hrefs).size !== hrefs.length) {
        console.error(`FAIL [${route}]: Duplicate contextual workflow links`);
        failures++;
      }
      for (const expectedDest of expectedWorkflows[route]) {
        if (!hrefs.includes(expectedDest)) {
          console.error(`FAIL [${route}]: Missing contextual link to ${expectedDest}`);
          failures++;
        }
      }
    }
  }

  // Validate JSON-LD blocks
  const jsonLdMatches = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  if (jsonLdMatches.length === 0) {
    console.error(`FAIL [${route}]: Missing JSON-LD block`);
    failures++;
  }
  for (const m of jsonLdMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      if (!parsed["@context"]) {
        console.error(`FAIL [${route}]: JSON-LD missing @context`);
        failures++;
      }
    } catch {
      console.error(`FAIL [${route}]: Invalid JSON-LD syntax`);
      failures++;
    }
  }
}

// Verify 2 distinct Google verification tags on homepage without printing tokens
const homeHtml = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
const gscTokens = [...homeHtml.matchAll(/<meta[^>]*name="google-site-verification"[^>]*content="([^"]+)"/g)].map((m) => m[1]);
if (new Set(gscTokens).size < 2) {
  console.error(`FAIL [/]: Expected at least 2 distinct google-site-verification tags, found ${new Set(gscTokens).size}`);
  failures++;
}

if (failures > 0) {
  console.error(`\nSEO REGRESSION CHECK FAILED (${failures} issue(s)).`);
  process.exit(1);
}

console.log(`PASS: All ${canonicalRoutes.length} canonical routes, 23 contextual links, JSON-LD blocks, sitemap inventory, and ${new Set(gscTokens).size} distinct verification tags verified.`);
