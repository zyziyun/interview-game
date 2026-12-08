import { describe, expect, it } from 'vitest';
import {
  answer,
  chooseOffer,
  corporateIndex,
  createDodge,
  createRun,
  currentSpec,
  decodeChallenge,
  encodeChallenge,
  finishDodge,
  moveLane,
  pickEnding,
  questionById,
  roundSpec,
  roundsSurvived,
  stepDodge,
  bestMoment,
  DAILY_ROUNDS,
  FAST_BONUS,
  HIT_COST,
  PLAYER_Y,
  type RunState,
} from '../src/core/engine';
import { QUESTIONS, OFFERS, ENDINGS, EMAILS } from '../src/core/content';
import { dailyNumber, makeRng } from '../src/core/rng';
import { liveStreak, recordDaily, emptyProgress, trail, recordEndless } from '../src/core/progress';

/** Play a whole daily run with a strategy. Dodge rounds take a fixed number of hits. */
function playDaily(seed: string, pick: (qid: string) => number, hits = 1, offer: 'first' | 'decline' = 'first'): RunState {
  let s = createRun('daily', seed, '2026-12-08');
  while (s.phase === 'round') {
    const spec = currentSpec(s);
    s = spec.kind === 'question' ? answer(s, pick(spec.qid), 5000) : finishDodge(s, hits, 0);
  }
  if (s.phase === 'offer') s = chooseOffer(s, offer === 'decline' ? 'decline' : s.offers[0]);
  return s;
}

describe('content rules', () => {
  it('every line is bilingual and has three answers', () => {
    for (const q of QUESTIONS) {
      expect(q.q.en && q.q.zh).toBeTruthy();
      expect(q.opts).toHaveLength(3);
      for (const o of q.opts) expect(o.a.en && o.a.zh && o.r.en && o.r.zh).toBeTruthy();
    }
  });

  it('no answer beats another on both meters, so every pick is a trade', () => {
    const bad: string[] = [];
    for (const q of QUESTIONS)
      for (const a of q.opts)
        for (const b of q.opts)
          if (a !== b && a.v >= b.v && a.s >= b.s && (a.v > b.v || a.s > b.s)) bad.push(`${q.id}: "${a.a.en}" beats "${b.a.en}"`);
    expect(bad).toEqual([]);
  });

  it('no answer is positive on both meters', () => {
    for (const q of QUESTIONS) for (const o of q.opts) expect(o.v > 0 && o.s > 0, `${q.id} ${o.a.en}`).toBe(false);
  });

  it('copy has no em-dashes and no real trademarks', () => {
    const all = JSON.stringify({ QUESTIONS, OFFERS, ENDINGS, EMAILS });
    expect(all).not.toMatch(/—|–/);
    expect(all).not.toMatch(/Slack|Google|Amazon|Meta|LeetCode|Zoom|Anywhere Inc/);
  });

  it('question ids are unique', () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
  });
});

describe('seeded daily run', () => {
  it('same seed gives the same nine rounds and offers', () => {
    const a = createRun('daily', 'daily:2026-12-08', '2026-12-08');
    const b = createRun('daily', 'daily:2026-12-08', '2026-12-08');
    const plan = (s: RunState) => Array.from({ length: DAILY_ROUNDS }, (_, i) => roundSpec(s, i + 1));
    expect(plan(a)).toEqual(plan(b));
    expect(a.offers).toEqual(b.offers);
  });

  it('different days usually differ', () => {
    const days = ['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'];
    const plans = days.map((d) =>
      JSON.stringify(Array.from({ length: 9 }, (_, i) => roundSpec({ mode: 'daily', seed: `daily:${d}` }, i + 1))),
    );
    expect(new Set(plans).size).toBeGreaterThan(1);
  });

  it('has 6 question rounds and 3 inbox rounds in the right slots', () => {
    const s = createRun('daily', 'x');
    const kinds = Array.from({ length: 9 }, (_, i) => roundSpec(s, i + 1).kind);
    expect(kinds).toEqual(['question', 'dodge', 'question', 'question', 'dodge', 'question', 'question', 'dodge', 'question']);
    const slots = [1, 3, 4, 6, 7, 9].map((r) => questionById((roundSpec(s, r) as { qid: string }).qid).slot);
    expect(slots).toEqual(['recruiter', 'hm', 'coding', 'culture', 'calibration', 'final']);
  });

  it('offers three distinct offers', () => {
    const s = createRun('daily', 'y');
    expect(new Set(s.offers).size).toBe(3);
  });

  it('reaches the offer stage after nine rounds and then an ending', () => {
    const s = playDaily('daily:2026-12-08', () => 0);
    expect(s.phase).toBe('done');
    expect(s.ending).toBeDefined();
    expect(roundsSurvived(s)).toBeLessThanOrEqual(DAILY_ROUNDS);
  });

  it('fast answers earn a small bonus', () => {
    const s = createRun('daily', 'z');
    const q = questionById((currentSpec(s) as { qid: string }).qid);
    const slow = answer(s, 0, 9000);
    const fast = answer(s, 0, 1000);
    expect(fast.vibes - slow.vibes).toBe(Math.min(FAST_BONUS, 100 - slow.vibes));
    expect(slow.vibes).toBe(Math.max(0, Math.min(100, 50 + q.opts[0].v)));
  });

  it('timeout counts as yes to the corporate answer at double sanity cost', () => {
    const s = createRun('daily', 'z');
    const q = questionById((currentSpec(s) as { qid: string }).qid);
    const c = q.opts[corporateIndex(q)];
    const t = answer(s, -1, 10000);
    expect(t.history[0].choice).toBe(-1);
    expect(t.history[0].dv).toBe(c.v);
    expect(t.history[0].ds).toBe(c.s * 2);
  });

  it('rejects actions in the wrong phase', () => {
    const s = createRun('daily', 'z');
    expect(() => finishDodge(s, 0, 0)).toThrow();
    expect(() => chooseOffer(s, 'bigco')).toThrow();
  });

  it('cannot accept an offer that is not on the table', () => {
    let s = createRun('daily', 'q');
    s = { ...s, phase: 'offer' };
    const missing = OFFERS.map((o) => o.id).find((id) => !s.offers.includes(id))!;
    expect(() => chooseOffer(s, missing)).toThrow();
  });

  it('sanity at zero ends the run as ghosted', () => {
    let s = createRun('daily', 'g');
    s = { ...s, sanity: 5 };
    while (s.phase === 'round' && currentSpec(s).kind !== 'dodge') s = answer(s, 0, 5000);
    if (s.phase === 'round') s = finishDodge(s, 5, 0);
    expect(s.phase).toBe('done');
    expect(s.ending).toBe('ghosted');
  });

  it('meters stay in 0..100', () => {
    const s = playDaily('m', (qid) => corporateIndex(questionById(qid)), 0);
    for (const v of [s.vibes, s.sanity]) expect(v >= 0 && v <= 100).toBe(true);
  });
});

describe('balance: no single strategy wins', () => {
  const seeds = Array.from({ length: 60 }, (_, i) => `daily:bal:${i}`);
  const corporate = (qid: string) => corporateIndex(questionById(qid));
  const honest = (qid: string) => {
    const q = questionById(qid);
    let b = 0;
    q.opts.forEach((o, i) => (o.s > q.opts[b].s ? (b = i) : 0));
    return b;
  };

  it('always picking the corporate answer almost never ends in Hired', () => {
    // With one inbox hit per round it never does. Perfect dodging buys a small chance.
    for (const seed of seeds) expect(playDaily(seed, corporate, 1).ending).not.toBe('hired');
    const hired = seeds.filter((seed) => playDaily(seed, corporate, 0).ending === 'hired').length;
    expect(hired / seeds.length).toBeLessThan(0.15);
  });

  it('always picking the honest answer never ends in Hired', () => {
    for (const seed of seeds) {
      const s = playDaily(seed, honest, 1);
      expect(s.ending).not.toBe('hired');
    }
  });

  it('a mixed strategy can be hired', () => {
    const endings = new Set<string>();
    for (const seed of seeds) {
      const rng = makeRng(seed);
      endings.add(playDaily(seed, () => rng.int(3), 1).ending!);
    }
    expect(endings.has('hired')).toBe(true);
    expect(endings.size).toBeGreaterThanOrEqual(4);
  });
});

describe('endings', () => {
  it('bands need both meters', () => {
    expect(pickEnding(90, 10, 'bigco', 0.99, 0)).toBe('become_rachel');
    expect(pickEnding(90, 60, 'bigco', 0.99, 0)).toBe('hired');
    expect(pickEnding(20, 80, 'bigco', 0.99, 0)).toBe('rejected_free');
    expect(pickEnding(20, 20, 'bigco', 0.99, 0)).toBe('internal');
    expect(pickEnding(60, 60, 'startup', 0.1, 0)).toBe('rescinded');
    expect(pickEnding(60, 60, 'startup', 0.1, 0.5)).toBe('reorg');
    expect(pickEnding(60, 60, 'startup', 0.1, 0.9)).toBe('wrong_email');
    expect(pickEnding(60, 0, 'bigco', 0.9, 0)).toBe('ghosted');
    expect(pickEnding(60, 60, 'decline', 0.9, 0)).toBe('round_ten');
    expect(pickEnding(60, 60, 'counter', 0.1, 0)).toBe('counter');
    expect(pickEnding(10, 90, 'rachel', 0.1, 0)).toBe('become_rachel');
  });

  it('same choices on the same day give the same ending', () => {
    const a = playDaily('daily:2026-12-08', () => 1);
    const b = playDaily('daily:2026-12-08', () => 1);
    expect(a.ending).toBe(b.ending);
  });

  it('declining all offers leads to round ten', () => {
    expect(playDaily('daily:d', () => 1, 0, 'decline').ending).toBe('round_ten');
  });

  it('every ending id has bilingual copy', () => {
    for (const e of Object.values(ENDINGS)) expect(e.title.zh && e.body.zh && e.title.en && e.body.en).toBeTruthy();
  });
});

describe('endless mode', () => {
  it('never offers and keeps going', () => {
    let s = createRun('endless', 'e1');
    for (let i = 0; i < 30 && s.phase === 'round'; i++) {
      const spec = currentSpec(s);
      s = spec.kind === 'question' ? answer(s, 2, 4000) : finishDodge(s, 0, 1);
      s = { ...s, sanity: 100 }; // keep alive for the test
    }
    expect(s.phase).toBe('round');
    expect(s.round).toBe(31);
    expect(s.offers).toEqual([]);
  });

  it('does not repeat a question until the deck runs out', () => {
    const s = createRun('endless', 'deck');
    const ids: string[] = [];
    for (let r = 1; ids.length < QUESTIONS.length; r++) {
      const spec = roundSpec(s, r);
      if (spec.kind === 'question') ids.push(spec.qid);
    }
    expect(new Set(ids).size).toBe(QUESTIONS.length);
  });
});

describe('inbox dodge', () => {
  it('is deterministic for a seed', () => {
    const run = (d = createDodge('s', 1)) => {
      for (let i = 0; i < 400; i++) d = stepDodge(d, 40);
      return d;
    };
    expect(run().hits).toBe(run().hits);
    expect(run().spawned).toBeGreaterThan(5);
  });

  it('ends after its duration', () => {
    let d = createDodge('s', 1);
    while (!d.over) d = stepDodge(d, 50);
    expect(d.t).toBeGreaterThanOrEqual(d.duration);
  });

  it('an email in your lane at the player line hits you, another lane does not', () => {
    let d = createDodge('s', 1);
    d = { ...d, items: [{ id: 99, lane: 1, y: PLAYER_Y - 0.01, email: 0, kind: 'bad', done: false }], nextSpawn: 1e9 };
    expect(stepDodge(d, 10).hits).toBe(1);
    d = moveLane(d, -1);
    expect(stepDodge(d, 10).hits).toBe(0);
  });

  it('good emails are caught, fake ones hurt', () => {
    let d = createDodge('s', 1);
    d = { ...d, nextSpawn: 1e9, items: [{ id: 1, lane: 1, y: PLAYER_Y, email: 0, kind: 'good', done: false }] };
    expect(stepDodge(d, 5).caught).toBe(1);
    d = { ...d, items: [{ id: 2, lane: 1, y: PLAYER_Y, email: 0, kind: 'fake', done: false }] };
    expect(stepDodge(d, 5).hits).toBe(1);
  });

  it('lanes clamp at the edges', () => {
    let d = createDodge('s', 1);
    d = moveLane(moveLane(moveLane(d, -1), -1), -1);
    expect(d.lane).toBe(0);
    d = moveLane(moveLane(moveLane(d, 1), 1), 1);
    expect(d.lane).toBe(2);
  });

  it('a hit costs HIT_COST sanity', () => {
    let s = createRun('daily', 'h');
    s = answer(s, 0, 5000);
    const before = s.sanity;
    s = finishDodge(s, 2, 0);
    expect(before - s.sanity).toBe(2 * HIT_COST);
  });
});

describe('challenge links', () => {
  it('round-trips', () => {
    for (const ending of Object.keys(ENDINGS) as (keyof typeof ENDINGS)[]) {
      const c = { ending, vibes: 73, sanity: 0, mode: 'daily' as const, num: 12 };
      expect(decodeChallenge(encodeChallenge(c))).toEqual(c);
    }
    const e = { ending: 'ghosted' as const, vibes: 100, sanity: 100, mode: 'endless' as const, num: 41 };
    expect(decodeChallenge(encodeChallenge(e))).toEqual(e);
  });

  it('rejects junk', () => {
    expect(decodeChallenge('!!')).toBeNull();
    expect(decodeChallenge('zzzzzzzzzzzz')).toBeNull();
  });
});

describe('progress and share text', () => {
  it('streak counts consecutive days and resets after a gap', () => {
    const run = playDaily('p', () => 0);
    let p = recordDaily(emptyProgress(), '2026-12-08', run, 1000);
    p = recordDaily(p, '2026-12-09', run, 1000);
    expect(p.streak).toBe(2);
    p = recordDaily(p, '2026-12-09', run, 1000);
    expect(p.streak).toBe(2);
    expect(liveStreak(p, '2026-12-10')).toBe(2);
    expect(liveStreak(p, '2026-12-12')).toBe(0);
    p = recordDaily(p, '2026-12-12', run, 1000);
    expect(p.streak).toBe(1);
  });

  it('keeps the endless best', () => {
    expect(recordEndless({ ...emptyProgress(), bestEndless: 10 }, 7).bestEndless).toBe(10);
    expect(recordEndless({ ...emptyProgress(), bestEndless: 10 }, 12).bestEndless).toBe(12);
  });

  it('trail has one emoji per played round', () => {
    const run = playDaily('t', () => 0);
    expect(Array.from(new Intl.Segmenter().segment(trail(run))).length).toBe(roundsSurvived(run));
  });

  it('best moment is a question the player answered', () => {
    const run = playDaily('t', () => 2);
    const b = bestMoment(run)!;
    expect(b.choice).toBe(2);
    expect(questionById(b.qid)).toBeTruthy();
  });

  it('daily number starts at 1 on launch day', () => {
    expect(dailyNumber('2026-12-08')).toBe(1);
    expect(dailyNumber('2027-01-01')).toBe(25);
  });
});

describe('round 2 fixes', () => {
  it('inbox damage is capped per round', async () => {
    const { INBOX_CAP } = await import('../src/core/engine');
    let s = createRun('daily', 'cap');
    s = answer(s, 0, 5000);
    const before = s.sanity;
    s = finishDodge(s, 9, 0);
    expect(before - s.sanity).toBe(INBOX_CAP);
  });

  it('a real daily walks each slot pool before repeating', async () => {
    const { SLOT_INVITES } = await import('../src/core/content');
    expect(Object.keys(SLOT_INVITES)).toHaveLength(6);
    const firstRound = (day: string) => (roundSpec({ mode: 'daily', seed: `daily:${day}` }, 1) as { qid: string }).qid;
    const pool = QUESTIONS.filter((q) => q.slot === 'recruiter').length;
    const days = Array.from({ length: pool }, (_, i) => {
      const d = new Date(Date.UTC(2026, 11, 8 + i));
      return d.toISOString().slice(0, 10);
    });
    expect(new Set(days.map(firstRound)).size).toBe(pool);
  });

  it('offer risk labels follow the twist chance', async () => {
    const { offerRisk } = await import('../src/core/engine');
    expect(offerRisk('startup')).toBe('high');
    expect(offerRisk('bigco')).toBe('low');
    expect(offerRisk('counter')).toBe('none');
    expect(offerRisk('rachel')).toBe('rachel');
  });

  it('calibration hint reflects the meters', async () => {
    const { calibrationHint } = await import('../src/core/engine');
    expect(calibrationHint(20, 90)).toBe('honest');
    expect(calibrationHint(90, 30)).toBe('eager');
    expect(calibrationHint(60, 70)).toBe('fine');
    expect(calibrationHint(60, 10)).toBe('fried');
  });

  it('challenge codes carry a checksum', () => {
    expect(decodeChallenge('a')).toBeNull();
    expect(decodeChallenge('0')).toBeNull();
    const code = encodeChallenge({ ending: 'hired', vibes: 60, sanity: 60, mode: 'daily', num: 3 });
    const bad = code.slice(0, -1) + (code.slice(-1) === 'a' ? 'b' : 'a');
    expect(decodeChallenge(bad)).toBeNull();
  });

  it('every ending has a friend line for the share link', () => {
    for (const e of Object.values(ENDINGS)) expect(e.friend.en && e.friend.zh).toBeTruthy();
  });

  it('site URLs come only from CONFIG.siteUrl', async () => {
    const { readFileSync } = await import('node:fs');
    const { CONFIG } = await import('../src/config');
    const { robotsTxt, sitemapXml, fillSite } = await import('../scripts/site-plugin');
    for (const f of ['../index.html', '../public/privacy.html']) {
      const html = readFileSync(new URL(f, import.meta.url), 'utf8');
      expect(html).not.toMatch(/https:\/\/[a-z0-9.-]+\.(vercel\.app|pages\.dev)/);
      expect(fillSite(html, CONFIG.siteUrl)).not.toContain('%SITE_URL%');
    }
    expect(robotsTxt(CONFIG.siteUrl)).toContain(`${CONFIG.siteUrl}/sitemap.xml`);
    const map = sitemapXml(CONFIG.siteUrl, '2026-12-08');
    for (const p of ['/', '/zh/', '/fr/', '/es/']) expect(map).toContain(`<loc>${CONFIG.siteUrl}${p}</loc>`);
    expect(map).toContain('hreflang="x-default"');
    expect(map).toContain('<lastmod>2026-12-08</lastmod>');
  });
});

describe('round 2 recheck fixes', () => {
  const toDodge = (mode: 'daily' | 'endless', seed: string) => {
    let s = createRun(mode, seed);
    while (currentSpec(s).kind !== 'dodge') s = answer(s, 0, 4000);
    return s;
  };

  it('caps Vibes from catching real emails at 8 per inbox', () => {
    const s = toDodge('daily', 'cap');
    const after = finishDodge(s, 0, 10);
    expect(after.vibes - s.vibes).toBeLessThanOrEqual(8);
  });

  it('ends endless when Vibes hit zero', () => {
    const s = toDodge('endless', 'zero');
    const done = finishDodge({ ...s, vibes: 0, sanity: 100 }, 0, 0);
    expect(done.phase).toBe('done');
    expect(done.ending).toBe('rejected_free');
  });

  it('never repeats a slot question back to back across a deck boundary', () => {
    const key = (i: number) => new Date(Date.UTC(2026, 11, 8 + i)).toISOString().slice(0, 10);
    for (let i = 0; i < 400; i++) {
      for (let r = 1; r <= DAILY_ROUNDS; r++) {
        const a = roundSpec({ mode: 'daily', seed: `daily:${key(i)}` }, r);
        const b = roundSpec({ mode: 'daily', seed: `daily:${key(i + 1)}` }, r);
        if (a.kind === 'question' && b.kind === 'question') expect(a.qid).not.toBe(b.qid);
      }
    }
  });
});

describe('i18n hygiene', () => {
  it('every UI string is used somewhere in the app', async () => {
    const { readFileSync, readdirSync } = await import('node:fs');
    const i18n = readFileSync('src/core/messages.ts', 'utf8');
    const block = i18n.slice(i18n.indexOf('const UI = {'), i18n.indexOf('} as const;'));
    const keys = [...block.matchAll(/^ {2}([a-zA-Z0-9_]+): \{/gm)].map((m) => m[1]);
    const files = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : e.name.endsWith('.ts') && e.name !== 'messages.ts' ? [`${dir}/${e.name}`] : []));
    const src = files('src').map((f) => readFileSync(f, 'utf8')).join('\n') + i18n.slice(i18n.indexOf('} as const;'));
    const unused = keys.filter((k) => !src.includes(`'${k}'`));
    expect(keys.length).toBeGreaterThan(40);
    expect(unused).toEqual([]);
  });
});

describe('freshness', () => {
  it('counts questions shipped this week and tags them new for two weeks', async () => {
    const { newThisWeek, isNewQuestion, NEW_DAYS } = await import('../src/core/engine');
    const q = QUESTIONS.find((x) => x.added)!;
    expect(newThisWeek(q.added!)).toBeGreaterThan(0);
    expect(isNewQuestion(q, q.added!)).toBe(true);
    const later = new Date(Date.parse(q.added!) + NEW_DAYS * 86400000).toISOString().slice(0, 10);
    expect(isNewQuestion(q, later)).toBe(false);
    expect(isNewQuestion(q, '2020-01-01')).toBe(false);
    const old = QUESTIONS.find((x) => !x.added)!;
    expect(isNewQuestion(old, q.added!)).toBe(false);
  });
});
