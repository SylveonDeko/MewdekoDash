import { readdirSync, writeFileSync } from "fs";
import { resolve } from "path";

const baseUrl = "https://mewdeko.tech";

/**
 * Pages anyone can open without signing in. The dashboard, the owner pages and anything that needs
 * an ID in its address stay out, because a signed-out visitor sees the same shell on all of them.
 */
const publicPages = [
  "/",
  "/commands",
  "/wiki",
  "/placeholders",
  "/credguide",
  "/reviews",
  "/staff",
  "/updates",
  "/contacts",
  "/privacy",
  "/terms",
];

/** One address per wiki article, named after its English source file. */
function wikiPages() {
  return readdirSync(resolve("./src/lib/content/wiki/en-US"))
    .filter((file) => file.endsWith(".md"))
    .map((file) => `/wiki/${file.slice(0, -3)}`)
    .sort();
}

function generateSitemap() {
  const pages = [...publicPages, ...wikiPages()];
  const entries = pages.map((page) => `  <url><loc>${baseUrl}${page === "/" ? "/" : page}</loc></url>`);
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");

  writeFileSync(resolve("./static/sitemap.xml"), xml);
  console.log(`Sitemap generated with ${pages.length} pages.`);
}

generateSitemap();
