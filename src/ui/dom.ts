// Small DOM and text helpers shared by every screen.
import { getLang } from '../i18n';

export const app = document.getElementById('app')!;
export const params = new URLSearchParams(location.search);
/** ?fast=1 shortens every wait, for tests and demos. */
export const FAST = params.get('fast') === '1';

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Full-width colon with no space in 中文, colon plus space in English. */
export const colon = () => (getLang() === 'zh' ? '：' : ': ');

/** Bold the words a rule turns on, so the eye lands on them first. */
const KEY_WORDS = /(Vibes|Sanity|ghosted|timer|印象分|理智|石沉大海|倒计时)/g;
export const emph = (s: string) => esc(s).replace(KEY_WORDS, '<b>$1</b>');

/** Move focus to the new screen so screen readers announce it. */
export function focusScreen() {
  const main = app.querySelector<HTMLElement>('main');
  if (!main) return;
  main.tabIndex = -1;
  main.focus({ preventScroll: true });
}
