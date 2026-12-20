import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(process.cwd(), "out");
if (!fs.existsSync(outDir)) {
  console.error("ERROR: apps/web/out does not exist. Run `npm --prefix apps/web run build` first.");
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

const toolRoutes = new Set([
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
]);

const titles = new Map();
let failures = 0;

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

  if (toolRoutes.has(route) && !html.includes("Common Next Steps")) {
    console.error(`FAIL [${route}]: Missing contextual workflow links ("Common Next Steps")`);
    failures++;
  }

  // Validate JSON-LD blocks
  const jsonLdMatches = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  for (const m of jsonLdMatches) {
    try {
      JSON.parse(m[1]);
    } catch {
      console.error(`FAIL [${route}]: Invalid JSON-LD block`);
      failures++;
    }
  }
}

// Verify both Google verification tags on homepage without printing full tokens
const homeHtml = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
const gscTags = [...homeHtml.matchAll(/<meta[^>]*name="google-site-verification"[^>]*content="([^"]+)"/g)];
if (gscTags.length < 2) {
  console.error(`FAIL [/]: Expected at least 2 google-site-verification tags, found ${gscTags.length}`);
  failures++;
}

if (failures > 0) {
  console.error(`\nSEO REGRESSION CHECK FAILED (${failures} issue(s)).`);
  process.exit(1);
}

console.log(`PASS: All ${canonicalRoutes.length} canonical routes, JSON-LD blocks, contextual links, and ${gscTags.length} verification tags verified.`);
