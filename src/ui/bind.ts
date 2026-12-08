// Event wiring shared by several screens.
import { dateKey } from '../rng';
import { getLang, setLang, t, type Lang } from '../i18n';
import { track } from '../analytics';
import { app, params } from './dom';
import { S } from '../state';

export function today(): string {
  return params.get('day') ?? dateKey();
}

export function bindLang() {
  app.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      setLang(b.dataset.lang as Lang);
      document.title = `${t('title')} · ${getLang() === 'zh' ? '面试求生小游戏' : 'the interview survival game'}`;
      S.rerender();
    }),
  );
}

export function bindFooter() {
  app.querySelectorAll<HTMLAnchorElement>('[data-track]').forEach((a) => a.addEventListener('click', () => track(a.dataset.track!)));
}

