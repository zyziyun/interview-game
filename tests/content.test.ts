import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { QUESTIONS, WEEKLY, EMAILS, OFFERS, ENDINGS, TIMEOUT_REACTIONS } from '../src/core/content';
import { HINTS, INBOX_LINES } from '../src/core/lines';
import { freshBatch, roundSpec, NEW_DAYS } from '../src/core/engine';
import { allStrings } from '../src/core/strings';

const day = (start: string, k: number) => new Date(Date.parse(start) + k * 86400000).toISOString().slice(0, 10);
const questionRounds = [1, 3, 4, 6, 7, 9];
const dailyIds = (d: string) =>
  questionRounds.map((r) => (roundSpec({ mode: 'daily', seed: `daily:${d}` }, r) as { qid: string }).qid);

describe('score patterns', () => {
  it('no {v,s} triple is shared by more than 4 questions', () => {
    const counts = new Map<string, string[]>();
    for (const q of QUESTIONS) {
      const key = JSON.stringify(q.opts.map((o) => [o.v, o.s]).sort((a, b) => b[0] - a[0] || b[1] - a[1]));
      counts.set(key, [...(counts.get(key) ?? []), q.id]);
    }
    const over = [...counts].filter(([, ids]) => ids.length > 4);
    expect(over).toEqual([]);
  });

  it('most questions keep the sellout, honest, middle shape', () => {
    const shaped = QUESTIONS.filter((q) => {
      const byV = [...q.opts].sort((a, b) => b.v - a.v);
      return byV[0].s < 0 && q.opts.some((o) => o.v < 0 && o.s > 0);
    });
    expect(shaped.length / QUESTIONS.length).toBeGreaterThan(0.8);
  });

  it('some questions break the mold', () => {
    // Honest is the clear best net deal, or no answer buys back real Sanity.
    const honestWins = QUESTIONS.filter((q) => q.opts.some((o) => o.v >= -3 && o.s >= 6));
    const allCost = QUESTIONS.filter((q) => q.opts.every((o) => o.s <= 2));
    expect(honestWins.length).toBeGreaterThanOrEqual(3);
    expect(allCost.length).toBeGreaterThanOrEqual(3);
  });

  it('no two answers in one question get the same reaction', () => {
    for (const q of QUESTIONS) expect(new Set(q.opts.map((o) => o.r.en)).size, q.id).toBe(3);
  });
});

describe('weekly batches', () => {
  it('every dated question lives in a weekly file named by its date', () => {
    const files = readdirSync('src/core/content/weekly').filter((f) => /^\d{4}-\d{2}-\d{2}\.ts$/.test(f));
    expect(files.length).toBe(WEEKLY.length);
    const dates = WEEKLY.map((batch) => batch[0].added);
    expect(dates.sort()).toEqual(files.map((f) => f.slice(0, 10)).sort());
    for (const batch of WEEKLY) expect(new Set(batch.map((q) => q.added)).size).toBe(1);
    expect(readFileSync('src/core/content.ts', 'utf8')).not.toMatch(/added:\s*'/);
    expect(QUESTIONS.filter((q) => q.added).length).toBe(WEEKLY.flat().length);
  });
});

describe('daily deck prefers the newest batch', () => {
  const newest = QUESTIONS.map((q) => q.added).filter(Boolean).sort().at(-1)!;

  it('every day of the fresh window has at least one question from the newest batch', () => {
    for (let k = 0; k < NEW_DAYS; k++) {
      const d = day(newest, k);
      const fresh = freshBatch(d);
      expect(fresh.size, d).toBeGreaterThan(0);
      expect(dailyIds(d).some((id) => fresh.has(id)), d).toBe(true);
    }
  });

  it('the batch stops counting as fresh after the window', () => {
    expect(freshBatch(day(newest, NEW_DAYS)).size).toBe(0);
    expect(freshBatch(day(newest, -1)).size).toBe(0);
  });

  it('is deterministic per day, whatever order days are asked in', () => {
    const d = day(newest, 5);
    const first = dailyIds(d);
    dailyIds(day(newest, 300));
    dailyIds(day(newest, 1));
    expect(dailyIds(d)).toEqual(first);
  });
});

describe('copy hygiene', () => {
  const text = JSON.stringify({ QUESTIONS, EMAILS, OFFERS, ENDINGS, TIMEOUT_REACTIONS, HINTS, INBOX_LINES });
  const count = (re: RegExp) => (text.match(re) ?? []).length;

  it('overused gags appear at most once', () => {
    expect(count(/March/g)).toBeLessThanOrEqual(1);
    expect(count(/三月/g)).toBeLessThanOrEqual(1);
    expect(count(/[Ff]eedback(:| is) pending/g)).toBeLessThanOrEqual(1);
    expect(count(/[Ss]ix to eight/g)).toBeLessThanOrEqual(1);
    expect(count(/毕业/g)).toBeLessThanOrEqual(1);
  });

  it('player-facing content has no parentheses or double dashes', () => {
    for (const [k, v] of allStrings()) {
      if (k.startsWith('ui.')) continue;
      expect(`${v.en} ${v.zh}`, k).not.toMatch(/[()（）]|--/);
    }
  });
});
