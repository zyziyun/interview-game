// What a finished run says about itself: the challenge link, the paste text and the "why" line.
import { encodeChallenge, endingOf, roundsSurvived, VIBES_PASS, SANITY_FLOOR, type RunState } from '../core/engine';
import { dailyNumber } from '../core/rng';
import { getLang, t, tl } from '../core/messages';
import { LOCALE_PATH } from '../core/seo';
import { trail } from '../core/progress';
import { CONFIG } from '../config';
import { colon } from './dom';

export function shareUrl(r: RunState): string {
  const code = encodeChallenge({
    ending: r.ending!,
    vibes: r.vibes,
    sanity: r.sanity,
    mode: r.mode,
    num: r.mode === 'daily' ? dailyNumber(r.day!) : roundsSurvived(r),
  });
  // The friend lands in the sharer's language; their own saved choice still wins on later visits.
  return `${CONFIG.siteUrl}${LOCALE_PATH[getLang()]}?c=${code}`;
}

/** One line on why this ending happened, using the same thresholds as the engine. */
export function whyLine(r: RunState): string {
  if (r.mode === 'endless') return t('whyEndless').replace('{n}', String(roundsSurvived(r)));
  if (r.history.some((h) => h.kind === 'offer' && h.offer === 'decline')) return t('whyDecline');
  return t('why')
    .replace('{v}', String(r.vibes))
    .replace('{vp}', String(VIBES_PASS))
    .replace('{s}', String(r.sanity))
    .replace('{sf}', String(SANITY_FLOOR));
}

export function shareText(r: RunState): string {
  const ending = endingOf(r)!;
  const head =
    r.mode === 'daily'
      ? `${t('title')} #${dailyNumber(r.day!)}${colon()}${tl(ending.title)}`
      : `${t('title')} ${t('endlessLabel')}${colon()}${roundsSurvived(r)} ${t('rounds')}`;
  return `${head}\n${trail(r)}\n${t('vibes')} ${r.vibes} · ${t('sanity')} ${r.sanity}`;
}
