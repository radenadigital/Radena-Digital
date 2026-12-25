export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export interface PageSeoInput {
  title: string;
  description: string;
  canonicalPath?: string;
  noIndex?: boolean;
  breadcrumbs?: BreadcrumbEntry[];
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const DEFAULT_OG_IMAGE_PATH = '/assets/promo/promo-mesin-digital-banner-16x9.jpg';
const DYNAMIC_JSONLD_ID = 'dynamic-seo-breadcrumb-jsonld';
let lastTrackedUrl = '';

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertBreadcrumbJsonLd(origin: string, breadcrumbs?: BreadcrumbEntry[]) {
  const existing = document.getElementById(DYNAMIC_JSONLD_ID);
  if (!breadcrumbs || breadcrumbs.length === 0) {
    if (existing) existing.remove();
    return;
  }

  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = DYNAMIC_JSONLD_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  });
}

export function applyPageSeo({
  title,
  description,
  canonicalPath,
  noIndex = false,
  breadcrumbs,
}: PageSeoInput) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const origin = window.location.origin;
  const fallbackPath = `${window.location.pathname}${window.location.search}`;
  const resolvedPath = canonicalPath ?? fallbackPath;
  const resolvedUrl = `${origin}${resolvedPath}`;
  const ogImageUrl = `${origin}${DEFAULT_OG_IMAGE_PATH}`;

  document.title = title;

  const robotsContent = noIndex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', robotsContent);
  upsertMeta('name', 'googlebot', noIndex ? 'noindex, nofollow' : 'index, follow');

  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:site_name', 'Radena Digital · Mesin Aset Digital');
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', resolvedUrl);
  upsertMeta('property', 'og:image', ogImageUrl);
  upsertMeta('property', 'og:image:alt', title);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', ogImageUrl);
  upsertMeta('name', 'twitter:image:alt', title);

  upsertCanonical(resolvedUrl);
  upsertBreadcrumbJsonLd(origin, noIndex ? undefined : breadcrumbs);

  if (lastTrackedUrl && lastTrackedUrl !== resolvedUrl && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_title: title,
      page_location: resolvedUrl,
      page_path: resolvedPath,
    });
  }
  lastTrackedUrl = resolvedUrl;
}
