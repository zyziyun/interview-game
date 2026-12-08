// Every timer in the game goes through here, so a screen change can cancel them all
// and a hidden tab pauses them.

interface Pending {
  id: number;
  fn: () => void;
  due: number;
  left: number;
}

let pending: Pending[] = [];
let raf = 0;

/** Play time in ms, only counted while the tab is visible. */
export const clock = { ms: 0 };

export function clearTimers() {
  cancelAnimationFrame(raf);
  cancelLater();
  window.onkeydown = null;
  // Every screen starts at the top, so the stamp and the question are never cut off.
  window.scrollTo(0, 0);
}

/** Cancels pending auto-advances without touching the frame loop. */
export function cancelLater() {
  pending.forEach((p) => clearTimeout(p.id));
  pending = [];
}

export function later(fn: () => void, ms: number) {
  const p: Pending = { id: 0, fn, due: performance.now() + ms, left: ms };
  p.id = window.setTimeout(() => {
    pending = pending.filter((x) => x !== p);
    fn();
  }, ms);
  pending.push(p);
}

/** rAF loop that only counts time while the tab is visible. Return false to stop. */
export function loop(fn: (dt: number) => boolean) {
  let last = performance.now();
  const tick = (now: number) => {
    const dt = Math.min(50, now - last);
    last = now;
    clock.ms += dt;
    if (fn(dt)) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

export const stopLoop = () => cancelAnimationFrame(raf);

// Auto-advance timers pause while the tab is hidden, so nobody misses a punchline.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    for (const p of pending) {
      clearTimeout(p.id);
      p.left = Math.max(0, p.due - performance.now());
    }
  } else {
    const resume = pending;
    pending = [];
    for (const p of resume) later(p.fn, p.left);
  }
});
