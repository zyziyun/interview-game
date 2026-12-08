// Daily smoke test of production: the page, the SEO files and the JS bundle all answer.
import { CONFIG } from '../src/config';

const site = CONFIG.siteUrl;
const must = async (path: string, expect: string) => {
  const res = await fetch(site + path);
  const body = await res.text();
  if (!res.ok || !body.includes(expect)) throw new Error(`${path}: ${res.status}, missing "${expect}"`);
  return body;
};

const html = await must('/', '<div id="app">');
await must('/robots.txt', `${site}/sitemap.xml`);
await must('/sitemap.xml', `<loc>${site}/</loc>`);
await must('/privacy.html', 'Privacy');
// Every locale page is served with its own lang, canonical and hreflang set.
for (const [path, lang] of [['/zh/', 'zh-CN'], ['/fr/', 'fr'], ['/es/', 'es']]) {
  const page = await must(path, `<html lang="${lang}">`);
  if (!page.includes(`rel="canonical" href="${site}${path}"`) || !page.includes('hreflang="x-default"')) throw new Error(`${path}: canonical or hreflang missing`);
}
const js = html.match(/assets\/index-[\w-]+\.js/)?.[0];
if (!js) throw new Error('no bundle in index.html');
await must(`/${js}`, 'Rachel');
console.log(`live ok: ${site} ${js}`);
