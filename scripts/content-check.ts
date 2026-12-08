// Freshness gate for the daily CI job: fails when no new question has shipped for MAX_AGE days.
// The fix is always the same: add questions to src/content.ts with `added: 'YYYY-MM-DD'`.
import { QUESTIONS } from '../src/core/content';

const MAX_AGE = 21;
const dated = QUESTIONS.filter((q) => q.added).map((q) => q.added!).sort();
const newest = dated.at(-1);
const bySlot = Object.groupBy(QUESTIONS, (q) => q.slot);
console.log(`questions: ${QUESTIONS.length}`, Object.fromEntries(Object.entries(bySlot).map(([k, v]) => [k, v!.length])));
if (!newest) throw new Error('no question has an added date');
const age = Math.round((Date.now() - Date.parse(newest)) / 86400000);
console.log(`newest content: ${newest}, ${age} days old`);
if (age > MAX_AGE) {
  console.error(`stale: nothing new for ${age} days. Add questions with added: 'YYYY-MM-DD'.`);
  process.exit(1);
}
