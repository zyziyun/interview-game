// Renders public/og.png and the PNG icons from inline HTML with headless Chromium.
import { chromium } from '@playwright/test';
const rachel = `<svg width="300" height="300" viewBox="0 0 96 96"><circle cx="48" cy="48" r="48" fill="#dfe6f2"/><path d="M14 96 Q16 74 48 72 Q80 74 82 96 Z" fill="#1f2d4d"/><path d="M40 72 L48 86 L56 72 Z" fill="#f5f1e8"/><rect x="42" y="62" width="12" height="12" rx="4" fill="#e9b99a"/><path d="M26 50 Q24 22 48 21 Q72 22 70 50 L70 66 Q64 70 60 66 L60 44 Q48 40 36 44 L36 66 Q32 70 26 66 Z" fill="#2a1d18"/><ellipse cx="48" cy="50" rx="16" ry="19" fill="#f0c6a8"/><path d="M32 42 Q40 30 58 34 Q64 36 64 44 Q52 34 32 42 Z" fill="#2a1d18"/><path d="M34 44 L43 46 M53 46 L62 44" stroke="#2a1d18" stroke-width="2.4" stroke-linecap="round"/><circle cx="40" cy="51" r="2.3" fill="#2a1d18"/><circle cx="56" cy="51" r="2.3" fill="#2a1d18"/><path d="M41 64 L55 62" stroke="#5a2b22" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const font = `-apple-system,'PingFang SC','Segoe UI',Roboto,sans-serif`;
const og = `<html><body style="margin:0;width:1200px;height:630px;background:#f5f1e8;font-family:${font};display:flex;align-items:center;gap:56px;padding:0 80px;box-sizing:border-box">
<div style="flex:1"><div style="display:inline-block;background:#d4432c;color:#fff;font-weight:900;font-size:28px;padding:6px 16px;border-radius:10px">ROUND 9 OF 9</div>
<h1 style="font-size:104px;line-height:1;margin:24px 0 18px;color:#1f2d4d;font-weight:900">Round Nine</h1>
<p style="font-size:38px;margin:0;color:#1c2233;font-weight:600">Nine rounds. One Rachel.<br/>Can you survive the loop?</p>
<p style="font-size:30px;margin:22px 0 0;color:#6c7180">第九轮面试 · daily loop · 3 minutes</p></div>
<div style="background:#1f2d4d;border-radius:28px;padding:30px">${rachel}</div></body></html>`;
const icon = (s) => `<html><body style="margin:0;width:${s}px;height:${s}px;background:#d4432c;display:grid;place-items:center;font-family:${font}"><div style="color:#fff;font-weight:900;font-size:${s * 0.7}px;line-height:1">9</div></body></html>`;
const b = await chromium.launch();
const shot = async (html, w, h, path) => { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(html); await p.screenshot({ path }); await p.close(); };
await shot(og, 1200, 630, 'public/og.png');
await shot(icon(180), 180, 180, 'public/apple-touch-icon.png');
await shot(icon(192), 192, 192, 'public/icon-192.png');
await shot(icon(512), 512, 512, 'public/icon-512.png');
await b.close();
