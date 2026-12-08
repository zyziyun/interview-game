// Pure game state. No DOM here, so every rule is unit tested.
import {
  QUESTIONS,
  EMAILS,
  OFFERS,
  ENDINGS,
  type Question,
  type Slot,
  type OfferId,
  type EndingId,
  type EmailKind,
} from './content';
import { makeRng, dailyNumber, LAUNCH_DATE } from './rng';

export type Mode = 'daily' | 'endless';

export type RoundSpec =
  | { kind: 'question'; qid: string }
  | { kind: 'dodge'; level: number };

export interface HistoryEntry {
  round: number; // 1-based
  kind: 'question' | 'dodge' | 'offer';
  qid?: string;
  choice?: number; // option index, -1 = timed out
  hits?: number;
  caught?: number;
  offer?: OfferId | 'decline';
  dv: number;
  ds: number;
}

export interface RunState {
  mode: Mode;
  seed: string;
  day?: string;
  round: number; // 1-based index of the round being played
  vibes: number;
  sanity: number;
  phase: 'round' | 'offer' | 'done';
  history: HistoryEntry[];
  offers: OfferId[];
  ending?: EndingId;
}

export const START_VIBES = 50;
export const START_SANITY = 100;
export const DAILY_ROUNDS = 9;
export const QUESTION_MS = 10_000;
export const FAST_MS = 3_000;
export const FAST_BONUS = 3;
export const TIMEOUT_S = -4;
export const HIT_COST = 5;
/** One inbox round can cost at most this much, so the questions carry the run. */
export const INBOX_CAP = 15;
export const CATCH_GAIN = 4;
/** Real emails caught in one inbox round add at most this much Vibes. */
export const CATCH_CAP = 8;

const DAILY_SLOTS: (Slot | 'dodge')[] = [
  'recruiter',
  'dodge',
  'hm',
  'coding',
  'dodge',
  'culture',
  'calibration',
  'dodge',
  'final',
];

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** Days from a to b, both YYYY-MM-DD. */
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

/** A question counts as new for two weeks after it shipped. */
export const NEW_DAYS = 14;
export function isNewQuestion(q: Question, day: string): boolean {
  if (!q.added) return false;
  const age = daysBetween(q.added, day);
  return age >= 0 && age < NEW_DAYS;
}

/** How many questions shipped in the 7 days up to and including `day`. */
export function newThisWeek(day: string): number {
  return QUESTIONS.filter((q) => q.added && daysBetween(q.added, day) >= 0 && daysBetween(q.added, day) < 7).length;
}

export function questionById(id: string): Question {
  const q = QUESTIONS.find((x) => x.id === id);
  if (!q) throw new Error(`unknown question ${id}`);
  return q;
}

export function createRun(mode: Mode, seed: string, day?: string): RunState {
  const rng = makeRng(`${seed}:offers`);
  return {
    mode,
    seed,
    day,
    round: 1,
    vibes: START_VIBES,
    sanity: START_SANITY,
    phase: 'round',
    history: [],
    offers: mode === 'daily' ? rng.shuffle(OFFERS.map((o) => o.id)).slice(0, 3) : [],
  };
}

const SLOTS: Slot[] = ['recruiter', 'hm', 'coding', 'culture', 'calibration', 'final'];
const addDays = (d: string, k: number) => new Date(Date.parse(d) + k * 86400000).toISOString().slice(0, 10);

/** Ids of the newest dated batch on `day`, if it shipped less than NEW_DAYS ago. Empty otherwise. */
export function freshBatch(day: string): Set<string> {
  let newest = '';
  for (const q of QUESTIONS) if (q.added && q.added <= day && q.added > newest) newest = q.added;
  if (!newest || daysBetween(newest, day) >= NEW_DAYS) return new Set();
  return new Set(QUESTIONS.filter((q) => q.added === newest).map((q) => q.id));
}

// Real daily seeds walk a fixed shuffle per slot, so a streak player sees every question before a repeat.
// While a batch is fresh, a day with no fresh question swaps one forward from later in the same deck.
// A swap only reorders the current deck, so the walk still covers every question once per cycle.
// Days are simulated in order from launch and memoized, so every player gets the same plan.
interface SlotDeck {
  cycle: number;
  deck: string[];
  prevLast?: string;
}
const dailyPlans: Record<Slot, string>[] = [];
const slotDecks = {} as Record<Slot, SlotDeck>;

function dailyPlan(n: number): Record<Slot, string> {
  for (let k = dailyPlans.length; k <= n; k++) {
    const picks = {} as Record<Slot, string>;
    for (const slot of SLOTS) {
      const pool = QUESTIONS.filter((q) => q.slot === slot);
      const c = Math.floor(k / pool.length);
      let st = slotDecks[slot];
      if (!st || st.cycle !== c) {
        const deck = makeRng(`slot:${slot}:${c}`).shuffle(pool).map((q) => q.id);
        const prevLast = st?.deck[st.deck.length - 1];
        // No back-to-back repeat across a deck boundary.
        if (deck[0] === prevLast) [deck[0], deck[1]] = [deck[1], deck[0]];
        st = slotDecks[slot] = { cycle: c, deck, prevLast };
      }
      picks[slot] = st.deck[k % pool.length];
    }
    const fresh = freshBatch(addDays(LAUNCH_DATE, k));
    if (fresh.size && !SLOTS.some((slot) => fresh.has(picks[slot]))) {
      for (let t = 0; t < SLOTS.length; t++) {
        const slot = SLOTS[(k + t) % SLOTS.length];
        const { deck, prevLast } = slotDecks[slot];
        const i = k % deck.length;
        const j = deck.findIndex((id, x) => x > i && fresh.has(id) && !(i === 0 && id === prevLast));
        if (j < 0) continue;
        [deck[i], deck[j]] = [deck[j], deck[i]];
        picks[slot] = deck[i];
        break;
      }
    }
    dailyPlans.push(picks);
  }
  return dailyPlans[n];
}

/** The spec for any round number. Deterministic in (mode, seed, round). */
export function roundSpec(state: Pick<RunState, 'mode' | 'seed'>, round: number): RoundSpec {
  if (state.mode === 'daily') {
    const slot = DAILY_SLOTS[(round - 1) % DAILY_SLOTS.length];
    if (slot === 'dodge') return { kind: 'dodge', level: Math.ceil(round / 3) };
    const day = /^daily:(\d{4}-\d{2}-\d{2})$/.exec(state.seed)?.[1];
    if (day) return { kind: 'question', qid: dailyPlan(dailyNumber(day) - 1)[slot] };
    const pool = QUESTIONS.filter((q) => q.slot === slot);
    return { kind: 'question', qid: makeRng(`${state.seed}:q:${round}`).pick(pool).id };
  }
  // Endless: every third round is an inbox, the rest walk a shuffled deck of all questions.
  if (round % 3 === 2) return { kind: 'dodge', level: Math.ceil(round / 3) };
  const qIndex = round - 1 - Math.floor((round + 1) / 3); // count of question rounds before this one
  const cycle = Math.floor(qIndex / QUESTIONS.length);
  const deck = makeRng(`${state.seed}:deck:${cycle}`).shuffle(QUESTIONS);
  return { kind: 'question', qid: deck[qIndex % QUESTIONS.length].id };
}

export function currentSpec(state: RunState): RoundSpec {
  return roundSpec(state, state.round);
}

export function totalRounds(state: RunState): number | null {
  return state.mode === 'daily' ? DAILY_ROUNDS : null;
}

/** Endless mode speeds up the timer as you go, down to 5 seconds. */
export function questionTime(state: RunState): number {
  if (state.mode === 'daily') return QUESTION_MS;
  return Math.max(5_000, QUESTION_MS - Math.floor((state.round - 1) / 3) * 500);
}

function advance(state: RunState, entry: HistoryEntry): RunState {
  const next: RunState = {
    ...state,
    vibes: clamp(state.vibes + entry.dv),
    sanity: clamp(state.sanity + entry.ds),
    history: [...state.history, entry],
  };
  if (next.sanity <= 0) return { ...next, phase: 'done', ending: 'ghosted' };
  // Endless can also be lost the other way: the panel stops liking you.
  if (next.mode === 'endless' && next.vibes <= 0) return { ...next, phase: 'done', ending: 'rejected_free' };
  if (next.mode === 'daily' && next.round >= DAILY_ROUNDS) return { ...next, phase: 'offer' };
  return { ...next, round: next.round + 1 };
}

/** The answer with the most Vibes: what Rachel hears when you say nothing. */
export function corporateIndex(q: Question): number {
  let best = 0;
  q.opts.forEach((o, i) => {
    if (o.v > q.opts[best].v) best = i;
  });
  return best;
}

/** choice = option index, or -1 when the timer ran out. */
export function answer(state: RunState, choice: number, elapsedMs: number): RunState {
  const spec = currentSpec(state);
  if (state.phase !== 'round' || spec.kind !== 'question') throw new Error('not a question round');
  const q = questionById(spec.qid);
  let dv: number;
  let ds: number;
  if (choice < 0 || choice >= q.opts.length) {
    // Silence counts as yes to the most corporate answer, at double the Sanity cost.
    const yes = q.opts[corporateIndex(q)];
    dv = yes.v;
    ds = yes.s < 0 ? yes.s * 2 : TIMEOUT_S * 2;
    choice = -1;
  } else {
    dv = q.opts[choice].v + (elapsedMs < FAST_MS ? FAST_BONUS : 0);
    ds = q.opts[choice].s;
  }
  return advance(state, { round: state.round, kind: 'question', qid: q.id, choice, dv, ds });
}

export function finishDodge(state: RunState, hits: number, caught: number): RunState {
  const spec = currentSpec(state);
  if (state.phase !== 'round' || spec.kind !== 'dodge') throw new Error('not a dodge round');
  return advance(state, {
    round: state.round,
    kind: 'dodge',
    hits,
    caught,
    dv: Math.min(CATCH_CAP, caught * CATCH_GAIN),
    ds: -Math.min(INBOX_CAP, hits * HIT_COST),
  });
}

export const TWIST_CHANCE: Record<OfferId, number> = {
  startup: 0.5,
  wrapper: 0.45,
  remote: 0.3,
  bigco: 0.25,
  counter: 0,
  rachel: 0,
};

const TWISTS: EndingId[] = ['rescinded', 'reorg', 'wrong_email'];

// Ending bands. Every outcome needs both meters, so maxing one never wins:
//   Vibes < 40:                 Sanity >= 50 rejected and free, else internal (market check)
//   Vibes >= 40, Sanity < 45:   you are Rachel now (you sold out completely)
//   Vibes >= 40, Sanity >= 45: hired, unless the offer's twist roll fires
export const VIBES_PASS = 40;
export const SANITY_FLOOR = 45;
export const SANITY_FREE = 50;

export function pickEnding(vibes: number, sanity: number, offer: OfferId | 'decline', twistRoll: number, twistPick: number): EndingId {
  if (sanity <= 0) return 'ghosted';
  if (offer === 'decline') return 'round_ten';
  if (offer === 'counter') return 'counter';
  if (offer === 'rachel') return 'become_rachel';
  if (vibes < VIBES_PASS) return sanity >= SANITY_FREE ? 'rejected_free' : 'internal';
  if (sanity < SANITY_FLOOR) return 'become_rachel';
  if (twistRoll < TWIST_CHANCE[offer]) return TWISTS[Math.floor(twistPick * TWISTS.length)];
  return 'hired';
}

export type Risk = 'none' | 'low' | 'medium' | 'high' | 'rachel';

/** What the offer card tells the player about the twist roll. */
export function offerRisk(id: OfferId): Risk {
  if (id === 'rachel') return 'rachel';
  const c = TWIST_CHANCE[id];
  return c === 0 ? 'none' : c < 0.3 ? 'low' : c < 0.45 ? 'medium' : 'high';
}

/** Rachel's read on you before the final round, so the stakes are visible. */
export function calibrationHint(vibes: number, sanity: number): 'honest' | 'eager' | 'fine' | 'fried' {
  if (sanity < 25) return 'fried';
  if (vibes < VIBES_PASS) return 'honest';
  if (sanity < SANITY_FLOOR) return 'eager';
  return 'fine';
}

export function chooseOffer(state: RunState, offer: OfferId | 'decline'): RunState {
  if (state.phase !== 'offer') throw new Error('not choosing an offer');
  if (offer !== 'decline' && !state.offers.includes(offer)) throw new Error('offer not on the table');
  const o = offer === 'decline' ? null : OFFERS.find((x) => x.id === offer)!;
  const dv = o ? o.v : 0;
  const ds = o ? o.s : 8;
  const vibes = clamp(state.vibes + dv);
  const sanity = clamp(state.sanity + ds);
  const rng = makeRng(`${state.seed}:twist:${offer}`);
  const ending = pickEnding(vibes, sanity, offer, rng.next(), rng.next());
  return {
    ...state,
    vibes,
    sanity,
    phase: 'done',
    ending,
    history: [...state.history, { round: state.round, kind: 'offer', offer, dv, ds }],
  };
}

/** Rounds actually completed, for the endless score. */
export function roundsSurvived(state: RunState): number {
  return state.history.filter((h) => h.kind !== 'offer').length;
}

/** The answer with the biggest swing, shown as the quote on the share card. */
export function bestMoment(state: RunState): { qid: string; choice: number } | null {
  let best: HistoryEntry | null = null;
  for (const h of state.history) {
    if (h.kind !== 'question' || h.choice === undefined || h.choice < 0) continue;
    if (!best || Math.abs(h.dv) + Math.abs(h.ds) >= Math.abs(best.dv) + Math.abs(best.ds)) best = h;
  }
  return best ? { qid: best.qid!, choice: best.choice! } : null;
}

export function endingOf(state: RunState) {
  return state.ending ? ENDINGS[state.ending] : null;
}

// Challenge code carried in the share link, so a friend sees what you got.
const ENDING_IDS = Object.keys(ENDINGS) as EndingId[];

export interface Challenge {
  ending: EndingId;
  vibes: number;
  sanity: number;
  mode: Mode;
  num: number; // daily number, or rounds survived in endless
}

export function encodeChallenge(c: Challenge): string {
  const n = ((((ENDING_IDS.indexOf(c.ending) * 101 + c.vibes) * 101 + c.sanity) * 2 + (c.mode === 'daily' ? 0 : 1)) * 10000) + Math.min(9999, c.num);
  return n.toString(36) + checksum(n.toString(36));
}

function checksum(body: string): string {
  let h = 7;
  for (const ch of body) h = (h * 31 + ch.charCodeAt(0)) % 36;
  return h.toString(36);
}

export function decodeChallenge(code: string): Challenge | null {
  if (!/^[0-9a-z]{2,13}$/.test(code)) return null;
  const body = code.slice(0, -1);
  if (checksum(body) !== code.slice(-1)) return null;
  let n = parseInt(body, 36);
  if (!Number.isSafeInteger(n) || n < 0) return null;
  const num = n % 10000;
  n = Math.floor(n / 10000);
  const mode: Mode = n % 2 ? 'endless' : 'daily';
  n = Math.floor(n / 2);
  const sanity = n % 101;
  n = Math.floor(n / 101);
  const vibes = n % 101;
  const idx = Math.floor(n / 101);
  const ending = ENDING_IDS[idx];
  if (!ending) return null;
  return { ending, vibes, sanity, mode, num };
}

// ---------- Inbox dodge ----------

export const LANES = 3;
export const PLAYER_Y = 0.86; // fraction of the play field height
const HIT_BAND = 0.07;

export interface Falling {
  id: number;
  lane: number;
  y: number;
  email: number; // index into EMAILS
  kind: EmailKind;
  done: boolean;
  result?: 'hit' | 'caught' | 'missed';
}

export interface DodgeState {
  t: number;
  duration: number;
  lane: number;
  items: Falling[];
  nextSpawn: number;
  spawned: number;
  hits: number;
  caught: number;
  fakes: number; // fake emails grabbed, also counted in hits
  lastHit: number; // index into EMAILS of the last email that hit you, -1 if none
  over: boolean;
  speed: number; // field heights per second
  gap: number; // ms between spawns
  seed: string;
  level: number;
}

export function dodgeDuration(level: number, fast = false): number {
  if (fast) return 3000;
  return 14_000 + Math.min(level, 4) * 500;
}

export function createDodge(seed: string, level: number, fast = false): DodgeState {
  return {
    t: 0,
    duration: dodgeDuration(level, fast),
    lane: 1,
    items: [],
    nextSpawn: 600,
    spawned: 0,
    hits: 0,
    caught: 0,
    fakes: 0,
    lastHit: -1,
    over: false,
    speed: Math.min(0.58 + level * 0.08, 1.1),
    gap: Math.max(700 - level * 70, 380),
    seed,
    level,
  };
}

export function moveLane(d: DodgeState, dir: -1 | 1): DodgeState {
  return { ...d, lane: Math.max(0, Math.min(LANES - 1, d.lane + dir)) };
}

export function setLane(d: DodgeState, lane: number): DodgeState {
  return { ...d, lane: Math.max(0, Math.min(LANES - 1, lane)) };
}

const ofKind = (k: string) => EMAILS.map((e, i) => (e.kind === k ? i : -1)).filter((i) => i >= 0);
const BAD = ofKind('bad');
const GOOD = ofKind('good');
const FAKE = ofKind('fake');

/** Advance the inbox by dt ms. Spawns are seeded, so the pattern repeats for the same seed. */
export function stepDodge(d: DodgeState, dt: number): DodgeState {
  if (d.over) return d;
  const t = d.t + dt;
  let { nextSpawn, spawned, hits, caught, fakes, lastHit } = d;
  const items = d.items.map((it) => ({ ...it }));

  // Stop spawning so the last emails can land before time is up.
  while (t >= nextSpawn && nextSpawn < d.duration - 1000 / d.speed) {
    const rng = makeRng(`${d.seed}:spawn:${spawned}`);
    const roll = rng.next();
    const kind: EmailKind = roll < 0.11 ? 'good' : roll < 0.16 ? 'fake' : 'bad';
    let lane = rng.int(LANES);
    // Never stack a second email in the lane that just got one, so there is always a way out.
    const last = items[items.length - 1];
    if (last && last.lane === lane && last.y < 0.25) lane = (lane + 1 + rng.int(LANES - 1)) % LANES;
    const pool = kind === 'good' ? GOOD : kind === 'fake' ? FAKE : BAD;
    items.push({ id: spawned, lane, y: -0.08, email: rng.pick(pool), kind, done: false });
    spawned++;
    // From the second inbox on, some emails arrive in pairs. One lane always stays open.
    if (kind === 'bad' && rng.next() < 0.12 + d.level * 0.08 && d.level >= 2) {
      const lane2 = (lane + 1 + rng.int(LANES - 1)) % LANES;
      items.push({ id: spawned, lane: lane2, y: -0.08, email: rng.pick(BAD), kind: 'bad', done: false });
      spawned++;
    }
    nextSpawn += d.gap * (0.75 + rng.next() * 0.5);
  }

  for (const it of items) {
    it.y += (d.speed * dt) / 1000;
    if (it.lane === d.lane && Math.abs(it.y - PLAYER_Y) <= HIT_BAND) {
      it.done = true;
      it.result = it.kind === 'good' ? 'caught' : 'hit';
      if (it.kind === 'good') caught++;
      else {
        hits++;
        lastHit = it.email;
        if (it.kind === 'fake') fakes++;
      }
    } else if (it.y > 1.05) {
      it.done = true;
      it.result = 'missed';
    }
  }

  const over = t >= d.duration;
  return { ...d, t, items: items.filter((it) => !it.done), nextSpawn, spawned, hits, caught, fakes, lastHit, over };
}
