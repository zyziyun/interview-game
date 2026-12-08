import { CONFIG } from './config';

type VA = (event: 'event', props: { name: string; data?: Record<string, string | number> }) => void;

export function initAnalytics() {
  if (!CONFIG.vercelAnalytics) return;
  const w = window as unknown as { va?: VA; vaq?: unknown[] };
  w.va = w.va || ((...args: unknown[]) => (w.vaq = w.vaq || []).push(args)) as VA;
  const s = document.createElement('script');
  s.defer = true;
  s.src = '/_vercel/insights/script.js';
  document.head.appendChild(s);
}

/** One hook for every product event. No-op until analytics is turned on. */
export function track(name: string, data?: Record<string, string | number>) {
  const w = window as unknown as { va?: VA };
  if (CONFIG.vercelAnalytics && w.va) w.va('event', { name, data });
}
