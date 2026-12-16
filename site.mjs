// The shared top menu and the brand, for docs.3adao.org (SPEC-UIUX-5 §2 and §10).
//
// The link list lives in ONE file, https://3adao.org/data/nav.json, shared by 3adao.org, swap.3adao.org
// and these docs. The build reads the live file; when it is not served (404, timeout, bad JSON), it uses
// the vendored copy in ./nav.json and says so. `npm test` fails when both exist and differ, and checks
// that the rendered menu carries exactly the labels and hrefs of the nav it was built from.
//
// No client-side JavaScript: the menus are <details> elements.

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";

const ROOT = dirname(new URL(import.meta.url).pathname);
export const NAV_URL = "https://3adao.org/data/nav.json";
export const NAV_VENDORED = join(ROOT, "nav.json");

// nav.json is written for 3adao.org, so its hrefs may be site-relative ("/read"). On docs.3adao.org a relative
// href would point at this site, so every href is resolved against 3adao.org before it is rendered.
export const NAV_BASE = "https://3adao.org/";
export const absHref = (href) => new URL(href, NAV_BASE).toString();

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The parts of nav.json the spec defines; anything else (a note, a version) is not compared or rendered. */
export function navCore(nav) {
  return {
    groups: nav.groups.map((g) => ({
      label: g.label,
      href: g.href,
      items: g.items.map((i) => ({ label: i.label, href: i.href, line: i.line })),
    })),
    cta: { label: nav.cta.label, href: nav.cta.href },
  };
}

export function validNav(nav) {
  return (
    nav && Array.isArray(nav.groups) && nav.groups.length > 0 &&
    nav.groups.every((g) => g.label && g.href && Array.isArray(g.items) && g.items.every((i) => i.label && i.href)) &&
    nav.cta && nav.cta.label && nav.cta.href
  );
}

export function readVendored() {
  return JSON.parse(readFileSync(NAV_VENDORED, "utf8"));
}

/** Fetch the live nav.json. Returns { nav, status } with nav null when it is not served or not valid. */
export async function fetchLive(timeoutMs = 8000) {
  try {
    const res = await fetch(NAV_URL, { signal: AbortSignal.timeout(timeoutMs), headers: { accept: "application/json" } });
    if (!res.ok) return { nav: null, status: `HTTP ${res.status}` };
    const nav = await res.json();
    if (!validNav(nav)) return { nav: null, status: "served, but not in the nav.json shape" };
    return { nav, status: "live" };
  } catch (e) {
    return { nav: null, status: `not reachable (${e.name})` };
  }
}

/** The nav the build uses: live when served, else the vendored copy. */
export async function loadNav() {
  const live = await fetchLive();
  if (live.nav) return { nav: live.nav, source: `live ${NAV_URL}` };
  const vendored = readVendored();
  if (!validNav(vendored)) throw new Error("nav.json (vendored) is not in the nav.json shape");
  return { nav: vendored, source: `vendored nav.json (live file: ${live.status})` };
}

const chevron = `<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 4l3 3 3-3" stroke="currentColor" fill="none" stroke-width="1.5"/></svg>`;

/** The top menu. Desktop: logo · one <details> panel per group · Docs · Swap ↗ · Connect your agent.
 *  Phone: logo · agent button · menu button opening one sheet with every group. The Docs link is the current area here. */
export function renderHeader(nav) {
  const n = navCore(nav);
  const item = (i) => `<a href="${esc(absHref(i.href))}"><b>${esc(i.label)}</b>${i.line ? `<span>${esc(i.line)}</span>` : ""}</a>`;
  n.cta.href = absHref(n.cta.href);
  const groups = n.groups
    .map((g) => `<details class="ng"><summary>${esc(g.label)}${chevron}</summary><div class="mega">${g.items.map(item).join("")}</div></details>`)
    .join("");
  const sheet = n.groups.map((g) => `<div class="sg"><p>${esc(g.label)}</p>${g.items.map(item).join("")}</div>`).join("");
  const cta = `<a class="cta" href="${esc(n.cta.href)}"><span class="pulse" aria-hidden="true"></span>${esc(n.cta.label)}</a>`;
  return `<header class="top">
<a class="logo" href="https://3adao.org/"><span class="mark" aria-hidden="true">3A</span><span>3A DAO</span></a>
<nav class="nd" aria-label="3A DAO">${groups}<a class="nl" href="/" aria-current="true">Docs</a></nav>
<div class="nr"><a class="ghost" href="https://swap.3adao.org">Swap ↗</a>${cta}</div>
<details class="mm"><summary aria-label="Menu"><span class="iconbtn">☰</span></summary><div class="sheet">${sheet}<div class="sg"><p>Docs</p><a href="/"><b>Docs</b><span>Methods, data files, MCP reference</span></a></div><a class="cta wide" href="${esc(n.cta.href)}"><span class="pulse" aria-hidden="true"></span>${esc(n.cta.label)}</a></div></details>
<a class="iconbtn agentbtn" href="${esc(n.cta.href)}" aria-label="${esc(n.cta.label)}">⌁</a>
</header>`;
}

/** Every (label, href) pair the desktop menu renders from the nav, in order: used by the test. */
export function menuPairs(html) {
  const nd = html.match(/<nav class="nd"[^>]*>([\s\S]*?)<\/nav>/);
  if (!nd) return [];
  return [...nd[1].matchAll(/<a href="([^"]+)"><b>([^<]+)<\/b>/g)].map((m) => [m[2], m[1]]);
}

// The brand: the swap's palette and fonts (3adao-landing lib/viz/tokens.ts and public/styles.css :root),
// self-hosted under /fonts. Colours only here.
export const CSS = `
:root{--ground:#0b0b0d;--surface:#141418;--s2:#1d1d23;--line:#2c2c34;--line2:#3a3a44;--text:#e8e8ea;--display-ink:#d4d5d8;--muted:#9a9aa4;--faint:#6b6b76;--cyan:#5bc8d6;--ok:#42be65;--warn:#f1c21b;--alarm:#fa4d56;--grad:linear-gradient(100deg,#e01010,#f05018,#f0a010);--r:14px;--r2:10px;--display:"Archivo",ui-sans-serif,system-ui,sans-serif;--body:"IBM Plex Sans",ui-sans-serif,system-ui,sans-serif;--mono:"IBM Plex Mono",ui-monospace,monospace;color-scheme:dark}
@font-face{font-family:"Archivo";src:url("/fonts/archivo-latin-500.woff2") format("woff2");font-weight:500;font-display:swap}
@font-face{font-family:"Archivo";src:url("/fonts/archivo-latin-600.woff2") format("woff2");font-weight:600;font-display:swap}
@font-face{font-family:"Archivo";src:url("/fonts/archivo-latin-700.woff2") format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"IBM Plex Sans";src:url("/fonts/ibm-plex-sans-latin-400.woff2") format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"IBM Plex Sans";src:url("/fonts/ibm-plex-sans-latin-500.woff2") format("woff2");font-weight:500;font-display:swap}
@font-face{font-family:"IBM Plex Sans";src:url("/fonts/ibm-plex-sans-latin-600.woff2") format("woff2");font-weight:600;font-display:swap}
@font-face{font-family:"IBM Plex Mono";src:url("/fonts/ibm-plex-mono-latin-400.woff2") format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"IBM Plex Mono";src:url("/fonts/ibm-plex-mono-latin-500.woff2") format("woff2");font-weight:500;font-display:swap}
@font-face{font-family:"IBM Plex Mono";src:url("/fonts/ibm-plex-mono-latin-600.woff2") format("woff2");font-weight:600;font-display:swap}
*{box-sizing:border-box}
html,body{margin:0;background:var(--ground);color:var(--text);font:16px/1.65 var(--body);-webkit-font-smoothing:antialiased}
a{color:var(--cyan);text-decoration:underline;text-underline-offset:.2em;text-decoration-color:color-mix(in srgb,var(--cyan) 45%,transparent)}
a:hover{text-decoration-color:var(--cyan)}
a:focus-visible,summary:focus-visible{outline:2px solid #f05018;outline-offset:2px;border-radius:6px}
.top{display:flex;align-items:center;gap:28px;height:68px;padding:0 40px;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--ground) 92%,transparent);backdrop-filter:blur(8px)}
.top::before{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:var(--grad)}
.top a{color:var(--text);text-decoration:none}
.logo{display:flex;align-items:center;gap:10px;font:700 18px var(--display);white-space:nowrap}
.mark{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;font:700 12px var(--display);background:radial-gradient(circle at 50% 50%,#1a1a1f 55%,transparent 56%),var(--grad)}
.nd{display:flex;align-items:center;gap:4px;flex:1}
.ng{position:relative}
.ng summary,.mm summary{list-style:none;cursor:pointer}
.ng summary::-webkit-details-marker,.mm summary::-webkit-details-marker{display:none}
.ng summary{display:flex;align-items:center;gap:6px;font:500 15px var(--body);padding:8px 12px;border-radius:8px;color:#d7d7dc}
.ng[open] summary{background:var(--s2)}
.nl{font:500 15px var(--body);padding:8px 12px;border-radius:8px;color:#d7d7dc}
.nl[aria-current]{color:var(--text);background:var(--s2)}
.mega{position:absolute;top:46px;left:0;z-index:30;width:400px;background:var(--surface);border:1px solid var(--line2);border-radius:var(--r);padding:8px;box-shadow:0 24px 50px #000a}
.mega a,.sheet a{display:block;padding:10px 12px;border-radius:9px}
.mega a:hover,.sheet a:hover{background:var(--s2)}
.mega b,.sheet b{display:block;font:600 15px var(--body)}
.mega span,.sheet span{display:block;font-size:13px;color:var(--muted)}
.nr{display:flex;gap:10px;align-items:center;margin-left:auto}
.cta{display:inline-flex;align-items:center;gap:8px;background:var(--text);color:var(--ground)!important;font:600 14px var(--body);padding:10px 16px;border-radius:999px;white-space:nowrap}
.cta.wide{display:flex;justify-content:center;margin:16px 8px 8px}
.ghost{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line2);font:500 14px var(--body);padding:9px 15px;border-radius:999px;white-space:nowrap}
.pulse{width:8px;height:8px;border-radius:50%;background:#f05018;box-shadow:0 0 0 0 #f0501888;animation:p 2.4s infinite}
@keyframes p{70%{box-shadow:0 0 0 8px #f0501800}100%{box-shadow:0 0 0 0 #f0501800}}
@media(prefers-reduced-motion:reduce){.pulse{animation:none}}
.iconbtn{display:grid;place-items:center;width:38px;height:38px;border:1px solid var(--line2);border-radius:10px;font-size:18px;color:var(--text)}
.mm,.agentbtn{display:none}
.sheet{position:absolute;left:0;right:0;top:60px;background:var(--surface);border-bottom:1px solid var(--line);padding:8px 8px 4px;max-height:calc(100vh - 60px);overflow-y:auto}
.sg p{font:600 12px var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:14px 12px 4px}
.wrap{max-width:1280px;margin:0 auto;padding:0 40px;display:grid;grid-template-columns:248px minmax(0,1fr);gap:56px}
nav.side{padding:36px 0 48px;font-size:14px;position:sticky;top:68px;align-self:start;max-height:calc(100vh - 68px);overflow-y:auto}
nav.side ul{list-style:none;margin:0 0 22px;padding:0}
nav.side li{margin:.3em 0}
nav.side a{text-decoration:none;color:var(--muted)}
nav.side a:hover{color:var(--text)}
nav.side a[aria-current=page]{color:var(--text);font-weight:600}
.nav-section{font:600 12px var(--body);text-transform:uppercase;letter-spacing:.08em;color:var(--text);margin:0 0 .5em}
.nav-sub{font-size:12px;color:var(--faint);margin:.8em 0 .3em}
nav.side details{border-top:1px solid var(--line);padding-top:14px}
nav.side summary{cursor:pointer;font:600 12px var(--body);text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}
nav.side summary span{text-transform:none;letter-spacing:0;font-weight:400;color:var(--faint)}
main{padding:36px 0 96px;min-width:0;max-width:820px}
.crumb{font-size:13px;color:var(--muted);margin:0 0 10px}
main h1{font:700 44px/1.08 var(--display);letter-spacing:-.02em;margin:0 0 14px}
main h2{font:600 24px/1.25 var(--display);margin:2em 0 .5em}
main h3{font:600 18px/1.3 var(--display);margin:1.8em 0 .4em}
main .lede{color:#cfcfd4;font-size:18px;margin:0 0 2em}
main p,main li{color:var(--text)}
code{background:var(--s2);padding:.12em .4em;border-radius:5px;font:max(12px,.88em) var(--mono)}
main p,main li,main h2,main h3,main blockquote{overflow-wrap:anywhere}
td{overflow-wrap:break-word}
td code{white-space:nowrap}
pre{background:var(--surface);padding:16px 18px;border-radius:var(--r2);overflow-x:auto;border:1px solid var(--line)}
pre code{background:none;padding:0;font-size:13.5px;line-height:1.6}
blockquote{margin:1.5em 0;padding:12px 18px;background:var(--surface);border:1px solid var(--line);border-left:3px solid #f05018;border-radius:var(--r2);color:#cfcfd4}
blockquote p{margin:.3em 0}
.tbl{overflow-x:auto;margin:1.5em 0;border:1px solid var(--line);border-radius:var(--r2)}
table{border-collapse:collapse;width:100%;font-size:14.5px}
th,td{border-bottom:1px solid var(--line);padding:9px 12px;text-align:left;vertical-align:top}
tr:last-child td{border-bottom:0}
th{color:var(--muted);font-weight:500;background:var(--surface)}
hr{border:0;border-top:1px solid var(--line);margin:2.5em 0}
main img{display:block;max-width:100%;height:auto;margin:1.5em 0;border:1px solid var(--line);border-radius:var(--r2)}
.src{margin-top:3em;padding-top:1.2em;border-top:1px solid var(--line);font-size:13.5px;color:var(--muted)}
.src a{color:var(--muted)}
footer{border-top:1px solid var(--line);color:var(--muted);font-size:14px}
footer .in{max-width:1280px;margin:0 auto;padding:24px 40px 48px}
footer p{margin:0 0 .7em;max-width:76ch}
footer a{color:var(--muted)}
@media(max-width:1023px){.nd,.nr{display:none}.mm,.agentbtn{display:grid}.agentbtn{margin-left:auto;order:2}.mm{order:3}.top{height:60px;padding:0 16px;gap:10px}nav.side{top:60px}}
@media(max-width:820px){.wrap{grid-template-columns:1fr;gap:0;padding:0 16px}main{order:1;padding-top:24px}nav.side{order:2;position:static;max-height:none;padding:24px 0;border-top:1px solid var(--line)}main h1{font-size:32px}footer .in{padding:24px 16px 40px}}
`.trim();
