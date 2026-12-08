// Small line icons drawn in currentColor, so they follow the tokens and look the same on every platform.
const svg = (body: string, cls: string) =>
  `<svg class="ico ${cls}" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" stroke-linejoin="miter">${body}</svg>`;

export const ICON = {
  inbox: svg('<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 4h14l2 9v7H3v-7z"/>', 'ico-inbox'),
  mail: svg('<rect x="3" y="5" width="18" height="14"/><path d="M3 6l9 7 9-7"/>', 'ico-mail'),
  star: svg('<path d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z" fill="currentColor"/>', 'ico-star'),
  hit: svg('<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5L19 19M19 5l-3.5 3.5M8.5 15.5L5 19"/>', 'ico-hit'),
  clip: svg('<path d="M8 12V6a4 4 0 0 1 8 0v10a6 6 0 0 1-12 0V8"/>', 'ico-clip'),
  bolt: svg('<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor" stroke-width="1.5"/>', 'ico-bolt'),
  left: svg('<path d="M15 4l-8 8 8 8" stroke-width="4"/>', 'ico-arrow'),
  right: svg('<path d="M9 4l8 8-8 8" stroke-width="4"/>', 'ico-arrow'),
};

/** Hits and caught emails, as shown in the inbox header and its recap. */
export const scoreLine = (hits: number, caught: number, mid = '') =>
  `<span class="sc-hit">${ICON.hit} ${hits}</span>${mid} · <span class="sc-star">${ICON.star} ${caught}</span>`;
