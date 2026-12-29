# One Testosterone publishing guide

The [founding brief](README.md) governs scientific scope and independence. This site uses Astro, strict TypeScript and static HTML. No runtime account, external font service or API key is needed.

## Local setup

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. For a production preview run `npm run build` and `npm run preview`. Vercel can import the repository root as an Astro project with output in `dist/`. The production origin in astro.config.mjs is https://1testosterone.com. Keep preview hosts out of canonical links and feeds.

## Publishing

1. Add the source to `src/data/sources.json` using a stable lowercase ID, evidence type, original URL, publisher, title, scope and actual check date. Identify the study population and publication year where applicable.
2. Add a record to `src/data/chapters.json`. Its ID is the permanent URL slug. Keep ordering consecutive. Cite each section using the source IDs that support its claims. Split sections when evidence differs and identify limits in the prose.
3. Check the source text yourself. Verify dates, population, chemical identity, route and formulation against the underlying record. A reachable page does not establish support. Recheck sources when revising a chapter and update the check date only after reading the record. Record substantive corrections on the About page.
4. Run `npx playwright install chromium` once and `npm run verify` before opening a PR. With an installed copy of Chrome, the `BROWSER_CHANNEL` environment variable can be set to `chrome`. Inspect the rendered figure, keyboard order, article references and feed. Include scientific and visual changes in the review description.

The content collections validate fields. Publication assembly checks order, source resolution, duplicates and unused sources. The browser audit checks built pages, anchors, citations against the published URLs and structured data, responsive widths, theme persistence, figure controls and selected WCAG A/AA rules using axe. These are offline checks. They do not test external uptime, scientific validity or all accessibility requirements.

## Figures and typography

The skeletal drawing follows [ChEBI 17347](https://www.ebi.ac.uk/chebi/CHEBI:17347). The comparison projection uses illustrative coordinates built from the same connectivity and stereochemistry, with approximate bond lengths and angles. It is unsuitable for quantitative measurements. In `src/structure.json`, atom IDs 1–19 follow steroid numbering, 20 and 21 are O3 and O17, and 22–49 are hydrogens. A third bond field gives bond order when greater than one. Check valence, ring junctions and 17β orientation whenever updating either view.

Archivo is served locally under the license in `public/fonts/`. Source Serif 4 and IBM Plex Mono use local Fontsource packages. The theme switch runs locally. Vercel production builds also include the official Astro Web Analytics component on published pages. Development, preview builds and the 404 page omit tracking. Set VERCEL_ENV to production before running `npm run verify` to exercise pageview checks locally. The audit intercepts the loader and checks the SDK queue without sending traffic to Vercel. The figures and navigation work without scripts.
