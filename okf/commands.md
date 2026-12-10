---
type: Reference
description: Build, check, preview and deploy commands for oriz-blog-food.
tags: [commands, ci, deploy]
generated:
  by: claude
  at: 2026-12-11
---

# Commands

Run all commands from the repo root with pnpm 12.

| Job | Command | Healthy output (tail) |
| --- | --- | --- |
| Install | `pnpm install --frozen-lockfile` | `Done in ...` |
| Type-check | `pnpm typecheck` | exit 0 |
| Lint | `pnpm lint` | `Checked N files in ...ms. No fixes applied.` |
| Format | `pnpm format` | `No fixes applied.` or `Fixed N files.` |
| Unit tests | `pnpm test` | `Test Files  1 passed (1)` |
| Build | `pnpm build` | Pagefind `Finished in ... seconds` |
| JS budget | `pnpm check:budget` | `Budget OK (limit 300 KB gzip per page, N pages)` |
| File count | `pnpm check:files` | `File count OK: N files in out/ (limit 19000).` |
| Local preview | `pnpm preview` | `Serving ... at http://127.0.0.1:4322/blog/food/` |
| Deploy | `pnpm deploy` | `https://oriz-blog-food.<subdomain>.workers.dev` |

Run `pnpm build` before `pnpm check:budget`, `pnpm check:files` and `pnpm preview`.
