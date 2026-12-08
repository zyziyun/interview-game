// The one piece of shared, changing state: the current run, saved progress, and how to redraw for a language switch.
import type { RunState } from './engine';
import { loadProgress, type Progress } from './progress';

export const S: { run: RunState | null; progress: Progress; rerender: () => void } = {
  run: null,
  progress: loadProgress(),
  rerender: () => {},
};
