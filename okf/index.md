---
okf_version: "0.3"
title: Oriz food blog hub knowledge
description: Content layout, frontmatter contract and editorial decisions for the food and cooking hub at oriz.in/blog/food/.
license: "MIT"
---

# Oriz food blog hub knowledge

- [Decisions](decisions.md): taxonomy, content layout, frontmatter, YMYL rules, migration and open checks.
- [Architecture](architecture.md): static export, routes, shell, MDX pipeline, charts, diagrams, search, hosting.
- [Commands](commands.md): build, check, preview and deploy commands with healthy output.

## Layout

- Posts: `content/<category>/<subcategory>/<slug>.mdx`. Post URLs are flat at `/blog/food/<slug>/` from the frontmatter `slug`. Authored links `/blog/<slug>/` are rewritten to the hub route at build time.
- `migration.json`: every old item that belongs to this hub, with status `migrated`, `merged` or `pending`.
- The site shell lives in `app/`, `components/` and `lib/` in this repo.
- Repository location: `chirag127/oriz-blog-food` is a submodule of the blog umbrella `chirag127/oriz-guides` at `hubs/oriz-blog-food/`. `oriz-guides` is a submodule of the top umbrella `chirag127/oriz-root` at `guides/`. Shared blog assets (the `/blog/` index, RSS, redirects, cross-hub checks, taxonomy rules, the hub template) live in `oriz-guides`.
