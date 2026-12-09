// "Follow on X" card for the web build. It appears a few seconds after a finished run,
// inline under the result so it never covers the share buttons or the ad slot.
// Mini game shells must not import this: those platforms reject external links.
import { t } from '../core/messages';
import { esc } from './dom';
import { later } from './timers';

import { XCARD_DELAY_MS, XCARD_KEY, X_HANDLE, X_URL } from './xcard-consts';

const X_LOGO =
  '<svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';

export function xDismissed(): boolean {
  try {
    return localStorage.getItem(XCARD_KEY) === '1';
  } catch {
    return false;
  }
}

function dismiss() {
  try {
    localStorage.setItem(XCARD_KEY, '1');
  } catch {
    /* private mode */
  }
}

/** Markup for the card, hidden until armXCard reveals it. Empty once dismissed. */
export function xCard(): string {
  if (xDismissed()) return '';
  return `<aside class="xcard" id="xcard" data-testid="xcard" aria-labelledby="xcard-head" hidden>
    <button class="xcard-close" id="xcard-close" type="button" aria-label="${esc(t('xClose'))}" data-testid="xcard-close">×</button>
    <div class="xcard-who">
      <img class="xcard-avatar" src="/x-avatar.jpg" width="56" height="56" alt="" loading="lazy" decoding="async"/>
      <p><strong>@${X_HANDLE}</strong><span lang="en">Software engineer, for now</span></p>
    </div>
    <p class="xcard-head" id="xcard-head">${esc(t('xHead'))}</p>
    <p class="xcard-body">${esc(t('xBody'))}</p>
    <a class="btn xcard-follow" id="xcard-follow" data-testid="xcard-follow" href="${X_URL}" target="_blank" rel="noopener">${X_LOGO}<span>${esc(t('xFollow'))} @${X_HANDLE}</span></a>
  </aside>`;
}

/** Reveals the card after the delay and wires close, Esc and Follow. */
export function armXCard(root: ParentNode, delay = XCARD_DELAY_MS) {
  const card = root.querySelector<HTMLElement>('#xcard');
  if (!card) return;
  const close = () => {
    dismiss();
    card.remove();
    if (window.onkeydown === onKey) window.onkeydown = null;
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  };
  card.querySelector('#xcard-close')!.addEventListener('click', close);
  card.querySelector('#xcard-follow')!.addEventListener('click', () => {
    dismiss();
    setTimeout(() => card.remove(), 0);
  });
  later(() => {
    if (!card.isConnected) return;
    card.hidden = false;
    card.classList.add('in');
    window.onkeydown = onKey;
  }, delay);
}
