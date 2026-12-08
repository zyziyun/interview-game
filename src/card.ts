// Draws the 1080x1350 share card. 4:5 works on X and in a 小红书 3:4 frame.
import type { RunState } from './core/engine';
import { bestMoment, endingOf, questionById, roundsSurvived } from './core/engine';
import { t, tl, getLang } from './core/messages';
import { dailyNumber } from './core/rng';
import { CONFIG } from './config';
import { rachelSvg } from './avatar';
import { COLORS } from './core/tokens';
import { colon } from './ui/dom';

export const CARD_W = 1080;
export const CARD_H = 1350;

// Same Radix tokens as the site, so the card and the page always match.
const C = {
  paper: COLORS.paper,
  card: COLORS.card,
  ink: COLORS.ink,
  blue: COLORS.data,
  green: COLORS.good,
  red: COLORS.brand,
  gold: COLORS.warn,
  mute: COLORS.mute,
  onSolid: COLORS.onSolid,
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

/** A black-outlined box with a hard offset shadow, the card's one shape. */
function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, shadow = 10) {
  ctx.fillStyle = C.ink;
  ctx.fillRect(x + shadow, y + shadow, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.lineWidth = 6;
  ctx.strokeStyle = C.ink;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
}

function trailColors(run: RunState): string[] {
  return run.history
    .filter((h) => h.kind !== 'offer')
    .map((h) => {
      if (h.kind === 'dodge') return (h.hits ?? 0) === 0 ? C.green : (h.hits ?? 0) <= 2 ? C.gold : C.red;
      if (h.choice === undefined || h.choice < 0) return C.ink;
      const opt = questionById(h.qid!).opts[h.choice];
      if (opt.s > 0) return C.green;
      if (opt.v >= 10) return C.blue;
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

  // Header band: red with a heavy black rule, like the site's top card.
  ctx.fillStyle = C.red;
  ctx.fillRect(0, 0, CARD_W, 170);
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 170, CARD_W, 10);
  ctx.fillStyle = C.onSolid;
  ctx.font = `900 60px ${FONT}`;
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
  const stampColor = ending.tone === 'win' ? C.green : ending.tone === 'weird' ? C.ink : C.red;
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
  ctx.fillStyle = C.card;
  ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
  ctx.strokeStyle = stampColor;
  ctx.lineWidth = 12;
  ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
  ctx.lineWidth = 4;
  ctx.strokeRect(-bw / 2 + 16, -bh / 2 + 16, bw - 32, bh - 32);
  ctx.fillStyle = stampColor;
  ctx.textAlign = 'center';
  ctx.fillText(title, 0, 4);
  ctx.restore();
  ctx.textAlign = 'left';

  // Body
  ctx.fillStyle = C.ink;
  ctx.font = `700 40px ${FONT}`;
  let y = 480;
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
    const saidLines = wrap(ctx, `${t('iSaid')}${colon()}${tl(q.opts[best.choice].a)}`, maxW).slice(0, 2);
    ctx.font = `800 40px ${FONT}`;
    const reply = tl(q.opts[best.choice].r);
    // Never nest the same quote marks: inner quotes stay, the outer pair switches.
    const lang = getLang();
    const quoted = zh
      ? reply.includes('「') ? `『${reply}』` : `「${reply}」`
      : lang === 'fr'
        ? `«\u202F${reply}\u202F»`
        : lang === 'es'
          ? `«${reply}»`
          : `“${reply.replace(/"([^"]*)"/g, '‘$1’')}”`;
    const quoteLines = wrap(ctx, quoted, maxW).slice(0, 3);
    const textH = 30 + saidLines.length * 44 + 8 + quoteLines.length * 52;
    const boxH = Math.max(AV + 40, textH + 30);
    box(ctx, P - 20, top - 10, CARD_W - 2 * P + 30, boxH, C.card);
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
    ctx.fillStyle = C.ink;
    for (const line of quoteLines) {
      ctx.fillText(line, textX, ty);
      ty += 52;
    }
    y = top + boxH + 56;
  }

  // Meters
  y = Math.max(y, 760);
  const meter = (name: string, val: number, color: string, yy: number) => {
    ctx.fillStyle = C.ink;
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText(name, P, yy);
    ctx.textAlign = 'right';
    ctx.fillStyle = C.ink;
    ctx.font = `800 34px ${FONT}`;
    ctx.fillText(String(val), CARD_W - P, yy);
    ctx.textAlign = 'left';
    const bw = CARD_W - 2 * P;
    ctx.fillStyle = C.onSolid;
    ctx.fillRect(P, yy + 24, bw, 26);
    ctx.fillStyle = color;
    ctx.fillRect(P, yy + 24, (bw * val) / 100, 26);
    ctx.lineWidth = 4;
    ctx.strokeStyle = C.ink;
    ctx.strokeRect(P, yy + 24, bw, 26);
  };
  meter(t('vibes'), run.vibes, C.gold, y);
  meter(t('sanity'), run.sanity, C.green, y + 82);
  y += 180;

  // Round trail, one square per round, with a legend so strangers can read it
  const colors = trailColors(run).slice(0, 28);
  const sq = colors.length > 9 ? 44 : 64;
  const gap = 12;
  const perRow = Math.floor((CARD_W - 2 * P + gap) / (sq + gap));
  colors.forEach((c, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const x = P + col * (sq + gap);
    const yy = y + row * (sq + gap);
    ctx.fillStyle = c;
    ctx.fillRect(x, yy, sq, sq);
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.ink;
    ctx.strokeRect(x + 1.5, yy + 1.5, sq - 3, sq - 3);
  });
  y += Math.ceil(colors.length / perRow) * (sq + gap) + 18;
  ctx.fillStyle = C.mute;
  ctx.font = `600 26px ${FONT}`;
  // Longer languages need two lines; the legend never runs off the card.
  wrap(ctx, t('legend'), CARD_W - 2 * P)
    .slice(0, 2)
    .forEach((line, i) => ctx.fillText(line, P, y + i * 32));

  // Footer
  ctx.fillStyle = C.ink;
  ctx.fillRect(P, CARD_H - 152, CARD_W - 2 * P, 6);
  ctx.font = `900 40px ${FONT}`;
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
