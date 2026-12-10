---
type: Reference
description: Editorial and content decisions for the oriz-blog-food hub (taxonomy, frontmatter, YMYL, migration).
tags: [decisions, blog, food, content, ymyl]
generated:
  by: claude
  at: 2026-12-11
---

# Decisions

## Taxonomy (2026-12-11)

- 8 categories, 52 subcategories, accepted in grill round 20 (taxonomy research of 2026-12-10).
- Categories: `technique`, `indian-regional`, `baking`, `fermentation-and-drinks`, `kitchen-gear`, `labels-and-safety`, `everyday-eating`, `dining-out`.
- Technique first: recipes appear inside posts as worked examples, not as a separate recipe category.
- Alcohol and cocktails are left out. Medical nutrition (diabetes, weight loss, supplements) links to the health hub.

## Content layout (2026-12-11)

- `content/<category>/<subcategory>/<slug>.mdx`. URLs are flat `/blog/<slug>/`.
- Frontmatter: `title`, `description`, `slug`, `hub`, `category`, `subcategory`, `tags`, `type` (`pillar` or `supporting`), `tldr`, `author`, `published`, `updated`, `lastChecked`, `sources` (URLs), `ymyl`, `sensitive`.
- Optional: `pillar` (slug of the parent pillar on supporting posts), `migratedFrom` (old paths).
- `sensitive: true` turns ads off on that page. No food post needs it yet.

## MDX components the shell must provide (2026-12-11)

- `<NotAdvice kind="health|legal">`: the not-advice box.
- `<Callout type="tip|warn" title="...">`.
- `<Chart spec={{ type, title, x, y, series?, data, note }} />`: bar and line charts.
- `<ToolLink app="..." tool="..." label="..." />`: links to oriz.in apps. Used: `money/gst`, `dev-tools/unit-convert`, `images/ocr`. The shell must map unknown tools to the app home rather than fail the build.
- Mermaid code blocks (`flowchart`, `timeline`).

## YMYL rules (2026-12-11)

- `ymyl: true` on label, allergen, cookware-safety and consumer-rights posts. They carry a named author, a not-advice box, `lastChecked` and primary sources.
- Tags `[VERIFIED]`, `[LIKELY]`, `[GUESS]` stay out of reader text except where a fact is unconfirmed, written as a plain-language caveat.

## Migration (2026-12-11)

- Only 3 old items belong to this hub (Puri travel series parts 8, 25, 26). All are merged into `odia-food-guide-mahaprasad-dalma-chhena-poda`.
- No library or legacy finance article is about food.

## Open checks

- FSSAI front-of-pack thresholds: the Supreme Court order of 26 Nov 2026 is reported in the press; re-check the order text and FSSAI's notification and update the label pillar.
- Odisha Rasagola GI: confirm the registry entry.
- Puri temple kitchen hearth count: sources disagree (about 240 vs 752).
