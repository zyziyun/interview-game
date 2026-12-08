// Inbox rounds: three lanes of falling email, then the damage report.
import {
  createDodge,
  currentSpec,
  finishDodge,
  moveLane,
  setLane,
  stepDodge,
  LANES,
  PLAYER_Y,
  type DodgeState,
  type RunState,
} from '../engine';
import { EMAILS } from '../content';
import { INBOX_LINES, INBOX_HIT_LINE } from '../lines';
import { makeRng } from '../rng';
import { t, tl } from '../i18n';
import { youSvg } from '../avatar';
import { track } from '../analytics';
import { app, esc, FAST, focusScreen } from '../ui/dom';
import { clearTimers, later, loop } from '../ui/timers';
import { deltaChips, meters } from '../ui/hud';
import { S } from '../state';
import { bindNext, next, nextRow } from './round';
import { bindLang } from '../ui/bind';

export function dodge() {
  clearTimers();
  S.rerender = () => {};
  const spec = currentSpec(S.run!);
  if (spec.kind !== 'dodge') return;
  let d: DodgeState = createDodge(`${S.run!.seed}:dodge:${S.run!.round}`, spec.level + (S.run!.mode === 'endless' ? Math.floor(S.run!.round / 9) : 0), FAST);
  app.innerHTML = `<main class="screen dodge" data-testid="dodge">
    ${meters(S.run)}
    <div class="dodge-head"><span>📥 ${t('inbox')}</span><span class="dodge-time" id="dtime"></span><span class="dodge-score" id="dscore">💢 0 · ✅ 0</span></div>
    <section class="field" id="field" aria-label="${t('inboxHint')}">
      ${Array.from({ length: LANES }, (_, i) => `<div class="lane" style="left:${(i * 100) / LANES}%"></div>`).join('')}
      <div class="player" id="player">${youSvg(58)}</div>
      <div class="flash" id="flash"></div>
      <div class="toast" id="toast" role="status"></div>
    </section>
    <div class="pad">
      <button class="btn pad-btn" id="left" aria-label="${t('left')}" data-testid="left">◀</button>
      <button class="btn pad-btn" id="right" aria-label="${t('right')}" data-testid="right">▶</button>
    </div>
  </main>`;
  app.querySelectorAll('.lang-btn').forEach((b) => ((b as HTMLButtonElement).disabled = true));
  focusScreen();
  const field = app.querySelector<HTMLElement>('#field')!;
  const player = app.querySelector<HTMLElement>('#player')!;
  const dtime = app.querySelector<HTMLElement>('#dtime')!;
  const dscore = app.querySelector<HTMLElement>('#dscore')!;
  const flash = app.querySelector<HTMLElement>('#flash')!;
  const nodes = new Map<number, HTMLElement>();
  const move = (dir: -1 | 1) => (d = moveLane(d, dir));
  app.querySelector('#left')!.addEventListener('pointerdown', (e) => (e.preventDefault(), move(-1)));
  app.querySelector('#right')!.addEventListener('pointerdown', (e) => (e.preventDefault(), move(1)));
  field.addEventListener('pointerdown', (e) => {
    const r = field.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    // Tap a lane to jump straight there.
    d = setLane(d, Math.floor(x * LANES));
  });
  window.onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a') move(-1);
    if (e.key === 'ArrowRight' || e.key === 'd') move(1);
  };
  let lastHits = 0;
  let lastCaught = 0;
  let lastFakes = 0;
  const toast = app.querySelector<HTMLElement>('#toast')!;
  loop((dt) => {
    d = stepDodge(d, dt);
    const laneW = 100 / LANES;
    player.style.left = `${d.lane * laneW + laneW / 2}%`;
    player.style.top = `${PLAYER_Y * 100}%`;
    const live = new Set<number>();
    for (const it of d.items) {
      live.add(it.id);
      let el = nodes.get(it.id);
      if (!el) {
        el = document.createElement('div');
        el.className = `mail ${it.kind}`;
        const ico = it.kind === 'bad' ? '✉️' : '⭐'; // fakes wear a star too; the clip gives them away
        const clip = it.kind === 'fake' ? '<span class="clip" aria-hidden="true">📎 0 KB</span>' : '';
        el.innerHTML = `<span class="mail-ico">${ico}</span><span>${esc(tl(EMAILS[it.email].text))}${clip}</span>`;
        el.style.left = `${it.lane * laneW + laneW / 2}%`;
        field.appendChild(el);
        nodes.set(it.id, el);
      }
      el.style.top = `${it.y * 100}%`;
    }
    for (const [id, el] of nodes) {
      if (!live.has(id)) {
        el.remove();
        nodes.delete(id);
      }
    }
    if (d.hits > lastHits) {
      lastHits = d.hits;
      flash.className = 'flash';
      void flash.offsetWidth;
      flash.className = 'flash hit';
      player.innerHTML = youSvg(58, true);
      field.classList.remove('shake');
      void field.offsetWidth;
      field.classList.add('shake');
      later(() => (player.innerHTML = youSvg(58)), 350);
      navigator.vibrate?.(40);
    }
    if (d.fakes > lastFakes) {
      lastFakes = d.fakes;
      toast.textContent = t('fake');
      toast.className = 'toast';
      void toast.offsetWidth;
      toast.className = 'toast show';
    }
    if (d.caught > lastCaught) {
      lastCaught = d.caught;
      flash.className = 'flash';
      void flash.offsetWidth;
      flash.className = 'flash good';
    }
    dscore.textContent = `💢 ${d.hits} · ⭐ ${d.caught}`;
    dtime.textContent = `${Math.max(0, Math.ceil((d.duration - d.t) / 1000))}s`;
    if (d.over) {
      const before = S.run!;
      S.run = finishDodge(S.run!, d.hits, d.caught);
      track('dodge', { hits: d.hits, caught: d.caught });
      dodgeDone(before, d.hits, d.caught, d.fakes, d.lastHit);
      return false;
    }
    return true;
  });
}

export function dodgeDone(before: RunState, hits: number, caught: number, fakes: number, lastHit: number) {
  clearTimers();
  S.rerender = () => dodgeDone(before, hits, caught, fakes, lastHit);
  const h = S.run!.history[S.run!.history.length - 1];
  const hud = meters({ ...S.run!, round: before.round });
  const band = hits === 0 ? 'clean' : hits <= 2 ? 'some' : 'bad';
  const line = makeRng(`${S.run!.seed}:inboxline:${before.round}`).pick(INBOX_LINES[band]);
  const hitLine = lastHit >= 0 ? tl(INBOX_HIT_LINE).replace('{e}', tl(EMAILS[lastHit].text)) : '';
  app.innerHTML = `<main class="screen reaction" data-testid="dodge-done">
    ${hud}
    <section class="call">
      <div class="tile" data-slot="inbox">${youSvg(84, hits > 2)}<span class="nametag">Emily · ${t('inbox')}</span></div>
      <p class="bubble reply">${esc(tl(line))}</p>
      ${hitLine ? `<p class="you-said">${esc(hitLine)}</p>` : ''}
      <p class="you-said">💢 ${hits}${fakes ? ` · ${t('fake')} ${fakes}` : ''} · ⭐ ${caught}</p>
      ${deltaChips(h.dv, h.ds)}
    </section>
    ${nextRow()}
  </main>`;
  bindLang();
  focusScreen();
  bindNext();
  later(next, FAST ? 400 : 5000);
}

