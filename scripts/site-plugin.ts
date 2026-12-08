// Build-time SEO files from one source of truth: CONFIG.siteUrl.
// index.html and public/*.html use %SITE_URL%; robots.txt and sitemap.xml are generated.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

export const robotsTxt = (site: string) => `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`;

export function sitemapXml(site: string, lastmod: string): string {
  const url = (path: string, freq: string, pri: string) =>
    `  <url><loc>${site}${path}</loc><lastmod>${lastmod}</lastmod><changefreq>${freq}</changefreq><priority>${pri}</priority></url>`;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    url('/', 'daily', '1.0'),
    url('/?lang=zh', 'daily', '0.9'),
    url('/privacy.html', 'yearly', '0.3'),
    '</urlset>',
    '',
  ].join('\n');
}

export const fillSite = (html: string, site: string) => html.replaceAll('%SITE_URL%', site);

export function sitePlugin(site: string): Plugin {
  let outDir = 'dist';
  return {
    name: 'round-nine-site',
    configResolved(c) {
      outDir = c.build.outDir;
    },
    transformIndexHtml: (html) => fillSite(html, site),
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(site) });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(site, today) });
    },
    closeBundle() {
      // Static pages copied from public/ get the same URL.
      for (const f of readdirSync(outDir).filter((n) => n.endsWith('.html'))) {
        const p = join(outDir, f);
        writeFileSync(p, fillSite(readFileSync(p, 'utf8'), site));
      }
    },
  };
}
