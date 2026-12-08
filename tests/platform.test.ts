// Rules that keep the game portable and consistent: a DOM-free core, Radix tokens, complete locales.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { COLORS, PAIRS, RADIX, contrast, cssVars } from '../src/core/tokens';
import { missingKeys, allStrings, type LocaleFile } from '../src/core/strings';
import { LANGS } from '../src/core/messages';
import { META } from '../src/core/seo';

const files = (dir: string, ext: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(`${dir}/${e.name}`, ext) : e.name.endsWith(ext) ? [`${dir}/${e.name}`] : [],
  );

describe('platform-free core', () => {
  it('src/core never touches the DOM, storage or the browser', () => {
    const banned = /\b(document|window|localStorage|sessionStorage|navigator|location|HTMLElement|requestAnimationFrame|fetch)\b/;
    for (const f of files('src/core', '.ts')) {
      const code = readFileSync(f, 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
      expect(code, f).not.toMatch(banned);
      for (const m of code.matchAll(/from '([^']+)'/g)) expect(m[1], `${f} imports ${m[1]}`).toMatch(/^\.\//);
    }
  });
});

describe('design tokens', () => {
  it('every token is a Radix step', () => {
    const radix = new Set(Object.values(RADIX));
    for (const [k, v] of Object.entries(COLORS)) expect(radix.has(v as never), k).toBe(true);
  });

  it('text pairs meet WCAG contrast', () => {
    for (const [fg, bg, min] of PAIRS) expect(contrast(COLORS[fg], COLORS[bg]), `${fg} on ${bg}`).toBeGreaterThanOrEqual(min);
  });

  it('components use tokens, not hex values', () => {
    const shell = ['public/404.html', 'public/privacy.html', ...files('src', '.css'), ...files('src/ui', '.ts'), ...files('src/screens', '.ts'), 'src/card.ts', 'src/main.ts'];
    for (const f of shell) expect(readFileSync(f, 'utf8'), f).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
    expect(cssVars()).toContain('--c-brand:');
  });
});

describe('locales', () => {
  for (const l of ['fr', 'es'] as const) {
    it(`${l} covers every string and keeps placeholders`, () => {
      const file = JSON.parse(readFileSync(`src/core/locales/${l}.json`, 'utf8')) as LocaleFile;
      expect(missingKeys(file)).toEqual([]);
      const keys = new Set(allStrings().map(([k]) => k));
      expect(Object.keys(file).filter((k) => !keys.has(k))).toEqual([]);
      for (const [k, v] of allStrings()) {
        for (const ph of v.en.match(/\{[a-z]+\}/g) ?? []) expect(file[k], `${l} ${k}`).toContain(ph);
        expect(file[k], `${l} ${k}`).not.toMatch(/—|–|--/);
      }
    });
  }

  it('every locale has page metadata', () => {
    for (const l of LANGS) expect(META[l].title && META[l].description).toBeTruthy();
  });
});

describe('answer order', () => {
  it('puts the top-Vibes answer in each position about a third of the time', async () => {
    const { answerOrder } = await import('../src/core/order');
    const { QUESTIONS } = await import('../src/core/content');
    const pos = [0, 0, 0];
    let n = 0;
    for (let d = 0; d < 60; d++)
      for (let r = 1; r <= 9; r++) {
        const q = QUESTIONS[(d * 9 + r) % QUESTIONS.length];
        const best = q.opts.reduce((b, o, i) => (o.v > q.opts[b].v ? i : b), 0);
        pos[answerOrder(`daily:2026-12-${d}`, r, q.opts.length).indexOf(best)]++;
        n++;
      }
    for (const p of pos) expect(p / n).toBeGreaterThan(0.25);
    expect(answerOrder('x', 1, 3)).toEqual(answerOrder('x', 1, 3));
    expect([...answerOrder('x', 1, 3)].sort()).toEqual([0, 1, 2]);
  });
});
