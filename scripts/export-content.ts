// Dumps every joke to markdown so reviewers can read it without the code.
import { writeFileSync } from 'node:fs';
import { QUESTIONS, SLOT_TITLES, TIMEOUT_REACTIONS, EMAILS, OFFERS, ENDINGS } from '../src/core/content';

const out: string[] = ['# Round Nine content bank', ''];
let slot = '';
for (const q of QUESTIONS) {
  if (q.slot !== slot) {
    slot = q.slot;
    out.push(`## Interviewer: Rachel, ${SLOT_TITLES[q.slot].en} / ${SLOT_TITLES[q.slot].zh}`, '');
  }
  out.push(`### ${q.id}`, `Q: ${q.q.en}`, `问：${q.q.zh}`, '');
  q.opts.forEach((op, i) => {
    out.push(`${i + 1}. You: ${op.a.en} → Rachel: ${op.r.en}  (vibes ${op.v}, sanity ${op.s})`);
    out.push(`   你：${op.a.zh} → Rachel：${op.r.zh}`);
  });
  out.push('');
}
out.push('## Timeout reactions', ...TIMEOUT_REACTIONS.map((t) => `- ${t.en} / ${t.zh}`), '');
out.push('## Falling emails in the dodge rounds', ...EMAILS.map((e) => `- [${e.good ? 'catch' : 'dodge'}] ${e.text.en} / ${e.text.zh}`), '');
out.push('## Offer letters');
for (const of of OFFERS) out.push(`- ${of.company.en} / ${of.company.zh}: ${of.lines.map((l) => l.en).join('; ')} | ${of.lines.map((l) => l.zh).join('；')}`);
out.push('', '## Endings');
for (const e of Object.values(ENDINGS)) out.push(`- ${e.title.en}: ${e.body.en}`, `  ${e.title.zh}：${e.body.zh}`);
writeFileSync(process.argv[2] ?? 'content.md', out.join('\n') + '\n');
