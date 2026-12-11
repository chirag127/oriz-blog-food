---
type: Reference
description: Site architecture for the Oriz Food & Cooking blog hub (Next.js static export, Fumadocs Core, oriz-kit shell, Pagefind, Cloudflare Workers).
tags: [architecture, nextjs, fumadocs, pagefind, cloudflare]
generated:
  by: claude
  at: 2026-12-11
---

# Architecture

## Static export and routing

- `next.config.mjs` sets `output: 'export'`, `trailingSlash: true`, and `basePath: '/blog/food'`.
- `wrangler.jsonc` deploys `out/` as a static-assets-only Worker (`name: "oriz-blog-food"`, `assets.base_path: "/blog/food"`, `not_found_handling: "404-page"`, `html_handling: "auto-trailing-slash"`, no `main` script).
- `scripts/postbuild.ts` flattens Next.js 16 RSC segment folders (`__next.*`) for static hosting and verifies no unprefixed `/_next/` URLs exist and `out/` stays flat.

## Routes

- `/` and `/page/[page]/`: Hub home and paginated index of all posts (12 per page).
- `/[slug]/`: Flat post pages compiled from `content/<category>/<subcategory>/<slug>.mdx`.
- `/category/[...segments]/`: Category and subcategory listings with pagination (`/category/<cat>/`, `/category/<cat>/page/<n>/`, `/category/<cat>/<sub>/`, `/category/<cat>/<sub>/page/<n>/`).
- `/privacy/`: Static privacy, analytics consent and ads notice.
- `/sitemap.xml` and `/llms.txt`: Generated via `@chirag127/seo` (`robots.txt` is owned by the root `oriz.in` Worker).

## Layout and components

- Header and left sidebar come from `@chirag127/layout` 0.2.0 (`components/shell/SiteShell.tsx` + `BlogShell.tsx`). Nothing is sticky.
- The desktop sidebar collapses to a 56 px rail and peeks a 256 px overlay on hover or keyboard focus without moving main (kit default `collapsible`). The header gear links to `https://oriz.in/settings/`.
- `app/globals.css` keeps the header search label on one line (`white-space: nowrap`): in layout 0.2.0, `md:not-sr-only` resets `white-space`, so the label wrapped. The label text is short ("Search guides...") so it fits the 224 px button.
- The hub has no runtime AI features. TL;DR, related posts and glossary popovers are build-time only.
- Left sidebar shows all 8 food categories as collapsible groups with their 52 subcategories and post counts.
- Post pages render a build-time TL;DR box, an in-content collapsible TOC, the MDX body, tags, an ad slot gated by `sensitive: false`, build-time related posts, and a right-hand TOC powered by `fumadocs-core/toc`.
- MDX compilation (`lib/mdx.ts`) runs at build time with `remark-gfm`, `github-slugger` heading IDs, `fumadocs-core/mdx-plugins/remark-mdx-mermaid`, and a build-time glossary remark plugin (`lib/glossary.ts` + `components/mdx/GlossaryTerm.tsx`).
- `<Chart>` lazy-loads Recharts via `IntersectionObserver` + `React.lazy`, with a validated light/dark categorical palette and an accessible data-table toggle.
- `<Mermaid>` lazy-loads Mermaid via `IntersectionObserver` + dynamic `import('mermaid')` and tracks theme class changes.
- Search uses `@chirag127/layout`'s lazy Ctrl+K Pagefind palette pointing at `/blog/food/pagefind/`.
