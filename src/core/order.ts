// Answer order on screen. Content lists the sellout first by habit, so the screen shuffles the
// three answers per run and round. The order is seeded, so a shared daily shows everyone the same layout.
import { makeRng } from './rng';

/** Display order: position on screen to the answer's index in content. */
export function answerOrder(seed: string, round: number, n: number): number[] {
  return makeRng(`${seed}:order:${round}`).shuffle([...Array(n).keys()]);
}
