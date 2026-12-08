// Round nine survived: pick an offer or decline them all.
import {
  chooseOffer,
  offerRisk,
} from '../engine';
import { OFFERS, type OfferId } from '../content';
import { RISK } from '../lines';
import { t, tl } from '../i18n';
import { track } from '../analytics';
import { app, esc, focusScreen } from '../ui/dom';
import { clearTimers } from '../ui/timers';
import { meters } from '../ui/hud';
import { S } from '../state';
import { result } from './result';
import { bindLang } from '../ui/bind';

export function offers() {
  clearTimers();
  S.rerender = offers;
  app.innerHTML = `<main class="screen offers" data-testid="offers">
    ${meters(S.run)}
    <h2 class="offers-title">${t('offersTitle')}</h2>
    <p class="swipe-hint" aria-hidden="true">${t('swipe')} →</p>
    <div class="offer-list">
      ${S.run!.offers
        .map((id) => {
          const o = OFFERS.find((x) => x.id === id)!;
          return `<article class="offer">
            <h3>${esc(tl(o.company))}</h3>
            <ul>${o.lines.map((l) => `<li>${esc(tl(l))}</li>`).join('')}</ul>
            <p class="offer-cost">${o.v ? `${o.v > 0 ? '+' : ''}${o.v} ${t('vibes')}` : ''}${o.v && o.s ? ' · ' : ''}${o.s ? `${o.s > 0 ? '+' : ''}${o.s} ${t('sanity')}` : ''}</p>
            <p class="risk risk-${offerRisk(o.id)}">${esc(tl(RISK[offerRisk(o.id)]))}</p>
            <button class="btn primary small" data-offer="${o.id}" data-testid="accept">${t('accept')}</button>
          </article>`;
        })
        .join('')}
    </div>
    <div class="cta"><button class="btn ghost" data-offer="decline" data-testid="decline"><span>${t('declineAll')} · <span class="nowrap">+8 ${t('sanity')}</span></span></button></div>
  </main>`;
  bindLang();
  focusScreen();
  app.querySelectorAll<HTMLButtonElement>('[data-offer]').forEach((b) =>
    b.addEventListener('click', () => {
      S.run = chooseOffer(S.run!, b.dataset.offer as OfferId | 'decline');
      track('offer', { offer: b.dataset.offer! });
      result(false);
    }),
  );
}

