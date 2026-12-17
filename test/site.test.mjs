// Tests for docs.3adao.org (SPEC-UIUX-5 §10, §11 A6, A7). Run after a build: `npm run build && npm test`.
// No dependency: node:test only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fetchLive, readVendored, navCore, validNav, loadNav, menuPairs, absHref, anchorsIn } from "../site.mjs";

const ROOT = join(dirname(new URL(import.meta.url).pathname), "..");
const CONTENT = join(ROOT, "content");
const DIST = join(ROOT, "dist");

function walk(dir, ext) {
  const out = [];
  for (const e of readdirSync(dir)) {
    const f = join(dir, e);
    if (statSync(f).isDirectory()) out.push(...walk(f, ext));
    else if (f.endsWith(ext)) out.push(f);
  }
  return out;
}

function frontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const meta = {};
  for (const line of (m ? m[1] : "").split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, "");
  }
  return meta;
}

const pages = walk(CONTENT, ".md").map((f) => {
  const raw = readFileSync(f, "utf8");
  const rel = relative(CONTENT, f);
  return { rel, raw, meta: frontmatter(raw), archive: rel.startsWith("3a-protocol/") };
});

// Our own text: frontmatter and markdown, without fenced code (commands, JSON) and without inline code.
const ownText = (raw) => raw.replace(/```[\s\S]*?```/g, " ").replace(/`[^`]*`/g, " ");

function wordHits(text, words) {
  const hits = [];
  for (const w of words) {
    const re = new RegExp(`(^|[^A-Za-z])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^A-Za-z])`, "i");
    if (re.test(text)) hits.push(w);
  }
  return hits;
}

// The site's lists (3adao-landing tests/advice-words.txt and tests/banned-words.txt, copied 2026-12-16).
const ADVICE = ["sell", "selling", "buy", "buying", "exit now", "you should", "price target", "price targets", "guaranteed return", "guaranteed returns", "earn", "earns", "earned", "earning"];
const BANNED = ["MMT", "Modern Monetary", "Modern Money Theory", "chartalism", "chartalist", "neo-chartalism", "functional finance", "post-Keynesian", "post Keynesian", "Soft Currency Economics", "The Deficit Myth", "Mosler", "Kelton", "Wray", "Galbraith", "Tcherneva", "Tymoigne", "Bill Mitchell", "Godley", "Padgett", "AppliedMMT", "Applied MMT", "MMTMacroTrader", "Kizemchuk", "BenKizemchuk", "Deep MMT", "DeepMMT", "Longbon", "Ehnts"];
// The 3A borrowing protocol's own terms: they belong in the Archive only.
const PROTOCOL = ["EURO3", "A3A", "Stability Pool", "borrowing protocol", "lending protocol"];

const NEW_SECTIONS = new Set(["Reading the data", "For agents"]);

test("vendored nav.json has the nav.json shape", () => {
  assert.ok(validNav(readVendored()));
});

test("vendored nav.json equals the live https://3adao.org/data/nav.json (skipped while it is not served)", async (t) => {
  const live = await fetchLive();
  if (!live.nav) return t.skip(`live nav.json ${live.status}: the build uses the vendored copy`);
  assert.deepEqual(navCore(readVendored()), navCore(live.nav), "update nav.json from the live file");
});

test("the rendered top menu carries exactly the nav's labels and hrefs, on every page", async () => {
  assert.ok(existsSync(DIST), "run npm run build first");
  const { nav } = await loadNav();
  // Hrefs are resolved against 3adao.org: a relative "/read" in nav.json must never render as a docs.3adao.org link.
  const expected = navCore(nav).groups.flatMap((g) => g.items.map((i) => [i.label, absHref(i.href)]));
  for (const [, href] of expected) assert.ok(/^https:\/\//.test(href), `absolute href: ${href}`);
  for (const f of walk(DIST, ".html")) {
    const html = readFileSync(f, "utf8");
    assert.deepEqual(menuPairs(html), expected, relative(DIST, f));
    assert.ok(html.includes(`href="${absHref(navCore(nav).cta.href)}"`), `${relative(DIST, f)}: the Connect your agent button`);
  }
});

// R4 (A7 "nav.json equals the rendered menu on all three sites"): every part of the header, in order, on every page.
test("R4: the header equals nav.json: panels and links, the right side, the phone sheet", async () => {
  const { nav } = await loadNav();
  const n = navCore(nav);
  const items = n.groups.flatMap((g) => g.items.map((i) => [i.label + (i.line || ""), absHref(i.href)]));
  const plain = n.links.filter((l) => !/swap/i.test(l.label)).map((l) => [l.label, absHref(l.href)]);
  const swap = n.links.find((l) => /swap/i.test(l.label));
  const cta = [n.cta.label, absHref(n.cta.href)];
  for (const f of walk(DIST, ".html")) {
    const html = readFileSync(f, "utf8");
    const at = relative(DIST, f);
    assert.deepEqual(anchorsIn(html, '<nav aria-label="Site" class="nd">', "</nav>"), [...items, ...plain], `${at}: desktop`);
    assert.deepEqual(anchorsIn(html, '<div class="nr">', '<details class="nav-menu">'), [[swap.label, absHref(swap.href)], cta, ["", cta[1]]], `${at}: right side`);
    assert.deepEqual(anchorsIn(html, '<nav aria-label="Site menu" class="sheet">', "</nav>"), [...items, ...plain, cta], `${at}: phone sheet`);
    const summaries = [...html.matchAll(/<details class="ng[^"]*"><summary>([^<]*)/g)].map((m) => m[1]);
    assert.deepEqual(summaries, n.groups.map((g) => g.label), `${at}: panel titles`);
    const heads = [...html.matchAll(/<div class="sg"><p>([^<]*)<\/p>/g)].map((m) => m[1]);
    assert.deepEqual(heads, n.groups.map((g) => g.label), `${at}: sheet groups`);
    for (const [, href] of [...items, ...plain, cta]) assert.ok(/^https:\/\//.test(href), `${at}: absolute ${href}`);
  }
});

test("R4: this site is marked: Tools is the current group, every link to docs.3adao.org is the current page", () => {
  const page = readFileSync(join(DIST, "index.html"), "utf8");
  const html = page.slice(page.indexOf('<header class="site-top">'), page.indexOf("</header>"));
  assert.deepEqual([...html.matchAll(/<details class="ng cur"><summary>([^<]*)/g)].map((m) => m[1]), ["Tools"]);
  const docsLinks = [...html.matchAll(/<a\b[^>]*href="https:\/\/docs\.3adao\.org\/?"[^>]*>/g)].map((m) => m[0]);
  assert.equal(docsLinks.length, 4, "Tools item and Docs link, on desktop and in the sheet");
  for (const a of docsLinks) assert.ok(a.includes('aria-current="page"'), a);
  assert.equal((html.match(/aria-current="page"/g) || []).length, 4, "nothing else in the header is current");
});

test("the new sections carry no advice word in our own text", () => {
  for (const p of pages.filter((p) => NEW_SECTIONS.has(p.meta.section))) {
    assert.deepEqual(wordHits(ownText(p.raw), ADVICE), [], p.rel);
  }
});

test("no banned name on any page outside the Archive", () => {
  for (const p of pages.filter((p) => !p.archive)) assert.deepEqual(wordHits(p.raw, BANNED), [], p.rel);
});

test("no DefiLlama data and no borrowing-protocol content outside the Archive", () => {
  for (const p of pages.filter((p) => !p.archive)) {
    assert.ok(!/defillama|llama\.fi/i.test(p.raw), `${p.rel}: DefiLlama`);
    assert.deepEqual(wordHits(p.raw, PROTOCOL), [], p.rel);
  }
});

test("sidebar sections are the five, in order, and every protocol page is in the Archive", () => {
  const html = readFileSync(join(DIST, "index.html"), "utf8");
  const side = html.match(/<nav class="side"[^>]*>([\s\S]*?)<\/nav>/)[1];
  const heads = [...side.matchAll(/<p class="nav-section">([^<]+)<\/p>/g)].map((m) => m[1]);
  assert.deepEqual(heads, ["Start here", "Reading the data", "For agents", "Swap"]);
  const archive = side.match(/<details[^>]*><summary>Archive[\s\S]*<\/details>/);
  assert.ok(archive, "Archive group");
  for (const p of pages.filter((p) => p.archive)) {
    const url = "/" + p.rel.replace(/\.md$/, "");
    assert.ok(archive[0].includes(`href="${url}"`), `${url} in the Archive`);
  }
});

test("pages are complete without JavaScript and load nothing from another origin", () => {
  // One script only, same-origin and deferred: /menu.js adds Esc and outside-click closing to the menu (R4). The
  // menu and every page work without it (<details>). Nothing inline.
  const ONLY = '<script src="/menu.js" defer></script>';
  assert.ok(existsSync(join(DIST, "menu.js")), "dist/menu.js");
  for (const f of walk(DIST, ".html")) {
    const html = readFileSync(f, "utf8");
    const at = relative(DIST, f);
    assert.equal(html.split(ONLY).length - 1, 1, `${at}: exactly one ${ONLY}`);
    assert.ok(!/<script/i.test(html.replace(ONLY, "")), `${at}: another script`);
    assert.ok(!/\son[a-z]+=/i.test(html), `${at}: inline handler`);
    assert.ok(!/<link[^>]+rel="stylesheet"/i.test(html), `${at}: external stylesheet`);
    assert.ok(!/url\(["']?https?:/i.test(html), `${at}: remote url() in CSS`);
    assert.ok(!/<img[^>]+src="https?:/i.test(html), `${at}: remote image`);
  }
});

test("the self-hosted fonts are served with their licences", () => {
  const fonts = readdirSync(join(DIST, "fonts"));
  for (const f of ["archivo-latin-700.woff2", "ibm-plex-sans-latin-400.woff2", "ibm-plex-mono-latin-400.woff2", "LICENSE-archivo.txt", "LICENSE-ibm-plex-sans.txt", "LICENSE-ibm-plex-mono.txt"]) {
    assert.ok(fonts.includes(f), f);
  }
});

test("every page keeps its markdown twin, byte for byte, and llms.txt lists it", () => {
  const llms = readFileSync(join(DIST, "llms.txt"), "utf8");
  for (const p of pages) {
    const slug = p.rel.replace(/\.md$/, "").replace(/(^|\/)index$/, "");
    const twin = join(DIST, slug ? `${slug}.md` : "index.md");
    assert.equal(readFileSync(twin, "utf8"), p.raw, twin);
    assert.ok(llms.includes(`https://docs.3adao.org${slug ? "/" + slug : "/"})`), `llms.txt: ${slug || "/"}`);
  }
});
