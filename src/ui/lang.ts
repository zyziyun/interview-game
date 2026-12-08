// Picks the language for the web shell: URL path or ?lang first, so a link from a channel lands right,
import { HREFLANG } from '../core/seo';
// then the saved choice, then the browser's languages, then English.
import { LANGS, setLang, type Lang } from '../core/messages';
import { loadLocale, type LocaleFile } from '../core/strings';

const STORE = 'rn.lang';

const isLang = (v: string | null | undefined): v is Lang => !!v && (LANGS as readonly string[]).includes(v);

/** The locale a URL asks for, if any: /zh/, /fr, ?lang=es. */
export function langFromUrl(loc: Pick<Location, 'pathname' | 'search'>): Lang | null {
  const seg = loc.pathname.split('/')[1]?.toLowerCase();
  if (isLang(seg)) return seg;
  const q = new URLSearchParams(loc.search).get('lang');
  return isLang(q) ? q : null;
}

/** First supported language in a browser's preference list, or English. */
export function langFromBrowser(prefs: readonly string[]): Lang {
  for (const p of prefs) {
    const base = p.toLowerCase().split('-')[0];
    if (isLang(base)) return base;
  }
  return 'en';
}

export function detectLang(): Lang {
  const fromUrl = langFromUrl(location);
  if (fromUrl) return fromUrl;
  try {
    const saved = localStorage.getItem(STORE);
    if (isLang(saved)) return saved;
  } catch {
    /* storage blocked */
  }
  return langFromBrowser(navigator.languages?.length ? navigator.languages : [navigator.language ?? 'en']);
}

export function applyLang(l: Lang, persist = true) {
  setLang(l);
  document.documentElement.lang = HREFLANG[l];
  if (!persist) return;
  try {
    localStorage.setItem(STORE, l);
  } catch {
    /* storage blocked */
  }
}

// fr and es ship as separate chunks, fetched only for players who use them.
const LOCALES = import.meta.glob<LocaleFile>('../core/locales/*.json', { import: 'default' });
const loaded = new Set<Lang>(['en', 'zh']);

/** Loads a locale's strings once. English stays the fallback if the file cannot load. */
export async function ensureLocale(l: Lang): Promise<void> {
  if (loaded.has(l) || (l !== 'fr' && l !== 'es')) return;
  const get = LOCALES[`../core/locales/${l}.json`];
  if (!get) return;
  try {
    loadLocale(l, await get());
    loaded.add(l);
  } catch {
    /* offline: English fallback */
  }
}
