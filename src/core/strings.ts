// Every translatable string in the game, under a stable key. fr and es locale files use these keys.
// Keys follow ids where content has them, so adding a question never shifts another one's key.
import { UI, LANGS, type L, type Lang } from './messages';
import { QUESTIONS, SLOT_INVITES, SLOT_TITLES, TIMEOUT_REACTIONS, EMAILS, OFFERS, ENDINGS } from './content';
import { HINTS, RISK, INBOX_LINES, INBOX_HIT_LINE } from './lines';

export function allStrings(): [string, L][] {
  const out: [string, L][] = [];
  const add = (k: string, v: L) => out.push([k, v]);
  for (const [k, v] of Object.entries(UI)) add(`ui.${k}`, v as L);
  for (const [k, v] of Object.entries(SLOT_INVITES)) add(`invite.${k}`, v);
  for (const [k, v] of Object.entries(SLOT_TITLES)) add(`slot.${k}`, v);
  for (const q of QUESTIONS) {
    add(`q.${q.id}.q`, q.q);
    q.opts.forEach((o, i) => {
      add(`q.${q.id}.${i}.a`, o.a);
      add(`q.${q.id}.${i}.r`, o.r);
    });
  }
  TIMEOUT_REACTIONS.forEach((v, i) => add(`timeout.${i}`, v));
  EMAILS.forEach((e, i) => add(`email.${i}`, e.text));
  for (const o of OFFERS) {
    add(`offer.${o.id}.company`, o.company);
    o.lines.forEach((l, i) => add(`offer.${o.id}.${i}`, l));
  }
  for (const e of Object.values(ENDINGS)) {
    add(`ending.${e.id}.title`, e.title);
    add(`ending.${e.id}.body`, e.body);
    add(`ending.${e.id}.friend`, e.friend);
  }
  for (const [k, v] of Object.entries(HINTS)) add(`hint.${k}`, v);
  for (const [k, v] of Object.entries(RISK)) add(`risk.${k}`, v);
  for (const [band, list] of Object.entries(INBOX_LINES)) list.forEach((v, i) => add(`inbox.${band}.${i}`, v));
  add('inbox.hit', INBOX_HIT_LINE);
  return out;
}

export type LocaleFile = Record<string, string>;

/** Writes a locale file's strings onto the content objects. Missing keys fall back to English at render time. */
export function loadLocale(lang: Exclude<Lang, 'en' | 'zh'>, file: LocaleFile) {
  for (const [k, v] of allStrings()) if (file[k]) (v as Record<Lang, string>)[lang] = file[k];
}

/** Keys a locale file is missing, for tests and the translation workflow. */
export const missingKeys = (file: LocaleFile) => allStrings().filter(([k]) => !file[k]).map(([k]) => k);

export { LANGS };
