# Architecture Decisions (ADR log)

Terse record of decisions/rulings so features don't relitigate them and agents don't "fix" intentional designs.
Owned by knowledge-keeper. Each: decision → why → source.

---

### D-001 · Same pattern as onedroid-docs
Markdown in `content/`, one-dependency build, markdown twins for agents, no client JS, Vercel git-connected
(`main` → Production). — Michal asked for the docs "set up like" onedroid-docs. _Source: PWW Slack C0CCD6PSQ7R
thread 1793190795.961219, 2026-10-28._

### D-002 · The GitBook protocol docs were ported verbatim, at their old URL paths
`content/3a-protocol/**` mirrors `docs.3adao.org/3a-protocol/**`. Wording was not changed, only GitBook syntax.
— Cutting `docs.3adao.org` over without them would have deleted the protocol docs, audits and contract addresses,
and broken every inbound link. Content problems are logged (F-001…F-005), not silently fixed. _Source: port of
2026-10-28._

### D-003 · Swap pages follow the swap's production code, not its notes
`content/swap/**` was written from `3A-DAO/3adao-ops-swap` at `7de586d` (prod, 2026-10-22). Where the notes and
the code disagreed (EXPIRED wording, send window, withdraw, order cap, rate limit), the code won. Re-check the
pages when the swap ships a user-visible change. _Source: 2026-10-28 docs build._

### D-004 · Repo starts private; `REPO_PUBLIC=false` hides GitHub links
Until 3A DAO decides to open the repo, the footer carries no source/edit links (they would 404). _Source:
`build.mjs` `REPO_PUBLIC`._ **Superseded by D-005.**

### D-005 · Repo public to read; `main` changes only by a PR Michal approves
`REPO_PUBLIC=true`: every page links to its source, an edit link and issues. `main` is protected: PR required,
admins included, no force push or deletion, pushes limited to `token-boss`. — Michal: "public to read, but I need to
approve the PRs, no direct pushes". ⚠️ Agents and Michal share the `token-boss` account, so GitHub cannot tell an
agent's merge from his: the rule that only Michal merges is held by agents, not enforced by GitHub. A real lock needs
a separate non-admin account for agents. _Source: PWW Slack C0CCD6PSQ7R thread 1793190795.961219, 2026-10-29._

### D-005 · Dark brand, shared top menu, five sidebar sections (SPEC-UIUX-5 §10)
The site uses 3adao.org's palette and self-hosted fonts, the menu from `https://3adao.org/data/nav.json`
(vendored `nav.json` while it is not served; its hrefs point at pages live on 16 Dec 2026, since /read, /assets,
/tools and /agents were not yet served), and the sidebar Start here · Reading the data · For agents · Swap ·
Archive. Every page under `content/3a-protocol/` is in the Archive (a closed `<details>`), at its old URL. The new
sections carry no advice word (the site's list), no DefiLlama data and no borrowing-protocol content; `npm test`
checks it. — Michal's redesign mission, Optima Slack C0CCZ1VBHN0 1797337727.036419 (16 Dec 2026), routed by
3adao-marketing. _Source: PR loom/docs-uiux._

### D-006 · Menu hrefs are resolved against 3adao.org
The live `https://3adao.org/data/nav.json` (served since R1, 16 Dec 2026, 3adao-landing #73) uses site-relative
hrefs ("/read"). Rendered as-is on docs.3adao.org they would point at this site and 404, so `site.mjs` resolves
every nav href against `https://3adao.org/` (`absHref`), and `npm test` asserts each rendered menu href is absolute
and equals the resolved nav href. The vendored `nav.json` is a verbatim copy of the live file. _Source: PR
loom/docs-r1-links._

### D-007 · The header is 3adao.org's shared menu, markup and behaviour; one same-origin script, /menu.js
R4 of SPEC-UIUX-5 §2 (3adao-marketing, nuntius e3790ab9; Michal's mission, Optima Slack C0CCZ1VBHN0 1797337727.036419).
`site.mjs` `renderHeader` now follows 3adao.org's `navHtml` (3adao-landing lib/layout.ts) and the version-1 contract
(landing PR #85): the panels, then nav.json's `links` (Docs) and the `Swap ↗` ghost button from `links` (no longer
hard-coded), the call to action, the agent icon and the burger sheet; the same 64 px mark (byte-identical to
3adao.org's `/logo-mark-64.png`, static here). Tools is the current group and every docs.3adao.org link is
`aria-current="page"`, the rule the swap uses for Swap inside Assets. **Amends D-005's "no JavaScript":** pages and
the menu still work without it (`<details>`), and `/menu.js`, one deferred same-origin file, adds what 3adao.org's
script adds: Esc closes and returns focus, a click outside closes, one panel at a time. `npm test` allows exactly
that one script tag and nothing inline, and compares every header part with nav.json on every page. _Source: PR
loom/docs-r4-menu._

---
_Add new decisions above this line. One decision, the why, and a source each._
