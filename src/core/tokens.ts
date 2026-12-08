// Design tokens, platform free. Every color comes from Radix Colors v3, light scales:
// https://www.radix-ui.com/colors
// Brand: tomato. Neutral: sand. Semantic: tomato (bad), amber (warn), grass (good).
// Indigo is a data color only: it marks "sold out" answers and the hiring manager round.
// The web shell turns these into CSS custom properties; a mini game shell can read them directly.

/** The Radix steps this app uses, copied verbatim from @radix-ui/colors 3.0.0. */
export const RADIX = {
  sand1: '#fdfdfc',
  sand4: '#e9e8e6',
  sand9: '#8d8d86',
  sand11: '#63635e',
  sand12: '#21201c',
  tomato4: '#ffdcd3',
  tomato10: '#dd4425',
  tomato11: '#d13415',
  tomato12: '#5c271f',
  amber2: '#fefbe9',
  amber4: '#ffee9c',
  amber9: '#ffc53d',
  amber12: '#4f3422',
  grass4: '#daf1db',
  grass11: '#2a7e3b',
  grass12: '#203c25',
  indigo9: '#3e63dd',
  white: '#ffffff',
} as const;

const R = RADIX;

/** Semantic colors. Components use these names, never a hex value. */
export const COLORS = {
  paper: R.amber2, // page background, warm cream
  card: R.sand1, // raised surfaces
  surface: R.white, // inputs, answers, tracks
  avatarBg: R.sand4,
  ink: R.sand12, // text, borders, shadows
  mute: R.sand11, // secondary text
  faint: R.sand9, // sealed or disabled text, large only
  onSolid: R.white, // text on brand, ink and grass fills
  brand: R.tomato11, // primary buttons and the stamp
  brandHover: R.tomato10,
  bad: R.tomato11,
  badSoft: R.tomato4,
  badText: R.tomato12,
  warn: R.amber9, // fill with ink text
  warnSoft: R.amber4,
  warnText: R.amber12,
  good: R.grass11,
  goodSoft: R.grass4,
  goodText: R.grass12,
  data: R.indigo9,
} as const;

export type ColorName = keyof typeof COLORS;

/** Round types get their own tile color so the loop feels like it moves. */
export const SLOT_COLORS: Record<string, ColorName> = {
  recruiter: 'brand',
  hm: 'data',
  coding: 'ink',
  culture: 'warn',
  calibration: 'badText',
  final: 'good',
  inbox: 'mute',
};

/** Text color for each slot tile, chosen for contrast against its fill. */
export const SLOT_TEXT: Record<string, ColorName> = {
  culture: 'ink',
};

export const TYPE = { xs: 15, s: 17, body: 18, m: 20, l: 24, xl: 32 } as const;

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

/** `:root{...}` with one custom property per token, injected into the page at build time. */
export function cssVars(): string {
  const lines = [
    ...Object.entries(COLORS).map(([k, v]) => `--c-${kebab(k)}:${v}`),
    ...Object.entries(TYPE).map(([k, v]) => `--fs-${k}:${v}px`),
  ];
  const slots = Object.entries(SLOT_COLORS).map(([slot, bg]) => {
    const fg = SLOT_TEXT[slot] ?? 'onSolid';
    return `.tile[data-slot='${slot}']{--tile-bg:var(--c-${kebab(bg)});--tile-fg:var(--c-${kebab(fg)})}`;
  });
  return `:root{${lines.join(';')}}${slots.join('')}`;
}

// WCAG 2.x relative luminance and contrast ratio.
function lum(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

export function contrast(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Text and background pairs that appear in the UI, with the WCAG level each must meet. */
export const PAIRS: [fg: ColorName, bg: ColorName, min: number][] = [
  ['ink', 'paper', 4.5],
  ['ink', 'card', 4.5],
  ['mute', 'paper', 4.5],
  ['mute', 'card', 4.5],
  ['onSolid', 'brand', 4.5],
  ['onSolid', 'ink', 4.5],
  ['onSolid', 'good', 4.5],
  ['onSolid', 'data', 4.5],
  ['onSolid', 'badText', 4.5],
  ['onSolid', 'mute', 4.5],
  ['ink', 'warn', 4.5],
  ['ink', 'warnSoft', 4.5],
  ['badText', 'badSoft', 4.5],
  ['warnText', 'warnSoft', 4.5],
  ['goodText', 'goodSoft', 4.5],
  ['good', 'paper', 4.5],
  ['warnText', 'paper', 4.5],
  ['bad', 'paper', 4.5],
  ['faint', 'paper', 3],
];
