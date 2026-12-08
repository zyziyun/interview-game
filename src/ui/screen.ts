// Every screen mounts the same way: stop old timers, remember how to redraw, render, wire the shared controls.
import { app, focusScreen } from './dom';
import { clearTimers } from './timers';
import { bindFooter, bindLang } from './bind';
import { S } from '../state';

/**
 * Renders a screen. `redraw` runs when the language changes; pass null while a timer is running,
 * which also locks the language switch so the clock stays honest.
 */
export function screen(html: string, redraw: (() => void) | null) {
  clearTimers();
  S.rerender = redraw ?? (() => {});
  app.innerHTML = html;
  if (redraw) bindLang();
  else app.querySelectorAll<HTMLSelectElement>('select[data-lang]').forEach((s) => (s.disabled = true));
  bindFooter();
  focusScreen();
}
