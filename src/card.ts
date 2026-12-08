// Draws the 1080x1350 share card. 4:5 works on X and in a 小红书 3:4 frame.
import type { RunState } from './engine';
import { bestMoment, endingOf, questionById, roundsSurvived } from './engine';
import { t, tl, getLang } from './i18n';
import { dailyNumber } from './rng';
import { CONFIG } from './config';

export const CARD_W = 1080;
export const CARD_H = 1350;

const C = {
  paper: '#f5f1e8',
  ink: '#1c2233',
  navy: '#1f2d4d',
  sage: '#8fae8b',
  red: '#d4432c',
  gold: '#e2b23c',
  mute: '#7a7f8c',
  line: '#e2dccd',
};

const FONT = '-apple-system, "SF Pro Display", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Segoe UI", Roboto, sans-serif';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const zh = /[一-鿿]/.test(text);
  const tokens = zh ? Array.from(text) : text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const tok of tokens) {
    const tryLine = cur ? (zh ? cur + tok : cur + ' ' + tok) : tok;
    if (ctx.measureText(tryLine).width > maxW && cur) {
      lines.push(cur);
      cur = tok;
    } else cur = tryLine;
  }
  if (cur) lines.push(cur);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function trailColors(run: RunState): string[] {
  return run.history
    .filter((h) => h.kind !== 'offer')
    .map((h) => {
      if (h.kind === 'dodge') return (h.hits ?? 0) === 0 ? C.sage : (h.hits ?? 0) <= 2 ? C.gold : C.red;
      if (h.choice === undefined || h.choice < 0) return C.ink;
      const opt = questionById(h.qid!).opts[h.choice];
      if (opt.s > 0) return C.sage;
      if (opt.v >= 10) return C.navy;
      return C.gold;
    });
}

export function drawCard(canvas: HTMLCanvasElement, run: RunState, ms: number) {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d')!;
  const ending = endingOf(run)!;
  const zh = getLang() === 'zh';
  const P = 84;

  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Header band
  ctx.fillStyle = C.navy;
  ctx.fillRect(0, 0, CARD_W, 170);
  ctx.fillStyle = '#fff';
  ctx.font = `800 58px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(zh ? '第九轮面试' : 'ROUND NINE', P, 88);
  ctx.font = `600 34px ${FONT}`;
  ctx.textAlign = 'right';
  const label =
    run.mode === 'daily'
      ? `${t('daily_n')} #${dailyNumber(run.day!)}`
      : `${t('endlessLabel')} · ${roundsSurvived(run)} ${t('rounds')}`;
  ctx.fillText(label, CARD_W - P, 88);
  ctx.textAlign = 'left';

  // Stamp
  const stampColor = ending.tone === 'win' ? '#2f7d4f' : ending.tone === 'weird' ? C.navy : C.red;
  ctx.save();
  ctx.translate(CARD_W / 2, 360);
  ctx.rotate(-0.06);
  ctx.font = `900 ${zh ? 104 : 92}px ${FONT}`;
  const title = zh ? tl(ending.title) : tl(ending.title).toUpperCase();
  let tw = ctx.measureText(title).width;
  let size = zh ? 104 : 92;
  while (tw > CARD_W - 2 * P - 80 && size > 40) {
    size -= 4;
    ctx.font = `900 ${size}px ${FONT}`;
    tw = ctx.measureText(title).width;
  }
  const bw = tw + 80;
  const bh = size + 70;
  ctx.strokeStyle = stampColor;
  ctx.lineWidth = 10;
  roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 18);
  ctx.stroke();
  ctx.lineWidth = 3;
  roundRect(ctx, -bw / 2 + 14, -bh / 2 + 14, bw - 28, bh - 28, 10);
  ctx.stroke();
  ctx.fillStyle = stampColor;
  ctx.textAlign = 'center';
  ctx.fillText(title, 0, 4);
  ctx.restore();
  ctx.textAlign = 'left';

  // Body
  ctx.fillStyle = C.ink;
  ctx.font = `500 44px ${FONT}`;
  let y = 540;
  for (const line of wrap(ctx, tl(ending.body), CARD_W - 2 * P)) {
    ctx.fillText(line, P, y);
    y += 62;
  }

  // Meters
  y = Math.max(y + 20, 690);
  const meter = (name: string, val: number, color: string, yy: number) => {
    ctx.fillStyle = C.mute;
    ctx.font = `600 32px ${FONT}`;
    ctx.fillText(name, P, yy);
    ctx.textAlign = 'right';
    ctx.fillStyle = C.ink;
    ctx.font = `800 36px ${FONT}`;
    ctx.fillText(String(val), CARD_W - P, yy);
    ctx.textAlign = 'left';
    ctx.fillStyle = C.line;
    roundRect(ctx, P, yy + 30, CARD_W - 2 * P, 22, 11);
    ctx.fill();
    ctx.fillStyle = color;
    roundRect(ctx, P, yy + 30, Math.max(22, ((CARD_W - 2 * P) * val) / 100), 22, 11);
    ctx.fill();
  };
  meter(t('vibes'), run.vibes, C.navy, y);
  meter(t('sanity'), run.sanity, C.sage, y + 90);
  y += 200;

  // Round trail, one square per round
  const colors = trailColors(run).slice(0, 27);
  const sq = colors.length > 9 ? 52 : 72;
  const gap = 14;
  const perRow = Math.floor((CARD_W - 2 * P + gap) / (sq + gap));
  colors.forEach((c, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    ctx.fillStyle = c;
    roundRect(ctx, P + col * (sq + gap), y + row * (sq + gap), sq, sq, 12);
    ctx.fill();
  });
  y += Math.ceil(colors.length / perRow) * (sq + gap) + 36;

  // Best quote
  const best = bestMoment(run);
  if (best && y < 1120) {
    const q = questionById(best.qid);
    const said = `${t('iSaid')}${zh ? '：' : ': '}${tl(q.opts[best.choice].a)}`;
    const quote = `Rachel${zh ? '：「' : ': "'}${tl(q.opts[best.choice].r)}${zh ? '」' : '"'}`;
    const room = Math.max(2, Math.floor((CARD_H - 200 - y) / 46));
    ctx.font = `600 34px ${FONT}`;
    ctx.fillStyle = C.ink;
    const saidLines = wrap(ctx, said, CARD_W - 2 * P).slice(0, room > 3 ? 2 : 1);
    for (const line of saidLines) {
      ctx.fillText(line, P, y);
      y += 46;
    }
    ctx.font = `italic 600 34px ${FONT}`;
    ctx.fillStyle = C.navy;
    for (const line of wrap(ctx, quote, CARD_W - 2 * P).slice(0, Math.max(1, room - saidLines.length))) {
      ctx.fillText(line, P, y);
      y += 46;
    }
  }

  // Footer
  ctx.fillStyle = C.line;
  ctx.fillRect(P, CARD_H - 170, CARD_W - 2 * P, 3);
  ctx.fillStyle = C.ink;
  ctx.font = `700 38px ${FONT}`;
  ctx.fillText(t('cardCta'), P, CARD_H - 112);
  ctx.fillStyle = C.mute;
  ctx.font = `500 30px ${FONT}`;
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  ctx.fillText(CONFIG.siteUrl.replace(/^https?:\/\//, ''), P, CARD_H - 62);
  ctx.textAlign = 'right';
  ctx.fillText(`${mins}:${String(secs).padStart(2, '0')}`, CARD_W - P, CARD_H - 62);
  ctx.textAlign = 'left';
}

export function cardBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((res) => canvas.toBlob((b) => res(b), 'image/png'));
}
