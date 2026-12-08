// Event wiring shared by several screens.
import { dateKey } from '../core/rng';
import { t, type Lang } from '../core/messages';
import { applyLang, ensureLocale } from './lang';
import { track } from '../analytics';
import { app, params } from './dom';
import { S } from '../state';

export function today(): string {
  return params.get('day') ?? dateKey();
}

/** Switches language, remembers it, and moves the URL to that locale so a reload or a copied link keeps it. */
export async function switchLang(l: Lang) {
  await ensureLocale(l);
  applyLang(l);
  document.title = t('docTitle');
  const rest = location.pathname.replace(/^\/(en|zh|fr|es)(?=\/|$)/, '') || '/';
  const q = new URLSearchParams(location.search);
  q.delete('lang');
  const qs = q.toString();
  history.replaceState(null, '', `${l === 'en' ? '' : `/${l}`}${rest === '/' && l !== 'en' ? '/' : rest}${qs ? `?${qs}` : ''}`);
  S.rerender();
}

export function bindLang() {
  app.querySelectorAll<HTMLSelectElement>('select[data-lang]').forEach((sel) =>
    sel.addEventListener('change', () => switchLang(sel.value as Lang)),
  );
}

export function bindFooter() {
  app.querySelectorAll<HTMLAnchorElement>('[data-track]').forEach((a) => a.addEventListener('click', () => track(a.dataset.track!)));
}

