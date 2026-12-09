import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const distDir = path.join(root, "dist");
const ssrDir = path.join(root, "dist-ssr");

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );

function absoluteImage(image, canonical) {
  if (!image) return undefined;
  try {
    return new URL(image, canonical).href;
  } catch {
    return undefined;
  }
}

function buildHead(metadata) {
  const image = absoluteImage(metadata.image, metadata.canonical);
  const jsonLd = Array.isArray(metadata.jsonLd)
    ? metadata.jsonLd
    : [metadata.jsonLd];
  const tags = [
    `<title>${escapeHtml(metadata.title)}</title>`,
    `<meta name="title" content="${escapeHtml(metadata.title)}" />`,
    `<meta name="description" content="${escapeHtml(metadata.description)}" />`,
    `<meta name="keywords" content="${escapeHtml(metadata.keywords.join(", "))}" />`,
    `<meta name="author" content="Jonna Matthiesen" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `<link rel="canonical" href="${escapeHtml(metadata.canonical)}" />`,
    metadata.hasMarkdown &&
      `<link rel="alternate" type="text/markdown" href="${escapeHtml(`${metadata.canonical}index.md`)}" />`,
    `<meta property="og:type" content="${escapeHtml(metadata.type)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:site_name" content="Jonna Matthiesen" />`,
    `<meta property="og:title" content="${escapeHtml(metadata.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(metadata.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(metadata.canonical)}" />`,
    image && `<meta property="og:image" content="${escapeHtml(image)}" />`,
    image &&
      metadata.imageAlt &&
      `<meta property="og:image:alt" content="${escapeHtml(metadata.imageAlt)}" />`,
    `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}" />`,
    `<meta name="twitter:title" content="${escapeHtml(metadata.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(metadata.description)}" />`,
    image && `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    metadata.published &&
      `<meta property="article:published_time" content="${escapeHtml(metadata.published)}" />`,
    metadata.updated &&
      `<meta property="article:modified_time" content="${escapeHtml(metadata.updated)}" />`,
    ...jsonLd.map(
      (node) =>
        `<script type="application/ld+json">${JSON.stringify(node).replace(/</g, "\\u003c")}</script>`,
    ),
  ].filter(Boolean);

  return tags.join("\n        ");
}

function injectPage(template, appHtml, metadata) {
  let html = template;

  html = html
    .replace(/<title>[\s\S]*?<\/title>\s*/gi, "")
    .replace(
      /<meta\s+name="(?:title|description|keywords|author|robots)"[^>]*>\s*/gi,
      "",
    )
    .replace(/<meta\s+property="(?:og|article):[^"]*"[^>]*>\s*/gi, "")
    .replace(
      /<meta\s+(?:property|name)="twitter:[^"]*"[^>]*>\s*/gi,
      "",
    )
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, "")
    .replace(
      /<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/gi,
      "",
    );

  html = html.replace("</head>", `${buildHead(metadata)}\n    </head>`);
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${appHtml}</div>`,
  );

  return html;
}

async function findSsrEntry() {
  const entries = await readdir(ssrDir, { recursive: true });
  const match =
    entries.find((entry) => /(?:^|\/)entry-server\.js$/.test(entry)) ??
    entries.find((entry) => entry.endsWith(".js"));

  if (!match) throw new Error(`No SSR entry found in ${ssrDir}`);
  return path.join(ssrDir, match);
}

const ssrEntry = await findSsrEntry();
const {
  getRoutes,
  render,
  buildFeed,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildMarkdownFiles,
} = await import(pathToFileURL(ssrEntry).href);

const routes = getRoutes();
const template = await readFile(path.join(distDir, "index.html"), "utf8");

for (const route of routes) {
  const appHtml = render(route.path);
  const html = injectPage(template, appHtml, route.metadata);
  const outputPath =
    route.path === "/"
      ? path.join(distDir, "index.html")
      : path.join(distDir, route.path, "index.html");

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, html);
}

const homeMetadata = routes.find((route) => route.path === "/").metadata;
const notFoundMetadata = {
  ...homeMetadata,
  title: "Page not found | Jonna Matthiesen",
  description: "The requested page could not be found.",
};
const notFoundHtml = injectPage(template, render("/404"), notFoundMetadata)
  .replace(
    '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />',
    '<meta name="robots" content="noindex" />',
  );
await writeFile(path.join(distDir, "404.html"), notFoundHtml);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) =>
      `  <url><loc>${escapeHtml(route.metadata.canonical)}</loc>${
        route.metadata.updated || route.metadata.published
          ? `<lastmod>${escapeHtml(
              route.metadata.updated ?? route.metadata.published,
            )}</lastmod>`
          : ""
      }</url>`,
  )
  .join("\n")}
</urlset>
`;
await writeFile(path.join(distDir, "sitemap.xml"), sitemap);
await writeFile(path.join(distDir, "feed.xml"), buildFeed());
await writeFile(path.join(distDir, "llms.txt"), buildLlmsTxt());
await writeFile(path.join(distDir, "llms-full.txt"), buildLlmsFullTxt());

const markdownFiles = buildMarkdownFiles();
for (const file of markdownFiles) {
  const outputPath = path.join(distDir, file.path);
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, file.content);
}

console.log(
  `Prerendered ${routes.length} pages, ${markdownFiles.length} Markdown twins, 404.html, sitemap.xml, feed.xml, llms.txt, and llms-full.txt into dist/.`,
);
