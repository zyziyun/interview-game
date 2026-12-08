// Streak, saved daily result and endless best. Pure helpers plus a thin localStorage layer.
import type { RunState, HistoryEntry } from './engine';
import { questionById } from './engine';

export interface Progress {
  lastDaily?: string; // YYYY-MM-DD of the last finished daily
  streak: number;
  bestEndless: number;
  /** Every ending this browser has reached, in the order found. */
  endings: string[];
  daily?: { day: string; run: RunState; ms: number };
}

const KEY = 'rn.progress.v1';

export function emptyProgress(): Progress {
  return { streak: 0, bestEndless: 0, endings: [] };
}

function prevDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - 1));
  return dt.toISOString().slice(0, 10);
}

/** Record a finished daily run. Same day twice does not double count. */
export function recordDaily(p: Progress, day: string, run: RunState, ms: number): Progress {
  if (p.lastDaily === day) return p;
  const streak = p.lastDaily === prevDay(day) ? p.streak + 1 : 1;
  return { ...p, lastDaily: day, streak, daily: { day, run, ms } };
}

/** Streak shown on the home screen: it breaks if you skipped yesterday. */
export function liveStreak(p: Progress, today: string): number {
  if (!p.lastDaily) return 0;
  if (p.lastDaily === today || p.lastDaily === prevDay(today)) return p.streak;
  return 0;
}

export function recordEndless(p: Progress, rounds: number): Progress {
  return rounds > p.bestEndless ? { ...p, bestEndless: rounds } : p;
}

export function recordEnding(p: Progress, ending: string): Progress {
  return p.endings.includes(ending) ? p : { ...p, endings: [...p.endings, ending] };
}

/** True until the first finished run, so the home screen can greet a newcomer instead of showing zeros. */
export const isNewPlayer = (p: Progress) => !p.lastDaily && p.bestEndless === 0 && p.endings.length === 0;

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyProgress();
    const p = JSON.parse(raw) as Progress;
    return { ...emptyProgress(), ...p };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* private mode */
  }
}

/** One emoji per round, like a scorecard you can paste anywhere. */
export function trailEmoji(h: HistoryEntry): string {
  if (h.kind === 'offer') return '';
  // Same colors as the card: green kept it real, blue sold out, gold hedged, red inbox chaos.
  if (h.kind === 'dodge') return (h.hits ?? 0) === 0 ? '🟩' : (h.hits ?? 0) <= 2 ? '🟨' : '🟥';
  if (h.choice === undefined || h.choice < 0) return '⬛';
  const q = questionById(h.qid!);
  const opt = q.opts[h.choice];
  if (opt.s > 0) return '🟩'; // kept your soul
  if (opt.v >= 10) return '🟦'; // full corporate
  return '🟨';
}

export function trail(run: RunState): string {
  return run.history.map(trailEmoji).join('');
}
