// Build docs.3adao.org from the markdown in content/.
//
// The repo is the source of truth and the site is a build artefact. Push markdown, Vercel
// runs this, the site updates. There is exactly one copy of every sentence.
//
// Design constraints, in order:
//   1. Markdown source is served as-is at <page>.md, and to AI-agent user-agents at the
//      canonical URL. An agent reading these docs gets the original, not a reconstruction.
//   2. One dependency (marked). Every package here is a thing somebody has to patch.
//   3. No client-side JavaScript. Docs that need JS to render are docs an agent cannot read.
//   4. Screenshots live in content/img/<page>/ and are copied byte for byte. PNG only, and
//      every image reference must resolve and carry alt text — or the build fails.
//
// Usage: node build.mjs          build into dist/
//        node build.mjs --check  exit 1 if the build output would differ (CI gate)

import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, existsSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { marked } from "marked";
import { loadNav, renderHeader, CSS, MENU_JS } from "./site.mjs";

const ROOT = dirname(new URL(import.meta.url).pathname);
const CONTENT = join(ROOT, "content");
// Self-hosted fonts (OFL, licences beside them), copied byte for byte to /fonts. woff2 and the licence
// texts only: the same one-type rule as images and PDFs.
const FONTS = join(ROOT, "assets", "fonts");
const DIST = join(ROOT, "dist");
const SITE = "https://docs.3adao.org";
const REPO = "https://github.com/3A-DAO/3adao-docs";
// Public since 2026-10-29. Set to false if the repo ever goes private again: the
// "source / edit / report" links would 404 for every reader.
const REPO_PUBLIC = true;
const CHECK = process.argv.includes("--check");

// The shared top menu (SPEC-UIUX-5 §2): the live https://3adao.org/data/nav.json when served, else ./nav.json.
const { nav: NAV, source: NAV_SOURCE } = await loadNav();
const HEADER = renderHeader(NAV);

// Sidebar sections, in this order. Every page under content/3a-protocol/ goes into Archive, which is a
// closed <details> under the main sections (open only on an archive page), keeping its sub-sections.
const SECTION_ORDER = ["Start here", "Reading the data", "For agents", "Swap"];
const isArchive = (p) => p.slug.startsWith("3a-protocol/") || p.section === "Archive";

// ---------------------------------------------------------------- frontmatter

/** Parse the `---` block. Deliberately not a YAML parser: keys are flat strings here,
 *  and pulling in js-yaml to read four fields is how a build turns into a dependency tree. */
function parse(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, "");
  }
  return { meta, body: raw.slice(m[0].length) };
}

// ---------------------------------------------------------------- discovery

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (entry.endsWith(".md")) out.push(full);
  }
  return out;
}

const pages = walk(CONTENT)
  .map((file) => {
    const raw = readFileSync(file, "utf8");
    const { meta, body } = parse(raw);
    const rel = relative(CONTENT, file).replace(/\\/g, "/");
    const slug = rel.replace(/\.md$/, "").replace(/(^|\/)index$/, "");
    if (!meta.title) throw new Error(`${rel}: frontmatter needs a title`);
    if (!meta.description) throw new Error(`${rel}: frontmatter needs a description`);
    return {
      rel,
      slug,
      url: slug ? `/${slug}` : "/",
      meta,
      body,
      raw,
      order: Number(meta.order ?? 999),
      section: meta.section ?? "",
    };
  })
  .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

// ---------------------------------------------------------------- images

// PNG only. A docs repo that will serve any file type dropped into content/ is one careless
// upload away from publishing something it should not, and this repo is public.
const IMG_DIR = join(CONTENT, "img");

function walkImages(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walkImages(full));
    else if (entry.endsWith(".png")) out.push(full);
    else throw new Error(`${relative(CONTENT, full)}: only .png files belong under content/img/`);
  }
  return out;
}

const images = existsSync(IMG_DIR) ? walkImages(IMG_DIR) : [];
const imagePaths = new Set(images.map((f) => "/" + relative(CONTENT, f).replace(/\\/g, "/")));

// Every image reference must resolve, and must say what it shows. A broken image is the
// same silent failure as a dead anchor — the build succeeds and the reader gets nothing —
// and alt text is the only part of a screenshot an agent or a screen reader can read.
for (const p of pages) {
  for (const m of p.body.matchAll(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g)) {
    const [, alt, src] = m;
    if (!src.startsWith("/img/")) throw new Error(`${p.rel}: image ${src} must live under /img/`);
    if (!imagePaths.has(src)) throw new Error(`${p.rel}: image ${src} does not exist under content/`);
    if (!alt.trim()) throw new Error(`${p.rel}: image ${src} needs alt text`);
  }
}

// ---------------------------------------------------------------- files

// PDFs only (audit reports, brand sheets), under content/files/<page>/, copied byte for byte.
// Same reasoning as the PNG rule: one allowed type, so nothing else can be published by accident.
const FILES_DIR = join(CONTENT, "files");

function walkFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walkFiles(full));
    else if (entry.endsWith(".pdf")) out.push(full);
    else throw new Error(`${relative(CONTENT, full)}: only .pdf files belong under content/files/`);
  }
  return out;
}

const downloads = existsSync(FILES_DIR) ? walkFiles(FILES_DIR) : [];
const downloadPaths = new Set(downloads.map((f) => "/" + relative(CONTENT, f).replace(/\\/g, "/")));

for (const p of pages) {
  for (const m of p.body.matchAll(/\]\((\/files\/[^)\s]+)\)/g)) {
    if (!downloadPaths.has(m[1])) throw new Error(`${p.rel}: file ${m[1]} does not exist under content/`);
  }
}

// ---------------------------------------------------------------- rendering

marked.setOptions({ gfm: true });

// Heading anchors, by hand. `headerIds` was a marked option until v13 removed it; the call
// kept accepting it silently, so every `#anchor` link on the site pointed at nothing while
// the build reported success. Deep links are how Troubleshooting sends you to the one curl
// probe that matters, so this is load-bearing, not decoration.
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/<[^>]*>/g, "")     // strip inline markup (code spans, emphasis)
    .replace(/&[a-z]+;/g, "")    // strip entities the renderer already emitted
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

marked.use({
  renderer: {
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      return `<h${depth} id="${slug(text)}">${text}</h${depth}>\n`;
    },
  },
});

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function navList(items, current) {
  let out = "<ul>";
  for (const p of items) {
    const here = p.url === current ? ' aria-current="page"' : "";
    out += `<li><a href="${p.url}"${here}>${esc(p.meta.nav || p.meta.title)}</a></li>`;
  }
  return out + "</ul>";
}

function nav(current) {
  const main = new Map(SECTION_ORDER.map((s) => [s, []]));
  const archive = new Map();
  for (const p of pages) {
    if (isArchive(p)) {
      const sub = p.section && p.section !== "Archive" ? p.section : "Overview";
      if (!archive.has(sub)) archive.set(sub, []);
      archive.get(sub).push(p);
      continue;
    }
    const key = p.section || "Start here";
    if (!main.has(key)) throw new Error(`${p.rel}: section "${key}" is not one of ${SECTION_ORDER.join(", ")}, Archive`);
    main.get(key).push(p);
  }
  let out = "";
  for (const [section, items] of main) {
    if (!items.length) continue;
    out += `<p class="nav-section">${esc(section)}</p>${navList(items, current)}`;
  }
  const count = [...archive.values()].reduce((n, a) => n + a.length, 0);
  const open = [...archive.values()].some((a) => a.some((p) => p.url === current)) ? " open" : "";
  out += `<details${open}><summary>Archive <span>· the 3A protocol, ${count} pages</span></summary>`;
  for (const [sub, items] of archive) out += `<p class="nav-sub">${esc(sub.replace(/^Protocol: /, ""))}</p>${navList(items, current)}`;
  return out + "</details>";
}

// Wide tables scroll inside their own box, never the page (no horizontal scroll at 390 px).
const wrapTables = (html) => html.replace(/<table>/g, '<div class="tbl"><table>').replace(/<\/table>/g, "</table></div>");

function crumb(p) {
  if (!p.slug) return "";
  return `<p class="crumb">Docs › ${esc(isArchive(p) ? "Archive" : p.section || "Start here")}</p>`;
}

function page(p) {
  const canonical = `${SITE}${p.url}`;
  const html = wrapTables(marked.parse(p.body));
  const mdHref = (p.slug ? `/${p.slug}` : "/index") + ".md";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.meta.title)} — 3A DAO Docs</title>
<meta name="description" content="${esc(p.meta.description)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" type="text/markdown" href="${mdHref}">
<meta property="og:title" content="${esc(p.meta.title)} — 3A DAO Docs">
<meta property="og:description" content="${esc(p.meta.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="article">
<style>${CSS}</style>
</head>
<body>
${HEADER}
<div class="wrap">
<nav class="side" aria-label="Docs">${nav(p.url)}</nav>
<main>
${crumb(p)}<h1>${esc(p.meta.title)}</h1>
<p class="lede">${esc(p.meta.description)}</p>
${html}
${REPO_PUBLIC
  ? `<p class="src"><strong>Source of truth:</strong> this page is generated from <a href="${REPO}/blob/main/content/${p.rel}"><code>content/${p.rel}</code></a> in a public repo. The repo is authoritative — if this page and the markdown disagree, the markdown is right and the site is stale. <a href="${REPO}/edit/main/content/${p.rel}">Edit this page</a> · <a href="${mdHref}">read it as markdown</a> · <a href="${REPO}/issues">report a problem</a>.</p>`
  : `<p class="src">This page is also available <a href="${mdHref}">as markdown</a>.</p>`}
</main>
</div>
<footer><div class="in"><p>Every page here is markdown in one repository and this site is built from it: one copy of every sentence, readable by people and by agents (<a href="/llms.txt">llms.txt</a>${REPO_PUBLIC ? `, <a href="${REPO}">source on GitHub</a>` : ""}).</p><p>Data and historical rules only. Not financial advice. Past signals do not predict future results. Tokens can lose value, and on-chain transactions cannot be reversed. <a href="https://3adao.org/">3adao.org</a> · <a href="https://swap.3adao.org">swap.3adao.org</a> · <a href="https://3adao.org/blog">Blog</a></p></div></footer>
<script src="/menu.js" defer></script>
</body>
</html>
`;
}

// ---------------------------------------------------------------- emit

const files = new Map();

for (const p of pages) {
  files.set(p.slug ? `${p.slug}/index.html` : "index.html", page(p));
  // The markdown twin is the SOURCE, byte for byte — not a re-render of a render.
  files.set(p.slug ? `${p.slug}.md` : "index.md", p.raw);
}

for (const f of images) files.set(relative(CONTENT, f).replace(/\\/g, "/"), readFileSync(f));
for (const f of downloads) files.set(relative(CONTENT, f).replace(/\\/g, "/"), readFileSync(f));

for (const entry of existsSync(FONTS) ? readdirSync(FONTS) : []) {
  if (!/\.woff2$|^LICENSE-[a-z0-9-]+\.txt$/.test(entry)) throw new Error(`assets/fonts/${entry}: only .woff2 files and their LICENSE-*.txt belong there`);
  files.set(`fonts/${entry}`, readFileSync(join(FONTS, entry)));
}

// The shared menu (R4): the 3A mark 3adao.org and swap.3adao.org draw at the same place (the same 64 px PNG), and
// /menu.js, which adds Esc and outside-click closing. The menu works without it.
files.set("logo-mark-64.png", readFileSync(join(ROOT, "assets", "logo-mark-64.png")));
files.set("menu.js", MENU_JS);

// llms.txt lists the pages by sidebar section, in sidebar order, the Archive last.
const llmsSections = [...SECTION_ORDER, "Archive"].map((s) => [
  s,
  pages.filter((p) => (s === "Archive" ? isArchive(p) : !isArchive(p) && (p.section || "Start here") === s)),
]);
files.set(
  "llms.txt",
  `# 3A DAO Docs\n\n` +
    `> Documentation for 3A DAO: how to read the data on 3adao.org (market indicators, macro, on-chain\n` +
    `> and attention data, token, yield, real-world-asset and strategy lists, agent tools), how to\n` +
    `> connect an AI agent to the read-only MCP server at https://3adao.org/mcp, the OPS swap at\n` +
    `> swap.3adao.org, and the archived docs of the 3A borrowing protocol. Data and historical\n` +
    `> rules only. Not financial advice.\n\n` +
    `Every page below is also available as markdown by appending .md to its path, and is\n` +
    `served as markdown at the canonical URL to AI-agent user-agents and to requests that send\n` +
    `Accept: text/markdown.\n\n` +
    llmsSections
      .filter(([, list]) => list.length)
      .map(([s, list]) => `## ${s}\n\n` + list.map((p) => `- [${p.meta.title}](${SITE}${p.url}): ${p.meta.description}`).join("\n"))
      .join("\n\n") +
    `\n`
);

files.set(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    pages.map((p) => `  <url><loc>${SITE}${p.url}</loc></url>`).join("\n") +
    `\n</urlset>\n`
);

files.set(
  "robots.txt",
  [
    "User-agent: *",
    "Allow: /",
    "",
    "# Explicitly welcome the agent crawlers. These docs exist to be read by machines.",
    ...["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "PerplexityBot", "Google-Extended", "CCBot"].flatMap(
      (ua) => [`User-agent: ${ua}`, "Allow: /", ""]
    ),
    `Sitemap: ${SITE}/sitemap.xml`,
    "",
  ].join("\n")
);

if (CHECK) {
  let stale = [];
  for (const [rel, body] of files) {
    const path = join(DIST, rel);
    const same = existsSync(path) &&
      (Buffer.isBuffer(body) ? readFileSync(path).equals(body) : readFileSync(path, "utf8") === body);
    if (!same) stale.push(rel);
  }
  if (stale.length) {
    console.error(`STALE (${stale.length}): ${stale.slice(0, 8).join(", ")}`);
    process.exit(1);
  }
  console.log(`OK: dist matches content (${pages.length} pages). Top menu from: ${NAV_SOURCE}`);
  process.exit(0);
}

rmSync(DIST, { recursive: true, force: true });
for (const [rel, body] of files) {
  const path = join(DIST, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
}
console.log(`Built ${pages.length} pages, ${files.size} files -> dist/`);
console.log(`Top menu from: ${NAV_SOURCE}`);
