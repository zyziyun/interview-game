// The interview itself: round intro, the timed question, and Rachel's reaction.
import {
  answer,
  createRun,
  currentSpec,
  questionById,
  corporateIndex,
  questionTime,
  totalRounds,
  calibrationHint,
  type RunState,
} from '../engine';
import { SLOT_INVITES, SLOT_TITLES, TIMEOUT_REACTIONS } from '../content';
import { HINTS } from '../lines';
import { makeRng } from '../rng';
import { roundLabel, t, tl } from '../i18n';
import { rachelSvg, type Mood } from '../avatar';
import { track } from '../analytics';
import { app, colon, esc, FAST, focusScreen, params } from '../ui/dom';
import { cancelLater, clearTimers, clock, later, loop, stopLoop } from '../ui/timers';
import { deltaChips, meters } from '../ui/hud';
import { S } from '../state';
import { isNewQuestion } from '../engine';
import { home } from './home';
import { dodge } from './dodge';
import { offers } from './offers';
import { result } from './result';
import { bindLang, today } from '../ui/bind';

export function start(mode: 'daily' | 'endless') {
  const day = today();
  const seed = params.get('seed') ?? (mode === 'daily' ? `daily:${day}` : `endless:${Date.now()}:${Math.random()}`);
  S.run = createRun(mode, seed, mode === 'daily' ? day : undefined);
  clock.ms = 0;
  track('start', { mode });
  roundIntro();
}

export function next() {
  if (!S.run) return home();
  if (S.run.phase === 'done') return result(false);
  if (S.run.phase === 'offer') return offers();
  roundIntro();
}

export function roundIntro() {
  clearTimers();
  S.rerender = roundIntro;
  const spec = currentSpec(S.run!);
  const title = spec.kind === 'dodge' ? t('inbox') : tl(SLOT_TITLES[questionById(spec.qid).slot]);
  const slot = spec.kind === 'question' ? questionById(spec.qid).slot : null;
  const sub = spec.kind === 'dodge' ? t('inboxRound') : `${t('invitedBy')}${colon()}${tl(SLOT_INVITES[slot!])}`;
  const hint = slot === 'final' ? tl(HINTS[calibrationHint(S.run!.vibes, S.run!.sanity)]) : '';
  app.innerHTML = `<main class="screen intro" data-testid="intro">
    ${meters(S.run)}
    <section class="intro-card" aria-live="polite">
      <p class="intro-round">${esc(roundLabel(S.run!.round, totalRounds(S.run!)))}</p>
      <p class="intro-sub">${esc(sub)}</p>
      <h2>${spec.kind === 'dodge' ? '📥 ' : 'Rachel · '}${esc(title)}</h2>
      ${hint ? `<p class="intro-hint rachel-hint" data-testid="hint">Rachel${colon()}${esc(hint)}</p>` : ''}
      ${spec.kind === 'dodge' ? `<p class="intro-hint">${t('inboxHint')}</p>` : `<p class="joining"><span></span><span></span><span></span> ${t('joining')}</p>`}
    </section>
    <div class="cta"><button class="btn primary" id="go" data-testid="go">${t('tapToContinue')}</button></div>
  </main>`;
  bindLang();
  focusScreen();
  const go = () => (spec.kind === 'dodge' ? dodge() : question());
  app.querySelector('#go')!.addEventListener('click', go);
  later(go, FAST ? 300 : spec.kind === 'dodge' ? 2600 : hint ? 4000 : 1500);
}

export function question() {
  clearTimers();
  S.rerender = () => {}; // language switch is disabled mid-question to keep the timer honest
  const spec = currentSpec(S.run!);
  if (spec.kind !== 'question') return;
  const q = questionById(spec.qid);
  const limit = questionTime(S.run!);
  app.innerHTML = `<main class="screen question" data-testid="question" data-qid="${q.id}">
    ${meters(S.run)}
    <section class="call">
      <div class="tile" data-slot="${q.slot}">
        ${isNewQuestion(q, today()) ? `<span class="new-tag" data-testid="new-tag">${t('newTag')}</span>` : ''}
        ${rachelSvg('talking', 84)}
        <span class="nametag">Rachel · ${esc(tl(SLOT_TITLES[q.slot]))}</span>
      </div>
      <p class="bubble" aria-live="polite">${esc(tl(q.q))}</p>
    </section>
    <div class="timer" role="timer" aria-label="timer"><i id="tbar"></i></div>
    <div class="answers">
      ${q.opts.map((op, i) => `<button class="btn answer" data-i="${i}" data-testid="answer"><kbd class="key" aria-hidden="true">${i + 1}</kbd><span>${esc(tl(op.a))}</span></button>`).join('')}
    </div>
  </main>`;
  app.querySelectorAll('.lang-btn').forEach((b) => ((b as HTMLButtonElement).disabled = true));
  focusScreen();
  const bar = app.querySelector<HTMLElement>('#tbar')!;
  let elapsed = 0;
  let doneQ = false;
  const pick = (i: number) => {
    if (doneQ) return;
    doneQ = true;
    stopLoop();
    const before = S.run!;
    S.run = answer(S.run!, i, elapsed);
    track('answer', { q: q.id, choice: i });
    reaction(before, q.id, i);
  };
  app.querySelectorAll<HTMLButtonElement>('.answer').forEach((b) => b.addEventListener('click', () => pick(Number(b.dataset.i))));
  window.onkeydown = (e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= q.opts.length) pick(n - 1);
  };
  loop((dt) => {
    elapsed += dt;
    const left = Math.max(0, 1 - elapsed / limit);
    bar.style.transform = `scaleX(${left})`;
    bar.classList.toggle('hurry', left < 0.3);
    if (elapsed >= limit) {
      pick(-1);
      return false;
    }
    return true;
  });
}

export function reaction(before: RunState, qid: string, choice: number) {
  clearTimers();
  S.rerender = () => reaction(before, qid, choice);
  const q = questionById(qid);
  const h = S.run!.history[S.run!.history.length - 1];
  const said = choice >= 0 ? tl(q.opts[choice].a) : `${t('timeout')} ${t('rachelHeard')} ${tl(q.opts[corporateIndex(q)].a)}`;
  const reply = choice >= 0 ? tl(q.opts[choice].r) : tl(makeRng(`${S.run!.seed}:to:${S.run!.round}`).pick(TIMEOUT_REACTIONS));
  const mood: Mood = h.dv >= 8 ? 'pleased' : h.dv < 0 ? 'unimpressed' : 'neutral';
  const hud = meters({ ...S.run!, round: before.round });
  app.innerHTML = `<main class="screen reaction" data-testid="reaction">
    ${hud}
    <section class="call">
      <div class="tile" data-slot="${q.slot}">${rachelSvg(mood, 84)}<span class="nametag">Rachel · ${esc(tl(SLOT_TITLES[q.slot]))}</span></div>
      <p class="you-said"><b>${t('youSaid')}</b>${colon()}${esc(said)}</p>
      <p class="bubble reply" aria-live="polite">${esc(reply)}</p>
      ${deltaChips(h.dv, h.ds, choice >= 0 && h.dv !== q.opts[choice].v)}
    </section>
    ${nextRow()}
  </main>`;
  bindLang();
  focusScreen();
  bindNext();
  window.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') next();
  };
  later(next, FAST ? 400 : 6500);
}

/** Continue button plus a pause for the auto-advance, so nobody is rushed past a punchline. */
export function nextRow(): string {
  return `<div class="cta next-row"><button class="btn ghost" id="pause" data-testid="pause" aria-pressed="false">${t('pause')}</button><button class="btn primary" id="next" data-testid="next">${t('tapToContinue')}</button></div>`;
}

export function bindNext() {
  app.querySelector('#next')!.addEventListener('click', next);
  const pause = app.querySelector<HTMLButtonElement>('#pause')!;
  pause.addEventListener('click', () => {
    cancelLater();
    pause.textContent = t('paused');
    pause.setAttribute('aria-pressed', 'true');
    pause.disabled = true;
  });
}

