// Route and URL helpers for the Oriz Food & Cooking blog hub (basePath: /blog/food).

export const BASE_PATH = '/blog/food';
export const SITE_ORIGIN = 'https://oriz.in';
export const SITE_URL = `${SITE_ORIGIN}${BASE_PATH}/`;
export const PAGE_SIZE = 12;

export function postPath(slug: string): string {
  return `/${slug}/`;
}

export function postFullPath(slug: string): string {
  return `${BASE_PATH}/${slug}/`;
}

export function categoryPath(categorySlug: string, page = 1): string {
  return page <= 1 ? `/category/${categorySlug}/` : `/category/${categorySlug}/page/${page}/`;
}

export function subcategoryPath(categorySlug: string, subSlug: string, page = 1): string {
  return page <= 1
    ? `/category/${categorySlug}/${subSlug}/`
    : `/category/${categorySlug}/${subSlug}/page/${page}/`;
}

export function homePagePath(page = 1): string {
  return page <= 1 ? '/' : `/page/${page}/`;
}

export function withHubBasePath(url: string): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//') || url.startsWith('#')) {
    return url;
  }
  if (url === BASE_PATH || url.startsWith(`${BASE_PATH}/`)) {
    return url;
  }
  const normalized = url.startsWith('/') ? url : `/${url}`;
  return `${BASE_PATH}${normalized}`;
}

export function stripHubBasePath(url: string): string {
  if (url === BASE_PATH || url === `${BASE_PATH}/`) return '/';
  if (url.startsWith(`${BASE_PATH}/`)) return url.slice(BASE_PATH.length);
  return url;
}

/**
 * Rewrites authored `/blog/<slug>/` links to hub-relative `/<slug>/` when the slug belongs to
 * this hub, so Next.js `Link` adds `basePath` (`/blog/food/<slug>/`) and links work on both
 * workers.dev previews and oriz.in/blog/food/.
 */
export function resolvePostHref(href: string, localSlugs: ReadonlySet<string>): string {
  if (!href) return href;
  const match = /^\/blog\/(?:food\/)?([a-z0-9-]+)\/?(#.*)?$/i.exec(href);
  if (match?.[1] && localSlugs.has(match[1])) {
    return `/${match[1]}/${match[2] ?? ''}`;
  }
  if (href.startsWith('/blog/')) {
    return `${SITE_ORIGIN}${href}`;
  }
  return href;
}

const APP_HOMES: Readonly<Record<string, string>> = {
  documents: 'https://oriz.in/pdf/',
  images: 'https://oriz.in/images/',
  text: 'https://oriz.in/text/',
  'dev-tools': 'https://oriz.in/dev-tools/',
  money: 'https://oriz.in/money/',
  markets: 'https://oriz.in/markets/',
  cards: 'https://oriz.in/cards/',
  learning: 'https://oriz.in/learning/',
  design: 'https://oriz.in/design/',
  play: 'https://oriz.in/play/',
};

const KNOWN_TOOLS: Readonly<Record<string, string>> = {
  'money/gst': 'https://oriz.in/money/',
  'money/unit-price': 'https://oriz.in/money/',
  'dev-tools/unit-convert': 'https://oriz.in/dev-tools/convert/',
  'dev-tools/convert': 'https://oriz.in/dev-tools/convert/',
  'images/ocr': 'https://oriz.in/images/',
};

/**
 * Resolves `<ToolLink app="..." tool="..." />` to a live oriz.in URL.
 * Unknown tools fall back to the app home (or oriz.in/tools/) instead of failing the build.
 */
export function resolveToolHref(app: string, tool?: string): string {
  const cleanApp = app.trim().toLowerCase();
  const cleanTool = tool?.trim().toLowerCase();
  if (cleanTool) {
    const exact = KNOWN_TOOLS[`${cleanApp}/${cleanTool}`];
    if (exact) return exact;
  }
  return APP_HOMES[cleanApp] ?? 'https://oriz.in/tools/';
}
