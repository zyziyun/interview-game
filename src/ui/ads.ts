// AdSense, off until the owner fills both IDs in config.ts.
import { CONFIG, isSet } from '../config';
import { t } from '../core/messages';
import { app, esc } from './dom';

const adsOn = () => isSet(CONFIG.adsenseClient) && isSet(CONFIG.adsenseSlot);

/** Renders nothing until the owner fills in AdSense IDs in config.ts. */
export function adSlot(): string {
  if (!adsOn()) return '';
  return `<aside class="ad" data-testid="ad-slot"><span class="ad-label">${t('adLabel')}</span><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(CONFIG.adsenseClient)}" data-ad-slot="${esc(CONFIG.adsenseSlot)}" data-ad-format="auto" data-full-width-responsive="true"></ins></aside>`;
}

/** Asks AdSense to fill the slot that the result screen just rendered. */
export function fillAd() {
  if (!app.querySelector('ins.adsbygoogle')) return;
  try {
    const w = window as unknown as { adsbygoogle?: unknown[] };
    (w.adsbygoogle = w.adsbygoogle || []).push({});
  } catch {
    /* ad blockers throw here; the game does not care */
  }
}

export function loadAdsense() {
  if (!adsOn()) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(CONFIG.adsenseClient)}`;
  s.crossOrigin = 'anonymous';
  document.head.appendChild(s);
}
