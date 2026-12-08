// The one piece of shared, changing state: the current run, saved progress, and how to redraw for a language switch.
import type { RunState } from './core/engine';
import type { Progress } from './core/progress';
import { loadProgress } from './ui/storage';

export const S: { run: RunState | null; progress: Progress; rerender: () => void } = {
  run: null,
  progress: loadProgress(),
  rerender: () => {},
};
