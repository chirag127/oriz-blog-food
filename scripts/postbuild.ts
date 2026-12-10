// Runs after `next build`. The Worker serves out/ under assets.base_path "/blog/food", so out/ stays flat
// (no blog/food/ folder inside) and every HTML URL must carry the /blog/food prefix.
// Also flattens Next.js 16 RSC segment prefetch folders, which a static host cannot rewrite.
import { existsSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const out = resolve(process.cwd(), 'out');

if (!existsSync(out)) {
  console.error('Missing out/. Run next build first.');
  process.exit(1);
}

// Next.js 16 static export writes RSC segment prefetch files as nested folders
// (slug/__next.slug/__PAGE__.txt), but the client router requests flat dotted names
// (slug/__next.slug.__PAGE__.txt). Flatten them here.
function flattenSegments(dir: string): number {
  let moved = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith('__next.')) {
      const walk = (current: string, prefix: string): void => {
        for (const child of readdirSync(current, { withFileTypes: true })) {
          const childPath = join(current, child.name);
          const name = `${prefix}.${child.name}`;
          if (child.isDirectory()) walk(childPath, name);
          else {
            renameSync(childPath, join(dir, name));
            moved += 1;
          }
        }
      };
      walk(full, entry.name);
      rmSync(full, { recursive: true, force: true });
    } else if (entry.name !== '_next' && entry.name !== 'pagefind') {
      moved += flattenSegments(full);
    }
  }
  return moved;
}

const flattened = flattenSegments(out);

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

const bad = htmlFiles(out).filter((file) => /(?:src|href)="\/_next\//.test(readFileSync(file, 'utf8')));
if (bad.length > 0) {
  console.error(`Unprefixed /_next/ URLs (missing basePath) in: ${bad.join(', ')}`);
  process.exit(1);
}
if (existsSync(join(out, 'blog'))) {
  console.error('out/blog/ exists: out/ must be flat because assets.base_path adds /blog/food.');
  process.exit(1);
}
console.log(`postbuild: flattened ${flattened} RSC segment files.`);
console.log('postbuild: all asset URLs carry /blog/food, out/ is flat.');
