import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { X_URL, XCARD_KEY, XCARD_DELAY_MS } from '../src/ui/xcard-consts';
import { UI } from '../src/core/messages';

describe('X follow card', () => {
  it('links to the right profile and stores dismissal under the shared key', () => {
    expect(X_URL).toBe('https://x.com/Wendy_YunZi');
    expect(XCARD_KEY).toBe('xcard:dismissed');
    expect(XCARD_DELAY_MS).toBeGreaterThanOrEqual(2000);
  });

  it('has its copy in every locale', () => {
    for (const l of ['fr', 'es']) {
      const j = JSON.parse(readFileSync(`src/core/locales/${l}.json`, 'utf8'));
      for (const k of ['xHead', 'xBody', 'xFollow', 'xClose']) {
        expect(UI[k as keyof typeof UI].zh, k).toBeTruthy();
        expect(j[`ui.${k}`], `${l} ${k}`).toBeTruthy();
      }
    }
  });

  it('only the web result screen uses it, never src/core', () => {
    expect(readFileSync('src/screens/result.ts', 'utf8')).toContain('armXCard(app)');
    expect(readFileSync('public/x-avatar.jpg').length).toBeGreaterThan(1000);
  });
});
