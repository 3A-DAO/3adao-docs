// The shared top menu and the brand, for docs.3adao.org (SPEC-UIUX-5 §2 and §10).
//
// The link list lives in ONE file, https://3adao.org/data/nav.json, shared by 3adao.org, swap.3adao.org
// and these docs. The build reads the live file; when it is not served (404, timeout, bad JSON), it uses
// the vendored copy in ./nav.json and says so. `npm test` fails when both exist and differ, and checks
// that the rendered menu carries exactly the labels and hrefs of the nav it was built from.
//
// The menu works without JavaScript: the panels and the phone sheet are <details> elements, so Enter and Space open
// and close them by themselves. One same-origin file, /menu.js (MENU_JS below), adds what 3adao.org's script adds:
// Esc closes an open panel and returns focus to its summary, a click outside closes it, and opening one panel closes
// the others (R4, SPEC-UIUX-5 §2). No inline script, no handler attribute, nothing from another origin.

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

/** The parts of nav.json the contract defines (version 1, 3adao-landing PR #85): groups with their items, the
 *  plain links (Docs, Swap ↗) and the call to action. Anything else is not compared or rendered. */
export function navCore(nav) {
  return {
    groups: nav.groups.map((g) => ({
      label: g.label,
      href: g.href,
      items: g.items.map((i) => ({ label: i.label, href: i.href, line: i.line })),
    })),
    links: (nav.links || []).map((l) => ({ label: l.label, href: l.href })),
    cta: { label: nav.cta.label, href: nav.cta.href },
  };
}

export function validNav(nav) {
  return (
    nav && Array.isArray(nav.groups) && nav.groups.length > 0 &&
    nav.groups.every((g) => g.label && g.href && Array.isArray(g.items) && g.items.every((i) => i.label && i.href)) &&
    Array.isArray(nav.links) && nav.links.every((l) => l.label && l.href) &&
    nav.cta && nav.cta.label && nav.cta.href
  );
}

/** This site. In nav.json Docs is an item of Tools and a plain link: Tools is the current group here, and every link
 *  to docs.3adao.org is the current page (the rule the swap follows for Swap inside Assets, design §8). */
export const DOCS_HREF = "https://docs.3adao.org/";
const isDocs = (href) => absHref(href).replace(/\/+$/, "") === DOCS_HREF.replace(/\/+$/, "");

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

/** The shared top menu, with 3adao.org's markup and class names (3adao-landing lib/layout.ts `navHtml`).
 *  Desktop: logo · one <details> panel per group · the plain links (Docs) · the Swap ghost button · Connect your agent.
 *  Under 1024 px: logo · the agent icon · one <details> sheet with every group, the plain links and the call to action. */
export function renderHeader(nav) {
  const n = navCore(nav);
  const cur = (href) => (isDocs(href) ? ' aria-current="page"' : "");
  const item = (i) => `<a href="${esc(absHref(i.href))}"${cur(i.href)}><b>${esc(i.label)}</b><span>${esc(i.line || "")}</span></a>`;
  const area = n.groups.find((g) => g.items.some((i) => isDocs(i.href)));
  const ctaHref = absHref(n.cta.href);
  const panels = n.groups
    .map((g) => `<details class="ng${g === area ? " cur" : ""}"><summary>${esc(g.label)}${chevron}</summary><div class="mega">${g.items.map(item).join("")}</div></details>`)
    .join("");
  const plain = n.links.filter((l) => !/swap/i.test(l.label)).map((l) => `<a class="nl" href="${esc(absHref(l.href))}"${cur(l.href)}>${esc(l.label)}</a>`).join("");
  const swap = n.links.find((l) => /swap/i.test(l.label));
  const cta = `<a class="cta" href="${esc(ctaHref)}"><span class="pulse" aria-hidden="true"></span>${esc(n.cta.label)}</a>`;
  const sheet = n.groups.map((g) => `<div class="sg"><p>${esc(g.label)}</p>${g.items.map(item).join("")}</div>`).join("");
  return (
    `<header class="site-top"><div class="top"><a class="logo" href="https://3adao.org/"><span class="mark-ring"><img src="/logo-mark-64.png" alt="" width="28" height="28"></span><span class="brand-name">3A DAO</span></a>` +
    `<nav aria-label="Site" class="nd">${panels}${plain}</nav>` +
    `<div class="nr">${swap ? `<a class="ghost" href="${esc(absHref(swap.href))}">${esc(swap.label)}</a>` : ""}${cta}` +
    `<a class="iconbtn agent-icon" href="${esc(ctaHref)}" aria-label="${esc(n.cta.label)}"><span class="pulse" aria-hidden="true"></span></a>` +
    `<details class="nav-menu"><summary aria-label="Menu"><span class="burger" aria-hidden="true"></span></summary><nav aria-label="Site menu" class="sheet">${sheet}${plain}${cta.replace('class="cta"', 'class="cta wide"')}</nav></details></div></div></header>`
  );
}

/** Every <a href> inside one part of the header, in document order, as [text, href]: used by the test. */
export function anchorsIn(html, start, end) {
  const a = html.indexOf(start);
  if (a < 0) return [];
  const b = html.indexOf(end, a + start.length);
  const part = html.slice(a, b < 0 ? undefined : b);
  return [...part.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [
    m[2].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim(),
    m[1].replace(/&amp;/g, "&"),
  ]);
}

/** Every (label, href) pair the desktop panels render, in order (kept for the existing test). */
export function menuPairs(html) {
  const nd = html.match(/<nav aria-label="Site" class="nd">([\s\S]*?)<\/nav>/);
  if (!nd) return [];
  return [...nd[1].matchAll(/<a href="([^"]+)"(?: aria-current="page")?><b>([^<]+)<\/b>/g)].map((m) => [m[2], m[1]]);
}

/** /menu.js: Esc, outside click, one panel at a time. The same three rules as 3adao.org's script (public/js/viz.js). */
export const MENU_JS = `(function(){
var open=function(){return Array.prototype.slice.call(document.querySelectorAll("details.ng[open],details.nav-menu[open]"))};
document.addEventListener("keydown",function(e){if(e.key!=="Escape")return;open().forEach(function(d){d.open=false;var s=d.querySelector("summary");if(s)s.focus()})});
document.addEventListener("click",function(e){open().forEach(function(d){if(!d.contains(e.target))d.open=false})});
Array.prototype.forEach.call(document.querySelectorAll("details.ng"),function(d){d.addEventListener("toggle",function(){if(d.open)open().forEach(function(o){if(o!==d)o.open=false})})});
})();
`;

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
.site-top{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--ground) 92%,transparent);backdrop-filter:blur(8px)}
.site-top::before{content:"";display:block;height:3px;background:var(--grad)}
.top{display:flex;align-items:center;gap:24px;height:68px;max-width:1280px;margin:0 auto;padding:0 40px;border-bottom:1px solid var(--line);position:relative}
.top a{text-decoration:none}
a.logo{display:inline-flex;align-items:center;gap:10px;color:var(--text);flex:none}
.mark-ring{position:relative;width:52px;height:52px;margin:-12px -6px;display:block;flex:none}
.mark-ring img{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:28px;height:28px;pointer-events:none}
.brand-name{font:700 18px var(--display);letter-spacing:-.01em}
.nd{display:flex;align-items:center;gap:4px;flex:1}
.ng{position:relative}
.ng summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:6px;font:500 15px var(--body);padding:8px 12px;border-radius:8px;color:#d7d7dc}
.ng summary::-webkit-details-marker,.nav-menu summary::-webkit-details-marker{display:none}
.ng.cur summary,.ng[open] summary{color:var(--text);background:var(--s2)}
.ng summary:focus-visible,.nl:focus-visible,.cta:focus-visible,.ghost:focus-visible,.nav-menu summary:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
.nl{font:500 15px var(--body);padding:8px 12px;color:#d7d7dc}
.mega{position:absolute;top:46px;left:0;z-index:30;width:400px;background:var(--surface);border:1px solid var(--line2);border-radius:14px;padding:8px;box-shadow:0 24px 50px #000a}
.mega a,.sheet a{display:block;padding:10px 12px;border-radius:9px;color:var(--text)}
.mega a:hover,.sheet a:hover,.mega a[aria-current="page"],.sheet a[aria-current="page"]{background:var(--s2)}
.mega b,.sheet b{display:block;font:600 15px var(--body)}
.mega span,.sheet span{display:block;font-size:13px;color:var(--muted)}
.nr{display:flex;gap:10px;align-items:center;margin-left:auto}
.cta{display:inline-flex;align-items:center;gap:8px;background:var(--text);color:var(--ground)!important;font:600 14px var(--body);padding:10px 16px;border-radius:999px;white-space:nowrap}
.cta.wide{display:flex;justify-content:center;margin:16px 8px 8px}
.ghost{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line2);color:var(--text);font:500 14px var(--body);padding:9px 15px;border-radius:999px;white-space:nowrap}
.pulse{width:8px;height:8px;border-radius:50%;background:#f05018;box-shadow:0 0 0 0 #f0501888;animation:p 2.4s infinite;flex:none}
@keyframes p{70%{box-shadow:0 0 0 8px #f0501800}100%{box-shadow:0 0 0 0 #f0501800}}
@media(prefers-reduced-motion:reduce){.pulse{animation:none}}
.iconbtn{display:none;place-items:center;width:38px;height:38px;border:1px solid var(--line2);border-radius:10px}
.nav-menu{display:none}
.nav-menu summary{list-style:none;cursor:pointer;display:grid;place-items:center;width:38px;height:38px;border:1px solid var(--line2);border-radius:10px}
.burger,.burger::before,.burger::after{display:block;width:16px;height:2px;background:var(--text);border-radius:1px;position:relative}
.burger::before,.burger::after{content:"";position:absolute;left:0}
.burger::before{top:-5px}
.burger::after{top:5px}
.nav-menu[open] .burger{background:transparent}
.nav-menu[open] .burger::before{top:0;transform:rotate(45deg)}
.nav-menu[open] .burger::after{top:0;transform:rotate(-45deg)}
.sheet{position:absolute;left:0;right:0;top:60px;z-index:30;background:var(--surface);border-bottom:1px solid var(--line);padding:8px 8px 4px;max-height:calc(100vh - 63px);overflow-y:auto}
.sg p{font:600 12px var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:14px 12px 4px}
.sheet .nl{display:block}
.wrap{max-width:1280px;margin:0 auto;padding:0 40px;display:grid;grid-template-columns:248px minmax(0,1fr);gap:56px}
nav.side{padding:36px 0 48px;font-size:14px;position:sticky;top:71px;align-self:start;max-height:calc(100vh - 71px);overflow-y:auto}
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
@media(max-width:1023px){.top{height:60px;padding:0 16px;gap:12px}.nd,.nr>.ghost,.nr>.cta{display:none}.iconbtn,.nav-menu{display:grid}nav.side{top:63px;max-height:calc(100vh - 63px)}}
@media(max-width:820px){.wrap{grid-template-columns:1fr;gap:0;padding:0 16px}main{order:1;padding-top:24px}nav.side{order:2;position:static;max-height:none;padding:24px 0;border-top:1px solid var(--line)}main h1{font-size:32px}footer .in{padding:24px 16px 40px}}
`.trim();
