import './style.css';
import {
  answer,
  chooseOffer,
  createDodge,
  createRun,
  currentSpec,
  decodeChallenge,
  encodeChallenge,
  finishDodge,
  moveLane,
  setLane,
  questionById,
  corporateIndex,
  questionTime,
  roundsSurvived,
  stepDodge,
  totalRounds,
  endingOf,
  bestMoment,
  LANES,
  PLAYER_Y,
  VIBES_PASS,
  SANITY_FLOOR,
  offerRisk,
  calibrationHint,
  type DodgeState,
  type RunState,
} from './engine';
import { EMAILS, ENDINGS, OFFERS, SLOT_INVITES, SLOT_TITLES, TIMEOUT_REACTIONS, type OfferId } from './content';
import { HINTS, RISK, INBOX_LINES, INBOX_HIT_LINE } from './lines';
import { dateKey, dailyNumber, makeRng } from './rng';
import { detectLang, getLang, roundLabel, setLang, t, tl, type Lang } from './i18n';
import { liveStreak, loadProgress, recordDaily, recordEndless, saveProgress, trail, type Progress } from './progress';
import { rachelSvg, youSvg, type Mood } from './avatar';
import { drawCard, cardBlob, loadRachel } from './card';
import { CONFIG, isSet } from './config';
import { initAnalytics, track } from './analytics';

const params = new URLSearchParams(location.search);
const FAST = params.get('fast') === '1';
const app = document.getElementById('app')!;

let progress: Progress = loadProgress();
let run: RunState | null = null;
let runMs = 0; // play time, only counted while the tab is visible
let raf = 0;
interface Pending {
  id: number;
  fn: () => void;
  due: number;
  left: number;
}
let pending: Pending[] = [];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function clearTimers() {
  cancelAnimationFrame(raf);
  pending.forEach((p) => clearTimeout(p.id));
  pending = [];
  window.onkeydown = null;
  // Every screen starts at the top, so the stamp and the question are never cut off.
  window.scrollTo(0, 0);
}

function later(fn: () => void, ms: number) {
  const p: Pending = { id: 0, fn, due: performance.now() + ms, left: ms };
  p.id = window.setTimeout(() => {
    pending = pending.filter((x) => x !== p);
    fn();
  }, ms);
  pending.push(p);
}

// Auto-advance timers pause while the tab is hidden, so nobody misses a punchline.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    for (const p of pending) {
      clearTimeout(p.id);
      p.left = Math.max(0, p.due - performance.now());
    }
  } else {
    const resume = pending;
    pending = [];
    for (const p of resume) later(p.fn, p.left);
  }
});

/** Move focus to the new screen so screen readers announce it. */
function focusScreen() {
  const main = app.querySelector<HTMLElement>('main');
  if (!main) return;
  main.tabIndex = -1;
  main.focus({ preventScroll: true });
}

function today(): string {
  return params.get('day') ?? dateKey();
}

function langToggle(): string {
  const l = getLang();
  return `<div class="lang" role="group" aria-label="Language">
    <button class="lang-btn${l === 'en' ? ' on' : ''}" data-lang="en" aria-pressed="${l === 'en'}">EN</button>
    <button class="lang-btn${l === 'zh' ? ' on' : ''}" data-lang="zh" aria-pressed="${l === 'zh'}">中文</button>
  </div>`;
}

let rerender: () => void = () => {};

function bindLang() {
  app.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      setLang(b.dataset.lang as Lang);
      document.title = `${t('title')} · ${getLang() === 'zh' ? '面试求生小游戏' : 'the interview survival game'}`;
      rerender();
    }),
  );
}

function meters(): string {
  if (!run) return '';
  const total = totalRounds(run);
  return `<header class="hud">
    <div class="hud-top"><span class="round-pill">${esc(roundLabel(run.round, total))}</span>${langToggle()}</div>
    <div class="meters">
      <div class="meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${run.vibes}" aria-label="${t('vibes')}"><span>${t('vibes')}</span><div class="bar"><i class="v" style="width:${run.vibes}%"></i><em class="tick" style="left:${VIBES_PASS}%" title="${t('tickVibes')}"></em></div><b>${run.vibes}</b></div>
      <div class="meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${run.sanity}" aria-label="${t('sanity')}"><span>${t('sanity')}</span><div class="bar"><i class="s${run.sanity < SANITY_FLOOR ? ' low' : ''}" style="width:${run.sanity}%"></i><em class="tick" style="left:${SANITY_FLOOR}%" title="${t('tickSanity')}"></em></div><b>${run.sanity}</b></div>
    </div>
  </header>`;
}

/** Full-width colon with no space in 中文, colon plus space in English. */
const colon = () => (getLang() === 'zh' ? '：' : ': ');

// ---------- Home ----------

function home() {
  clearTimers();
  run = null;
  rerender = home;
  const day = today();
  const streak = liveStreak(progress, day);
  const doneToday = progress.daily?.day === day;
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
        <div class="invite-face">${rachelSvg('neutral', 72)}</div>
        <h1>${t('title')}</h1>
        <p class="tagline">${t('tagline')}</p>
        <ul class="invite-meta">
          <li>📅 ${t('inviteWhen')} · ${t('daily_n')} #${dailyNumber(day)}</li>
          <li>👤 ${t('inviteOrg')}</li>
          <li>👥 ${t('invitePanel')}</li>
          <li>🧑‍💻 ${t('candidate')}</li>
        </ul>
      </div>
    </section>
    <ul class="how">
      <li>${t('how1')}</li><li>${t('how2')}</li><li>${t('how3')}</li><li>${t('how4')}</li>
    </ul>
    <div class="stats-row">
      <span>🔥 ${t('streak')} <b data-testid="streak">${streak}</b> ${t('days')}</span>
      <span>♾️ ${t('best')} <b>${progress.bestEndless}</b> ${t('rounds')}</span>
    </div>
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
    if (doneToday && progress.daily) {
      run = progress.daily.run;
      runMs = progress.daily.ms;
      result(true);
      return;
    }
    start('daily');
  });
  app.querySelector('#endless')!.addEventListener('click', () => start('endless'));
}

function footerLinks(): string {
  const links: string[] = [];
  const ch = CONFIG.channels;
  const chanLinks = [
    ['X', ch.x],
    ['小红书', ch.xiaohongshu],
    ['YouTube', ch.youtube],
  ].filter(([, u]) => isSet(u));
  if (chanLinks.length)
    links.push(`<span>${t('watch')}: ${chanLinks.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener" data-track="channel">${n}</a>`).join(' · ')}</span>`);
  if (isSet(CONFIG.paypalUrl)) links.push(`<a href="${esc(CONFIG.paypalUrl)}" target="_blank" rel="noopener" data-track="tip">☕ ${t('tip')}</a>`);
  links.push(`<a href="/privacy.html">${t('privacy')}</a>`);
  return `<nav class="links">${links.join('<span class="dot">·</span>')}</nav>`;
}

function bindFooter() {
  app.querySelectorAll<HTMLAnchorElement>('[data-track]').forEach((a) => a.addEventListener('click', () => track(a.dataset.track!)));
}

// ---------- Run ----------

function start(mode: 'daily' | 'endless') {
  const day = today();
  const seed = params.get('seed') ?? (mode === 'daily' ? `daily:${day}` : `endless:${Date.now()}:${Math.random()}`);
  run = createRun(mode, seed, mode === 'daily' ? day : undefined);
  runMs = 0;
  track('start', { mode });
  roundIntro();
}

function next() {
  if (!run) return home();
  if (run.phase === 'done') return result(false);
  if (run.phase === 'offer') return offers();
  roundIntro();
}

/** rAF loop that only counts time while the tab is visible. */
function loop(fn: (dt: number) => boolean) {
  let last = performance.now();
  const tick = (now: number) => {
    const dt = Math.min(50, now - last);
    last = now;
    runMs += dt;
    if (fn(dt)) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

function roundIntro() {
  clearTimers();
  rerender = roundIntro;
  const spec = currentSpec(run!);
  const title = spec.kind === 'dodge' ? t('inbox') : tl(SLOT_TITLES[questionById(spec.qid).slot]);
  const slot = spec.kind === 'question' ? questionById(spec.qid).slot : null;
  const sub = spec.kind === 'dodge' ? t('inboxRound') : `${t('invitedBy')}${colon()}${tl(SLOT_INVITES[slot!])}`;
  const hint = slot === 'final' ? tl(HINTS[calibrationHint(run!.vibes, run!.sanity)]) : '';
  app.innerHTML = `<main class="screen intro" data-testid="intro">
    ${meters()}
    <section class="intro-card" aria-live="polite">
      <p class="intro-round">${esc(roundLabel(run!.round, totalRounds(run!)))}</p>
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

function question() {
  clearTimers();
  rerender = () => {}; // language switch is disabled mid-question to keep the timer honest
  const spec = currentSpec(run!);
  if (spec.kind !== 'question') return;
  const q = questionById(spec.qid);
  const limit = questionTime(run!);
  app.innerHTML = `<main class="screen question" data-testid="question" data-qid="${q.id}">
    ${meters()}
    <section class="call">
      <div class="tile">
        ${rachelSvg('talking', 84)}
        <span class="nametag">Rachel · ${esc(tl(SLOT_TITLES[q.slot]))}</span>
      </div>
      <p class="bubble" aria-live="polite">${esc(tl(q.q))}</p>
    </section>
    <div class="timer" role="timer" aria-label="timer"><i id="tbar"></i></div>
    <div class="answers">
      ${q.opts.map((op, i) => `<button class="btn answer" data-i="${i}" data-testid="answer">${esc(tl(op.a))}</button>`).join('')}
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
    cancelAnimationFrame(raf);
    const before = run!;
    run = answer(run!, i, elapsed);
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

function deltaChips(dv: number, ds: number, quick = false): string {
  const chip = (n: number, name: string, cls: string) =>
    n === 0 ? '' : `<span class="chip ${cls} ${n > 0 ? 'up' : 'down'}">${n > 0 ? '+' : ''}${n} ${name}</span>`;
  return `<div class="chips">${chip(dv, t('vibes'), 'cv')}${chip(ds, t('sanity'), 'cs')}${quick ? `<span class="chip quick">⚡ ${t('quick')}</span>` : ''}</div>`;
}

function reaction(before: RunState, qid: string, choice: number) {
  clearTimers();
  rerender = () => reaction(before, qid, choice);
  const q = questionById(qid);
  const h = run!.history[run!.history.length - 1];
  const said = choice >= 0 ? tl(q.opts[choice].a) : `${t('timeout')} ${t('rachelHeard')} ${tl(q.opts[corporateIndex(q)].a)}`;
  const reply = choice >= 0 ? tl(q.opts[choice].r) : tl(makeRng(`${run!.seed}:to:${run!.round}`).pick(TIMEOUT_REACTIONS));
  const mood: Mood = h.dv >= 8 ? 'pleased' : h.dv < 0 ? 'unimpressed' : 'neutral';
  const shown = { ...run!, round: before.round };
  const saved = run;
  run = shown;
  const hud = meters();
  run = saved;
  app.innerHTML = `<main class="screen reaction" data-testid="reaction">
    ${hud}
    <section class="call">
      <div class="tile">${rachelSvg(mood, 84)}<span class="nametag">Rachel · ${esc(tl(SLOT_TITLES[q.slot]))}</span></div>
      <p class="you-said"><b>${t('youSaid')}</b>${colon()}${esc(said)}</p>
      <p class="bubble reply" aria-live="polite">${esc(reply)}</p>
      ${deltaChips(h.dv, h.ds, choice >= 0 && h.dv !== q.opts[choice].v)}
    </section>
    <div class="cta"><button class="btn primary" id="next" data-testid="next">${t('tapToContinue')}</button></div>
  </main>`;
  bindLang();
  focusScreen();
  app.querySelector('#next')!.addEventListener('click', next);
  window.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') next();
  };
  later(next, FAST ? 400 : 6500);
}

// ---------- Inbox dodge ----------

function dodge() {
  clearTimers();
  rerender = () => {};
  const spec = currentSpec(run!);
  if (spec.kind !== 'dodge') return;
  let d: DodgeState = createDodge(`${run!.seed}:dodge:${run!.round}`, spec.level + (run!.mode === 'endless' ? Math.floor(run!.round / 9) : 0), FAST);
  app.innerHTML = `<main class="screen dodge" data-testid="dodge">
    ${meters()}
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
        const ico = it.kind === 'good' ? '⭐' : it.kind === 'fake' ? '⭐' : '✉️';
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
      const before = run!;
      run = finishDodge(run!, d.hits, d.caught);
      track('dodge', { hits: d.hits, caught: d.caught });
      dodgeDone(before, d.hits, d.caught, d.fakes, d.lastHit);
      return false;
    }
    return true;
  });
}

function dodgeDone(before: RunState, hits: number, caught: number, fakes: number, lastHit: number) {
  clearTimers();
  rerender = () => dodgeDone(before, hits, caught, fakes, lastHit);
  const h = run!.history[run!.history.length - 1];
  const saved = run;
  run = { ...run!, round: before.round };
  const hud = meters();
  run = saved;
  const band = hits === 0 ? 'clean' : hits <= 2 ? 'some' : 'bad';
  const line = makeRng(`${run!.seed}:inboxline:${before.round}`).pick(INBOX_LINES[band]);
  const hitLine = lastHit >= 0 ? tl(INBOX_HIT_LINE).replace('{e}', tl(EMAILS[lastHit].text)) : '';
  app.innerHTML = `<main class="screen reaction" data-testid="dodge-done">
    ${hud}
    <section class="call">
      <div class="tile">${youSvg(84, hits > 2)}<span class="nametag">Emily · ${t('inbox')}</span></div>
      <p class="bubble reply">${esc(tl(line))}</p>
      ${hitLine ? `<p class="you-said">${esc(hitLine)}</p>` : ''}
      <p class="you-said">💢 ${hits}${fakes ? ` · ${t('fake')} ${fakes}` : ''} · ⭐ ${caught}</p>
      ${deltaChips(h.dv, h.ds)}
    </section>
    <div class="cta"><button class="btn primary" id="next" data-testid="next">${t('tapToContinue')}</button></div>
  </main>`;
  bindLang();
  focusScreen();
  app.querySelector('#next')!.addEventListener('click', next);
  later(next, FAST ? 400 : 5000);
}

// ---------- Offers ----------

function offers() {
  clearTimers();
  rerender = offers;
  app.innerHTML = `<main class="screen offers" data-testid="offers">
    ${meters()}
    <h2 class="offers-title">${t('offersTitle')}</h2>
    <div class="offer-list">
      ${run!.offers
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
    <div class="cta"><button class="btn ghost" data-offer="decline" data-testid="decline">${t('declineAll')} · <span class="nowrap">+8 ${t('sanity')}</span></button></div>
  </main>`;
  bindLang();
  focusScreen();
  app.querySelectorAll<HTMLButtonElement>('[data-offer]').forEach((b) =>
    b.addEventListener('click', () => {
      run = chooseOffer(run!, b.dataset.offer as OfferId | 'decline');
      track('offer', { offer: b.dataset.offer! });
      result(false);
    }),
  );
}

// ---------- Result ----------

function shareUrl(): string {
  const e = run!.ending!;
  const code = encodeChallenge({
    ending: e,
    vibes: run!.vibes,
    sanity: run!.sanity,
    mode: run!.mode,
    num: run!.mode === 'daily' ? dailyNumber(run!.day!) : roundsSurvived(run!),
  });
  return `${CONFIG.siteUrl}/?c=${code}`;
}

function shareText(): string {
  const ending = endingOf(run!)!;
  const head =
    run!.mode === 'daily'
      ? `${t('title')} #${dailyNumber(run!.day!)}${colon()}${tl(ending.title)}`
      : `${t('title')} ${t('endlessLabel')}${colon()}${roundsSurvived(run!)} ${t('rounds')}`;
  return `${head}\n${trail(run!)}\n${t('vibes')} ${run!.vibes} · ${t('sanity')} ${run!.sanity}`;
}

function result(replay: boolean) {
  clearTimers();
  rerender = () => result(true);
  if (!replay) {
    if (run!.mode === 'daily') progress = recordDaily(progress, run!.day!, run!, runMs);
    else progress = recordEndless(progress, roundsSurvived(run!));
    saveProgress(progress);
    track('end', { ending: run!.ending!, mode: run!.mode });
  }
  const ending = endingOf(run!)!;
  const best = bestMoment(run!);
  const bestLine = best ? tl(questionById(best.qid).opts[best.choice].r) : '';
  const head =
    run!.mode === 'daily'
      ? `${t('daily_n')} #${dailyNumber(run!.day!)}`
      : `${t('endlessLabel')} · ${tl(ending.title)}`;
  const stampText = run!.mode === 'endless' ? `${roundsSurvived(run!)} ${t('roundsBig')}` : tl(ending.title);
  app.innerHTML = `<main class="screen result" data-testid="result" data-ending="${ending.id}">
    <div class="topbar"><span class="brand"><span class="nine">9</span>${t('title')}</span>${langToggle()}</div>
    <p class="result-head">${esc(head)}</p>
    <h1 class="stamp ${ending.tone}" data-testid="ending-title">${esc(stampText)}</h1>
    <p class="sr-only">${esc(tl(ending.body))}</p>
    <figure class="card-preview"><img id="cardimg" alt="${esc(`${tl(ending.title)}. ${tl(ending.body)}${best ? ` Rachel: ${bestLine}` : ''}`)}" data-testid="card-img"/></figure>
    <div class="share-grid">
      <button class="btn primary" id="share" data-testid="share">${t('share')}</button>
      <button class="btn ghost" id="save">${t('save')}</button>
      <button class="btn ghost" id="copy" data-testid="copy">${t('copy')}</button>
      <a class="btn ghost" id="postx" target="_blank" rel="noopener">${t('postX')}</a>
    </div>
    <div class="cta row">
      ${run!.mode === 'daily' ? `<button class="btn ghost" id="toendless">${t('playEndless')}</button>` : `<button class="btn ghost" id="again">${t('again')}</button>`}
      <button class="btn ghost" id="home">${t('home')}</button>
    </div>
    ${adSlot()}
    <footer class="foot">${footerLinks()}<p>${t('fiction')}</p></footer>
    <canvas id="card" hidden></canvas>
  </main>`;
  bindLang();
  focusScreen();
  bindFooter();
  fillAd();
  const canvas = app.querySelector<HTMLCanvasElement>('#card')!;
  const img = app.querySelector<HTMLImageElement>('#cardimg')!;
  drawCard(canvas, run!);
  img.src = canvas.toDataURL('image/png');
  // Redraw once Rachel's face has loaded. The first draw keeps the screen instant.
  const shown = run!;
  loadRachel().then((face) => {
    if (run !== shown || !img.isConnected) return;
    drawCard(canvas, shown, face);
    img.src = canvas.toDataURL('image/png');
  });
  const url = shareUrl();
  const text = shareText();
  const fileName = `round-nine-${run!.mode === 'daily' ? dailyNumber(run!.day!) : 'endless'}.png`;
  const x = app.querySelector<HTMLAnchorElement>('#postx')!;
  x.href = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  x.addEventListener('click', () => track('share', { via: 'x' }));
  const save = async () => {
    const blob = await cardBlob(canvas);
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    track('share', { via: 'save' });
  };
  app.querySelector('#save')!.addEventListener('click', save);
  app.querySelector('#share')!.addEventListener('click', async () => {
    const blob = await cardBlob(canvas);
    const file = blob ? new File([blob], fileName, { type: 'image/png' }) : null;
    const data: ShareData = { text: `${text}\n${url}` };
    if (file && navigator.canShare?.({ files: [file] })) data.files = [file];
    if (navigator.share) {
      try {
        await navigator.share(data);
        track('share', { via: data.files ? 'native-file' : 'native' });
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
      }
    }
    await save();
  });
  const copyBtn = app.querySelector<HTMLButtonElement>('#copy')!;
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      copyBtn.textContent = t('copied');
      track('share', { via: 'copy' });
    } catch {
      prompt('', `${text}\n${url}`);
    }
  });
  app.querySelector('#home')!.addEventListener('click', () => {
    history.replaceState(null, '', location.pathname);
    params.delete('c');
    home();
  });
  app.querySelector('#toendless')?.addEventListener('click', () => start('endless'));
  app.querySelector('#again')?.addEventListener('click', () => start('endless'));
}

/** Asks AdSense to fill the slot that the result screen just rendered. */
function fillAd() {
  if (!app.querySelector('ins.adsbygoogle')) return;
  try {
    const w = window as unknown as { adsbygoogle?: unknown[] };
    (w.adsbygoogle = w.adsbygoogle || []).push({});
  } catch {
    /* ad blockers throw here; the game does not care */
  }
}

/** Renders nothing until the owner fills in AdSense IDs in config.ts. */
function adSlot(): string {
  if (isSet(CONFIG.adsenseClient) && isSet(CONFIG.adsenseSlot)) {
    return `<aside class="ad" data-testid="ad-slot"><span class="ad-label">${t('adLabel')}</span><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(CONFIG.adsenseClient)}" data-ad-slot="${esc(CONFIG.adsenseSlot)}" data-ad-format="auto" data-full-width-responsive="true"></ins></aside>`;
  }
  return '';
}

function loadAdsense() {
  if (!isSet(CONFIG.adsenseClient)) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(CONFIG.adsenseClient)}`;
  s.crossOrigin = 'anonymous';
  document.head.appendChild(s);
}

// ---------- Boot ----------

setLang((params.get('lang') as Lang) === 'zh' ? 'zh' : (params.get('lang') as Lang) === 'en' ? 'en' : detectLang());
document.title = `${t('title')} · ${getLang() === 'zh' ? '面试求生小游戏' : 'the interview survival game'}`;
initAnalytics();
loadAdsense();
home();

// Test hook: lets the e2e suite read state without poking at private modules.
(window as unknown as { __rn: () => unknown }).__rn = () => ({ run, progress, runMs });
