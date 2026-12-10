---
okf_version: "0.3"
title: Oriz food blog hub knowledge
description: Content layout, frontmatter contract and editorial decisions for the food and cooking hub at oriz.in/blog/food/.
license: "MIT"
---

# Oriz food blog hub knowledge

- [Decisions](decisions.md): taxonomy, content layout, frontmatter, YMYL rules, migration and open checks.

## Layout

- Posts: `content/<category>/<subcategory>/<slug>.mdx`. Post URLs stay flat at `/blog/<slug>/` from the frontmatter `slug`.
- `migration.json`: every old item that belongs to this hub, with status `migrated`, `merged` or `pending`.
- The site shell (Next.js static export) is built in a later stage in this same repo.
