// Draws the 1080x1350 share card. 4:5 works on X and in a 小红书 3:4 frame.
import type { RunState } from './engine';
import { bestMoment, endingOf, questionById, roundsSurvived } from './engine';
import { t, tl, getLang } from './i18n';
import { dailyNumber } from './rng';
import { CONFIG } from './config';
import { rachelSvg } from './avatar';

export const CARD_W = 1080;
export const CARD_H = 1350;

const C = {
  paper: '#f5f1e8',
  ink: '#1c2233',
  navy: '#1f2d4d',
  sage: '#8fae8b',
  red: '#d4432c',
  gold: '#e2b23c',
  mute: '#5c6170',
  line: '#e2dccd',
};

const FONT = '-apple-system, "SF Pro Display", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Segoe UI", Roboto, sans-serif';

const NO_LINE_START = '，。、；：！？」』）》,.!?:;)';

let rachelImg: HTMLImageElement | null = null;
/** Loads Rachel's face once, so the card can carry the character. */
export function loadRachel(): Promise<HTMLImageElement> {
  if (rachelImg?.complete) return Promise.resolve(rachelImg);
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(img);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(rachelSvg('unimpressed', 240).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}`;
    rachelImg = img;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const zh = /[一-鿿]/.test(text);
  const tokens = zh ? Array.from(text) : text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const tok of tokens) {
    const tryLine = cur ? (zh ? cur + tok : cur + ' ' + tok) : tok;
    // Chinese line-start rule: closing punctuation never starts a line.
    const noBreak = zh && NO_LINE_START.includes(tok);
    if (ctx.measureText(tryLine).width > maxW && cur && !noBreak) {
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

export function drawCard(canvas: HTMLCanvasElement, run: RunState, face?: HTMLImageElement) {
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
      : `${t('endlessLabel')} · ${tl(ending.title)}`;
  ctx.fillText(label, CARD_W - P, 88);
  ctx.textAlign = 'left';

  // Stamp
  const stampColor = ending.tone === 'win' ? '#2f7d4f' : ending.tone === 'weird' ? C.navy : C.red;
  ctx.save();
  ctx.translate(CARD_W / 2, 320);
  ctx.rotate(-0.06);
  ctx.font = `900 ${zh ? 104 : 92}px ${FONT}`;
  const raw = run.mode === 'endless' ? `${roundsSurvived(run)} ${t('roundsBig')}` : tl(ending.title);
  const title = zh ? raw : raw.toUpperCase();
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
  ctx.font = `500 40px ${FONT}`;
  let y = 470;
  for (const line of wrap(ctx, tl(ending.body), CARD_W - 2 * P).slice(0, 3)) {
    ctx.fillText(line, P, y);
    y += 56;
  }
  y += 20;

  // The player's own moment, the part people post. Rachel's face sits next to her line.
  const best = bestMoment(run);
  if (best) {
    const q = questionById(best.qid);
    const AV = 150;
    const textX = P + AV + 30;
    const maxW = CARD_W - P - textX;
    const top = y;
    ctx.font = `600 32px ${FONT}`;
    const saidLines = wrap(ctx, `${t('iSaid')}${zh ? '：' : ': '}${tl(q.opts[best.choice].a)}`, maxW).slice(0, 2);
    ctx.font = `800 40px ${FONT}`;
    const reply = tl(q.opts[best.choice].r);
    // Never nest the same quote marks: inner quotes stay, the outer pair switches.
    const quoted = zh ? (reply.includes('「') ? `『${reply}』` : `「${reply}」`) : `“${reply.replace(/"([^"]*)"/g, '‘$1’')}”`;
    const quoteLines = wrap(ctx, quoted, maxW).slice(0, 3);
    const textH = 30 + saidLines.length * 44 + 8 + quoteLines.length * 52;
    const boxH = Math.max(AV + 40, textH + 30);
    ctx.fillStyle = '#fffdf8';
    roundRect(ctx, P - 20, top - 10, CARD_W - 2 * P + 40, boxH, 24);
    ctx.fill();
    if (face && face.naturalWidth) ctx.drawImage(face, P, top - 10 + (boxH - AV) / 2, AV, AV);
    let ty = top - 10 + (boxH - textH) / 2 + 24;
    ctx.font = `600 32px ${FONT}`;
    ctx.fillStyle = C.mute;
    for (const line of saidLines) {
      ctx.fillText(line, textX, ty);
      ty += 44;
    }
    ty += 8;
    ctx.font = `800 40px ${FONT}`;
    ctx.fillStyle = C.navy;
    for (const line of quoteLines) {
      ctx.fillText(line, textX, ty);
      ty += 52;
    }
    y = top + boxH + 56;
  }

  // Meters
  y = Math.max(y, 760);
  const meter = (name: string, val: number, color: string, yy: number) => {
    ctx.fillStyle = C.mute;
    ctx.font = `600 30px ${FONT}`;
    ctx.fillText(name, P, yy);
    ctx.textAlign = 'right';
    ctx.fillStyle = C.ink;
    ctx.font = `800 34px ${FONT}`;
    ctx.fillText(String(val), CARD_W - P, yy);
    ctx.textAlign = 'left';
    ctx.fillStyle = C.line;
    roundRect(ctx, P, yy + 26, CARD_W - 2 * P, 20, 10);
    ctx.fill();
    ctx.fillStyle = color;
    roundRect(ctx, P, yy + 26, Math.max(20, ((CARD_W - 2 * P) * val) / 100), 20, 10);
    ctx.fill();
  };
  meter(t('vibes'), run.vibes, C.navy, y);
  meter(t('sanity'), run.sanity, C.sage, y + 82);
  y += 180;

  // Round trail, one square per round, with a legend so strangers can read it
  const colors = trailColors(run).slice(0, 28);
  const sq = colors.length > 9 ? 44 : 64;
  const gap = 12;
  const perRow = Math.floor((CARD_W - 2 * P + gap) / (sq + gap));
  colors.forEach((c, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    ctx.fillStyle = c;
    roundRect(ctx, P + col * (sq + gap), y + row * (sq + gap), sq, sq, 10);
    ctx.fill();
  });
  y += Math.ceil(colors.length / perRow) * (sq + gap) + 18;
  ctx.fillStyle = C.mute;
  ctx.font = `500 24px ${FONT}`;
  ctx.fillText(t('legend'), P, y);

  // Footer
  ctx.fillStyle = C.line;
  ctx.fillRect(P, CARD_H - 150, CARD_W - 2 * P, 3);
  ctx.fillStyle = C.ink;
  ctx.font = `700 38px ${FONT}`;
  ctx.fillText(t('cardCta'), P, CARD_H - 98);
  ctx.fillStyle = C.mute;
  ctx.font = `500 30px ${FONT}`;
  ctx.fillText(CONFIG.siteUrl.replace(/^https?:\/\//, ''), P, CARD_H - 50);
  if (run.day) {
    ctx.textAlign = 'right';
    ctx.fillText(run.day, CARD_W - P, CARD_H - 50);
    ctx.textAlign = 'left';
  }
}

export function cardBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((res) => canvas.toBlob((b) => res(b), 'image/png'));
}
