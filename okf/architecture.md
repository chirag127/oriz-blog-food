---
type: Reference
description: Site architecture for the Oriz Food & Cooking blog hub (Next.js static export, Fumadocs Core, oriz-kit shell, Pagefind, Cloudflare Workers).
tags: [architecture, nextjs, fumadocs, pagefind, cloudflare]
generated:
  by: claude
  at: 2026-12-11
---

# Architecture

## Repository location (2026-12-11)

- `chirag127/oriz-blog-food` is a submodule of the blog umbrella `chirag127/oriz-guides` at `hubs/oriz-blog-food/`. That umbrella is a submodule of `chirag127/oriz-root` at `guides/`.
- The build is self-contained. No script, config or CI step uses a path outside this repo. The oriz-kit packages come from `vendor/*.tgz` `file:` dependencies.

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

- Header and left sidebar come from `@chirag127/layout` 0.2.1 (`components/shell/SiteShell.tsx` + `BlogShell.tsx`). Nothing is sticky.
- The desktop sidebar collapses to a 56 px rail and peeks a 256 px overlay on hover or keyboard focus without moving main (kit default `collapsible`). The header gear links to `https://oriz.in/settings/`.
- Layout 0.2.1 keeps the header search label on one line with an ellipsis, so the repo has no local CSS workaround for it (the 0.2.0 `white-space: nowrap` rule was removed on 2026-12-11).
- The hub does not vendor `@chirag127/ai-settings` or `@chirag127/oz-ai`, because it has no runtime AI features.
- The hub has no runtime AI features. TL;DR, related posts and glossary popovers are build-time only.
- Left sidebar shows all 8 food categories as collapsible groups with their 52 subcategories and post counts.
- Post pages render a build-time TL;DR box, an in-content collapsible TOC, the MDX body, tags, an ad slot gated by `sensitive: false`, build-time related posts, and a right-hand TOC powered by `fumadocs-core/toc`.
- MDX compilation (`lib/mdx.ts`) runs at build time with `remark-gfm`, `github-slugger` heading IDs, `fumadocs-core/mdx-plugins/remark-mdx-mermaid`, and a build-time glossary remark plugin (`lib/glossary.ts` + `components/mdx/GlossaryTerm.tsx`).
- `<Chart>` lazy-loads Recharts via `IntersectionObserver` + `React.lazy`, with a validated light/dark categorical palette and an accessible data-table toggle.
- `<Mermaid>` lazy-loads Mermaid via `IntersectionObserver` + dynamic `import('mermaid')` and tracks theme class changes.
- Search uses `@chirag127/layout`'s lazy Ctrl+K Pagefind palette pointing at `/blog/food/pagefind/`.
