// Dumps every string as { key: { en, zh } } so translators can fill fr and es locale files.
import { writeFileSync } from 'node:fs';
import { allStrings } from '../src/core/strings';

const out = Object.fromEntries(allStrings().map(([k, v]) => [k, { en: v.en, zh: v.zh }]));
writeFileSync(process.argv[2] ?? 'i18n-source.json', JSON.stringify(out, null, 1));
console.log(`${Object.keys(out).length} strings`);
