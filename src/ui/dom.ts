// Small DOM and text helpers shared by every screen.
import { getLang, t } from '../core/messages';

export const app = document.getElementById('app')!;
export const params = new URLSearchParams(location.search);
/** ?fast=1 shortens every wait, for tests and demos. */
export const FAST = params.get('fast') === '1';

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Full-width colon with no space in 中文, colon plus space in English. */
export const colon = () => (getLang() === 'zh' ? '：' : getLang() === 'fr' ? '\u202F: ' : ': ');

/** Bold the words a rule turns on, so the eye lands on them first. */
const EXTRA_WORDS = ['ghosted', 'timer', '石沉大海', '倒计时', 'chrono', 'ghoster', 'ghosting'];
const escRe = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const emph = (s: string) => {
  const words = [t('vibes'), t('sanity'), ...EXTRA_WORDS].map(escRe).join('|');
  return esc(s).replace(new RegExp(`(${words})`, 'g'), '<b>$1</b>');
};

/** Move focus to the new screen so screen readers announce it. */
export function focusScreen() {
  const main = app.querySelector<HTMLElement>('main');
  if (!main) return;
  main.tabIndex = -1;
  main.focus({ preventScroll: true });
}
