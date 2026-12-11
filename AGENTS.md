# Oriz Food & Cooking: agent instructions

Static blog hub for Indian cooking science, FSSAI food labels, cookware safety, fermentation,
regional dishes and dining rights, served at `oriz.in/blog/food/`.

Read `okf/index.md` first for architecture, commands and editorial decisions.

## Location

- Repository: `chirag127/oriz-blog-food`.
- It is a Git submodule of the blog umbrella `chirag127/oriz-guides` at `hubs/oriz-blog-food/`.
- `oriz-guides` is itself a submodule of the top umbrella `chirag127/oriz-root` at `guides/`.
- Shared blog assets (the `/blog/` index, `/blog/rss.xml`, redirects, cross-hub checks, taxonomy
  and blog rules, the new-hub template) live in `oriz-guides`, not here.
- The hub is self-contained: nothing here uses a relative path outside the repo. The shared kit
  comes from `vendor/*.tgz`.

## Stack

- Next.js 16.5.1 App Router with `output: 'export'`, `trailingSlash: true`, `basePath: '/blog/food'`.
- Build runs through webpack (`next build --webpack`), followed by `scripts/postbuild.ts` and `pagefind --site out`.
- React 19, Tailwind CSS 4 (`@tailwindcss/typography`), Lucide icons, Fumadocs Core (`remark-mdx-mermaid`, `toc`).
- Shared kit vendored in `vendor/` as `file:` dependencies: `@chirag127/layout`, `@chirag127/seo`, `@chirag127/consent`, `@chirag127/ads`.
- Charts use lazy-loaded Recharts (`components/mdx/Chart.tsx` + `ChartView.tsx`) with an accessible data table toggle.
- Diagrams use lazy-loaded Mermaid (`components/mdx/Mermaid.tsx`).
- Static-only Cloudflare Worker (`wrangler.jsonc`, `assets.base_path: "/blog/food"`, `not_found_handling: "404-page"`, no `main` script).

## Commands

| Job | Command | Healthy output (tail) |
| --- | --- | --- |
| Type-check | `pnpm typecheck` | exit 0, no errors |
| Lint and format | `pnpm lint` | `Checked N files in ...ms. No fixes applied.` |
| Unit tests | `pnpm test` | `Test Files  1 passed (1)` |
| Build | `pnpm build` | Pagefind `Finished in ... seconds` |
| JS budget | `pnpm check:budget` | `Budget OK (limit 300 KB gzip per page, N pages)` |
| File count | `pnpm check:files` | `File count OK: N files in out/ (limit 19000).` |
| Local preview | `pnpm preview` | `Serving ... at http://127.0.0.1:4322/blog/food/` |
| Deploy | `pnpm deploy` | workers.dev URL |

## Rules

- Keep first-load JS at or under 300 KB gzip per page (`pnpm check:budget`). Heavy visual libraries (Recharts, Mermaid, cmdk/Pagefind) must stay dynamically imported.
- Keep `out/` under 19,000 files (`pnpm check:files`).
- No runtime AI calls on blog pages. TL;DR, related posts and glossary popovers are build-time only.
- Frontmatter `sensitive: true` disables ads on that page.
- Nothing in the layout is sticky.
- Posts live in `content/<category>/<subcategory>/<slug>.mdx` and render at flat `/blog/food/<slug>/`.
- Keep `okf/` in OKF v0.3 format. Never create `CLAUDE.md` or `log.md`.
