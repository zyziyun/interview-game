// Home: the calendar invite, rules, streak, endings found, and the two ways to start.
import {
  decodeChallenge,
} from '../engine';
import { ENDINGS } from '../content';
import { dailyNumber } from '../rng';
import { getLang, t, tl } from '../i18n';
import { isNewPlayer, liveStreak } from '../progress';
import { rachelSvg } from '../avatar';
import { app, emph, esc, focusScreen, params } from '../ui/dom';
import { clearTimers, clock } from '../ui/timers';
import { endingsShelf, footerLinks, langToggle } from '../ui/hud';
import { S } from '../state';
import { newThisWeek } from '../engine';
import { start } from './round';
import { result } from './result';
import { bindFooter, bindLang, today } from '../ui/bind';

export function home() {
  clearTimers();
  S.run = null;
  S.rerender = home;
  const day = today();
  const fresh = newThisWeek(day);
  const streak = liveStreak(S.progress, day);
  const doneToday = S.progress.daily?.day === day;
  const ch = params.get('c') ? decodeChallenge(params.get('c')!) : null;
  app.innerHTML = `<main class="screen home">
    <div class="topbar"><span class="brand"><span class="nine">9</span>${t('title')}</span>${langToggle()}</div>
    ${
      ch
        ? `<div class="challenge" data-testid="challenge"><b>${esc(tl(ENDINGS[ch.ending].friend))}</b>${getLang() === 'zh' ? '' : ' '}${
            ch.mode === 'endless' ? `${ch.num} ${t('rounds')} · ` : ''
          }${t('vibes')} ${ch.vibes} · ${t('sanity')} ${ch.sanity}${getLang() === 'zh' ? '。' : '. '}${t('challengeTail')}</div>`
        : ''
    }
    <section class="invite" aria-label="${t('inviteTitle')}">
      <div class="invite-strip"></div>
      <div class="invite-body">
        <div class="invite-head"><h1>${t('title')}</h1><div class="invite-face">${rachelSvg('neutral', 72)}</div></div>
        <p class="tagline">${t('tagline')}</p>
        <ul class="invite-meta">
          <li>${t('inviteWhen')} · ${t('daily_n')} #${dailyNumber(day)}</li>
          <li>${t('inviteOrg')}</li>
          <li>${t('invitePanel')}</li>
          <li>${t('candidate')}</li>
          ${fresh ? `<li class="fresh" data-testid="new-this-week">${t('newThisWeek').replace('{n}', String(fresh))}</li>` : ''}
        </ul>
      </div>
    </section>
    <ul class="how">
      ${(['how1', 'how2', 'how3', 'how4'] as const).map((k) => `<li>${emph(t(k))}</li>`).join('')}
    </ul>
    ${
      isNewPlayer(S.progress)
        ? `<p class="stats-row first" data-testid="first-time">${t('firstTime')}</p>`
        : `<div class="stats-row">
      <span>${t('streak')} <b data-testid="streak">${streak}</b> ${t('days')}</span>
      <span>${t('best')} <b>${S.progress.bestEndless}</b> ${t('rounds')}</span>
    </div>
    ${endingsShelf(S.progress)}`
    }
    <div class="cta">
      <button class="btn primary" id="daily" data-testid="daily">${doneToday ? t('dailyDone') : t('daily')} · #${dailyNumber(day)}</button>
      <button class="btn ghost" id="endless" data-testid="endless">${t('endless')}</button>
    </div>
    <footer class="foot">${footerLinks()}<p>${t('fiction')}</p></footer>
  </main>`;
  bindLang();
  focusScreen();
  bindFooter();
  app.querySelector('#daily')!.addEventListener('click', () => {
    if (doneToday && S.progress.daily) {
      S.run = S.progress.daily.run;
      clock.ms = S.progress.daily.ms;
      result(true);
      return;
    }
    start('daily');
  });
  app.querySelector('#endless')!.addEventListener('click', () => start('endless'));
}

