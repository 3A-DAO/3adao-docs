# 3adao-docs

Markdown source of truth for **[docs.3adao.org](https://docs.3adao.org)**.

## What these docs are

- **Reading the data** on [3adao.org](https://3adao.org): what each number in the Read, Assets and Tools areas
  means and how it is read (`content/data/`).
- **For agents**: how to connect an AI agent to the read-only MCP server at `https://3adao.org/mcp`, its tools,
  the data files, and how to cite (`content/agents/`).
- **The OPS swap** at [swap.3adao.org](https://swap.3adao.org): what the OPS tokens are, how to buy them with
  USDC on Arbitrum or (when that route is open; it is paused on production) with any other token from an EVM chain,
  what each screen means, and what to do when something goes wrong. The llms.txt header in `build.mjs` says the same.
- **The 3A borrowing protocol** (archived, phased out in 2024): EURO3, vaults, the Stability Pool, liquidations, the A3A token, contracts and
  audits. These pages were moved here from the old GitBook site and keep its URLs (`/3a-protocol/...`).
  `vercel.json` redirects `/3a-protocol` to its welcome page, and the unprefixed GitBook paths
  (`/protocol-documentation/...` and the other top-level sections) to their `/3a-protocol/...` page.

## How the repo works

Edit a file in `content/`, open a pull request, and once it is merged to `main` Vercel rebuilds the site. There is
exactly one copy of every sentence: the repo. The site is a build artefact.

The repo is public to read. `main` is protected: every change goes through a pull request that 3A DAO approves, and
direct pushes are refused. Every page links to its source file, an edit link and the issue tracker.

## Layout

```
content/**/*.md  the docs. frontmatter: title, description, nav, section, order
content/img/**   screenshots, PNG only
content/files/** downloads (audit reports, brand sheets), PDF only, linked as /files/<page>/<name>.pdf
build.mjs        markdown -> dist/. one dependency (marked)
site.mjs         the shared top menu (from 3adao.org/data/nav.json) and the brand CSS
nav.json         vendored copy of 3adao.org/data/nav.json, used only while the live file is not served
assets/fonts/    self-hosted woff2 fonts and their OFL licences, served at /fonts
assets/logo-mark-64.png  the 3A mark in the menu, the same file as 3adao.org's, served at /logo-mark-64.png
middleware.js    serves the markdown source to AI agents (and Accept: text/markdown) at the canonical URL
vercel.json      build config, headers, redirects
test/            npm test: menu, words, archive, one-script and markdown-twin checks
```

## Local

```bash
npm install
npm run build      # -> dist/ (fetches the live nav.json; falls back to nav.json)
npm test           # run after a build
npm run check      # exit 1 if dist/ is stale
```

## Adding a page

Create `content/<slug>.md` (folders are allowed: `content/3a-protocol/lending.md` is served at
`/3a-protocol/lending`) with frontmatter:

```markdown
---
title: Buy with USDC on Arbitrum
nav: Buy on Arbitrum
description: One sentence. It is the page's meta description and its llms.txt line.
section: Swap
order: 12
---
```

`title` and `description` are required; the build fails without them. `section` is one of `Start here`,
`Reading the data`, `For agents`, `Swap` (the sidebar shows them in that order; any other value fails the build),
`order` sorts pages inside a section, `nav` overrides the sidebar label. Every page under `content/3a-protocol/` goes
into the closed **Archive** group at the bottom of the sidebar, whatever its `section` (which there names its
sub-group). Order ranges: `Start here` 1–9, `Swap` 10–19 and 21, `Reading the data` 20–22, `For agents` 30–39,
Archive 100 and up.

The new sections (`Reading the data`, `For agents`) must carry no word from 3adao.org's advice list, and no page
outside the Archive may carry DefiLlama data or the borrowing protocol's content: `npm test` checks both.

Navigation, `llms.txt`, `sitemap.xml` and `robots.txt` are generated from the content.

## Agent-readable by construction

Every page is served as markdown at `<path>.md`, and to AI-agent user-agents (or `Accept: text/markdown`) at the
canonical URL. The markdown served is the source file, byte for byte.

## Why the site has almost no dependencies

`marked` is the only one. Docs for a DeFi product are a security surface: a compromised build step would serve
wrong addresses or links to every reader. The build is a single file you can read in a sitting. Client-side
JavaScript is one small same-origin file, `/menu.js` (written by `site.mjs` `MENU_JS`): it closes the top menu on Esc
and on a click outside, as 3adao.org does. Every page and the menu work without it.
