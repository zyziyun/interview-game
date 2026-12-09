// The ending: stamp, what happened, why, and every way to share it.
import {
  questionById,
  roundsSurvived,
  endingOf,
  bestMoment,
} from '../core/engine';
import { dailyNumber } from '../core/rng';
import { t, tl } from '../core/messages';
import { recordDaily, recordEnding, recordEndless } from '../core/progress';
import { saveProgress } from '../ui/storage';
import { drawCard, cardBlob, loadRachel } from '../card';
import { track } from '../analytics';
import { app, colon, esc, params } from '../ui/dom';
import { clock } from '../ui/timers';
import { footerLinks, langToggle } from '../ui/hud';
import { shareText, shareUrl, whyLine } from '../ui/share';
import { adSlot, fillAd } from '../ui/ads';
import { armXCard, xCard } from '../ui/xcard';
import { S } from '../state';
import { screen } from '../ui/screen';
import { home } from './home';
import { start } from './round';

export function result(replay: boolean) {
  if (!replay) {
    if (S.run!.mode === 'daily') S.progress = recordDaily(S.progress, S.run!.day!, S.run!, clock.ms);
    else S.progress = recordEndless(S.progress, roundsSurvived(S.run!));
    S.progress = recordEnding(S.progress, S.run!.ending!);
    saveProgress(S.progress);
    track('end', { ending: S.run!.ending!, mode: S.run!.mode });
  }
  const ending = endingOf(S.run!)!;
  const best = bestMoment(S.run!);
  const bestLine = best ? tl(questionById(best.qid).opts[best.choice].r) : '';
  const head =
    S.run!.mode === 'daily'
      ? `${t('daily_n')} #${dailyNumber(S.run!.day!)}`
      : `${t('endlessLabel')} · ${tl(ending.title)}`;
  const stampText = S.run!.mode === 'endless' ? `${roundsSurvived(S.run!)} ${t('roundsBig')}` : tl(ending.title);
  screen(`<main class="screen result" data-testid="result" data-ending="${ending.id}">
    <div class="topbar"><span class="brand"><span class="nine">9</span>${t('title')}</span>${langToggle()}</div>
    <p class="result-head">${esc(head)}</p>
    <h1 class="stamp ${ending.tone}" data-testid="ending-title">${esc(stampText)}</h1>
    <p class="result-body" data-testid="ending-body">${esc(tl(ending.body))}</p>
    <div class="share-grid">
      <button class="btn primary" id="share" data-testid="share">${t('share')}</button>
      <button class="btn ghost" id="save">${t('save')}</button>
      <button class="btn ghost" id="copy" data-testid="copy">${t('copy')}</button>
      <a class="btn ghost" id="postx" target="_blank" rel="noopener">${t('postX')}</a>
    </div>
    ${
      best
        ? `<blockquote class="result-quote"><p class="said">${t('iSaid')}${colon()}${esc(tl(questionById(best.qid).opts[best.choice].a))}</p><p class="rachel">Rachel${colon()}${esc(bestLine)}</p></blockquote>`
        : ''
    }
    <p class="result-why" data-testid="why">${esc(whyLine(S.run!))}</p>
    <figure class="card-preview"><img id="cardimg" alt="${esc(`${tl(ending.title)}. ${tl(ending.body)}${best ? ` Rachel${colon()}${bestLine}` : ''}`)}" data-testid="card-img"/></figure>
    <div class="cta row">
      ${S.run!.mode === 'daily' ? `<button class="btn ghost" id="toendless">${t('playEndless')}</button>` : `<button class="btn ghost" id="again">${t('again')}</button>`}
      <button class="btn ghost" id="home">${t('home')}</button>
    </div>
    ${xCard()}
    ${adSlot()}
    <footer class="foot">${footerLinks()}<p>${t('fiction')}</p></footer>
    <canvas id="card" hidden></canvas>
  </main>`, () => result(true));
  fillAd();
  armXCard(app);
  const canvas = app.querySelector<HTMLCanvasElement>('#card')!;
  const img = app.querySelector<HTMLImageElement>('#cardimg')!;
  drawCard(canvas, S.run!);
  img.src = canvas.toDataURL('image/png');
  // Redraw once Rachel's face has loaded. The first draw keeps the screen instant.
  const shown = S.run!;
  loadRachel().then((face) => {
    if (S.run !== shown || !img.isConnected) return;
    drawCard(canvas, shown, face);
    img.src = canvas.toDataURL('image/png');
  });
  const url = shareUrl(S.run!);
  const text = shareText(S.run!);
  const fileName = `round-nine-${S.run!.mode === 'daily' ? dailyNumber(S.run!.day!) : 'endless'}.png`;
  const x = app.querySelector<HTMLAnchorElement>('#postx')!;
  x.href = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  x.addEventListener('click', () => track('share', { via: 'x' }));
  const save = async () => {
    const blob = await cardBlob(canvas);
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    track('share', { via: 'save' });
  };
  app.querySelector('#save')!.addEventListener('click', save);
  app.querySelector('#share')!.addEventListener('click', async () => {
    const blob = await cardBlob(canvas);
    const file = blob ? new File([blob], fileName, { type: 'image/png' }) : null;
    const data: ShareData = { text: `${text}\n${url}` };
    if (file && navigator.canShare?.({ files: [file] })) data.files = [file];
    if (navigator.share) {
      try {
        await navigator.share(data);
        track('share', { via: data.files ? 'native-file' : 'native' });
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
      }
    }
    await save();
  });
  const copyBtn = app.querySelector<HTMLButtonElement>('#copy')!;
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      copyBtn.textContent = t('copied');
      track('share', { via: 'copy' });
    } catch {
      prompt('', `${text}\n${url}`);
    }
  });
  app.querySelector('#home')!.addEventListener('click', () => {
    history.replaceState(null, '', location.pathname);
    params.delete('c');
    home();
  });
  app.querySelector('#toendless')?.addEventListener('click', () => start('endless'));
  app.querySelector('#again')?.addEventListener('click', () => start('endless'));
}

