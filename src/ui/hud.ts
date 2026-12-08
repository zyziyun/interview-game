// Pieces of screen chrome: language switch, meters, delta chips, footer, endings shelf.
import { totalRounds, VIBES_PASS, SANITY_FLOOR, type RunState } from '../core/engine';
import { ENDINGS } from '../core/content';
import { getLang, LANGS, roundLabel, t, tl, type Lang } from '../core/messages';
import { CONFIG, isSet } from '../config';
import type { Progress } from '../core/progress';
import { ICON } from './icons';
import { esc } from './dom';

const LANG_LABEL: Record<Lang, string> = { en: 'EN', zh: '中文', fr: 'FR', es: 'ES' };
const LANG_NAME: Record<Lang, string> = { en: 'English', zh: '中文', fr: 'Français', es: 'Español' };

/** Language switcher on every screen. A native select keeps it one thumb-sized control for four languages. */
export function langToggle(): string {
  const l = getLang();
  return `<label class="lang"><span class="sr-only">${t('language')}</span><select data-lang data-testid="lang" aria-label="${t('language')}">${LANGS.map(
    (x) => `<option value="${x}"${x === l ? ' selected' : ''} lang="${x}" label="${LANG_LABEL[x]}">${LANG_NAME[x]}</option>`,
  ).join('')}</select></label>`;
}

export function meters(st: RunState | null): string {
  if (!st) return '';
  const total = totalRounds(st);
  return `<header class="hud">
    <div class="hud-top"><span class="round-pill">${esc(roundLabel(st.round, total))}</span>${langToggle()}</div>
    <div class="meters">
      <div class="meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${st.vibes}" aria-label="${t('vibes')}"><span>${t('vibes')}</span><div class="bar"><i class="v" style="width:${st.vibes}%"></i><em class="tick" style="left:${VIBES_PASS}%" title="${t('tickVibes')}"></em></div><b>${st.vibes}</b></div>
      <div class="meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${st.sanity}" aria-label="${t('sanity')}"><span>${t('sanity')}</span><div class="bar"><i class="s${st.sanity < SANITY_FLOOR ? ' low' : ''}" style="width:${st.sanity}%"></i><em class="tick" style="left:${SANITY_FLOOR}%" title="${t('tickSanity')}"></em></div><b>${st.sanity}</b></div>
    </div>
  </header>`;
}

export function deltaChips(dv: number, ds: number, quick = false): string {
  const chip = (n: number, name: string, cls: string) =>
    n === 0 ? '' : `<span class="chip ${cls} ${n > 0 ? 'up' : 'down'}">${n > 0 ? '+' : ''}${n} ${name}</span>`;
  return `<div class="chips">${chip(dv, t('vibes'), 'cv')}${chip(ds, t('sanity'), 'cs')}${quick ? `<span class="chip quick">${ICON.bolt} ${t('quick')}</span>` : ''}</div>`;
}

/** The endings collection: found ones are stamped, the rest stay sealed. */
export function endingsShelf(progress: Progress): string {
  const all = Object.values(ENDINGS);
  const found = new Set(progress.endings);
  return `<section class="shelf" aria-label="${t('endingsFound')}">
    <h2>${t('endingsFound')} <b data-testid="endings-count">${found.size}/${all.length}</b></h2>
    <ul>${all.map((e) => (found.has(e.id) ? `<li class="got ${e.tone}">${esc(tl(e.title))}</li>` : `<li class="sealed">${t('sealed')}</li>`)).join('')}</ul>
  </section>`;
}

/** Channels, tip and privacy. Owner links stay hidden until config.ts has real ones. */
export function footerLinks(): string {
  const links: string[] = [];
  const ch = CONFIG.channels;
  const chanLinks = [
    ['X', ch.x],
    ['小红书', ch.xiaohongshu],
    ['YouTube', ch.youtube],
  ].filter(([, u]) => isSet(u));
  if (chanLinks.length)
    links.push(`<span>${t('watch')}: ${chanLinks.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener" data-track="channel">${n}</a>`).join(' · ')}</span>`);
  if (isSet(CONFIG.paypalUrl)) links.push(`<a href="${esc(CONFIG.paypalUrl)}" target="_blank" rel="noopener" data-track="tip">${t('tip')}</a>`);
  links.push(`<a href="/privacy.html">${t('privacy')}</a>`);
  return `<nav class="links">${links.join('<span class="dot">·</span>')}</nav>`;
}

/** Moves the meters from the values they were rendered with to the run's current values, so the change is visible. */
export function animateMeters(st: RunState) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const set = (cls: string, v: number) => {
        const bar = document.querySelector<HTMLElement>(`.bar i.${cls}`);
        const meter = bar?.closest<HTMLElement>('.meter');
        if (!bar || !meter) return;
        bar.style.width = `${v}%`;
        meter.setAttribute('aria-valuenow', String(v));
        meter.querySelector('b')!.textContent = String(v);
      };
      set('v', st.vibes);
      set('s', st.sanity);
    }),
  );
}
