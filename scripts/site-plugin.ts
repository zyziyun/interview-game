// Build-time site files from one source of truth: CONFIG.siteUrl, core/seo.ts and core/tokens.ts.
// index.html is a template; the build writes one static page per locale: /, /zh/, /fr/, /es/.
// robots.txt and sitemap.xml are generated with hreflang alternates.
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { LANGS, type Lang } from '../src/core/messages';
import { HREFLANG, LOCALE_PATH, META, OG_LOCALE } from '../src/core/seo';
import { COLORS, cssVars } from '../src/core/tokens';

export const robotsTxt = (site: string) => `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`;

const alternates = (site: string, indent = '') =>
  [
    ...LANGS.map((l) => `${indent}<link rel="alternate" hreflang="${HREFLANG[l]}" href="${site}${LOCALE_PATH[l]}" />`),
    `${indent}<link rel="alternate" hreflang="x-default" href="${site}/" />`,
  ].join('\n');

export function sitemapXml(site: string, lastmod: string): string {
  const xhtml = (indent: string) => alternates(site, indent).replaceAll('<link', '<xhtml:link');
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...LANGS.map(
      (l) =>
        `  <url>\n    <loc>${site}${LOCALE_PATH[l]}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>${l === 'en' ? '1.0' : '0.9'}</priority>\n${xhtml('    ')}\n  </url>`,
    ),
    `  <url><loc>${site}/privacy.html</loc><lastmod>${lastmod}</lastmod><changefreq>yearly</changefreq><priority>0.3</priority></url>`,
    '</urlset>',
    '',
  ].join('\n');
}

export const fillSite = (html: string, site: string) => html.replaceAll('%SITE_URL%', site);

const attr = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

/** Fills the index.html template for one locale. */
export function localizePage(html: string, site: string, l: Lang): string {
  const m = META[l];
  const vars: Record<string, string> = {
    HTML_LANG: HREFLANG[l],
    TITLE: attr(m.title),
    DESC: attr(m.description),
    OG_TITLE: attr(m.ogTitle),
    OG_DESC: attr(m.ogDescription),
    TW_DESC: attr(m.twitterDescription),
    NOSCRIPT: attr(m.noscript),
    PATH: LOCALE_PATH[l],
    OG_LOCALE: OG_LOCALE[l],
    ALTERNATES:
      alternates(site, '    ') +
      LANGS.filter((x) => x !== l)
        .map((x) => `\n    <meta property="og:locale:alternate" content="${OG_LOCALE[x]}" />`)
        .join(''),
    THEME: COLORS.ink,
  };
  return fillSite(html, site)
    .replace('<!--TOKENS-->', `<style id="tokens">${cssVars()}</style>`)
    .replace(/%([A-Z_]+)%/g, (all, k: string) => vars[k] ?? all);
}

export function sitePlugin(site: string): Plugin {
  let outDir = 'dist';
  return {
    name: 'round-nine-site',
    configResolved(c) {
      outDir = c.build.outDir;
    },
    // Dev server: serve the English page. Build: keep the template, closeBundle writes each locale.
    transformIndexHtml: (html, ctx) => (ctx.server ? localizePage(html, site, 'en') : html),
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(site) });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(site, today) });
    },
    closeBundle() {
      const tpl = readFileSync(join(outDir, 'index.html'), 'utf8');
      for (const l of LANGS) {
        const dir = join(outDir, LOCALE_PATH[l]);
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, 'index.html'), localizePage(tpl, site, l));
      }
      // Static pages copied from public/ get the same URL.
      for (const f of readdirSync(outDir).filter((n) => n.endsWith('.html') && n !== 'index.html')) {
        const p = join(outDir, f);
        writeFileSync(p, fillSite(readFileSync(p, 'utf8'), site).replace('<!--TOKENS-->', `<style id="tokens">${cssVars()}</style>`));
      }
    },
  };
}
