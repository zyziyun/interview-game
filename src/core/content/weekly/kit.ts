// Shared shapes for weekly question files. Kept free of outside imports so each weekly file
// only imports './kit'. content.ts merges every batch into QUESTIONS and type checks it there.

export type Text = { en: string; zh: string; fr?: string; es?: string };
export type WeeklySlot = 'recruiter' | 'hm' | 'coding' | 'culture' | 'calibration' | 'final';

export interface WeeklyOption {
  a: Text;
  r: Text;
  v: number;
  s: number;
}

export interface WeeklyQuestion {
  id: string;
  slot: WeeklySlot;
  q: Text;
  opts: WeeklyOption[];
  added: string;
}

/** One answer: what you say, what Rachel says back, Vibes delta, Sanity delta. */
export const o = (aEn: string, aZh: string, rEn: string, rZh: string, v: number, s: number): WeeklyOption => ({
  a: { en: aEn, zh: aZh },
  r: { en: rEn, zh: rZh },
  v,
  s,
});

/** Stamps every question in a batch with the batch date, which is also the file name. */
export function week(added: string, questions: Omit<WeeklyQuestion, 'added'>[]): WeeklyQuestion[] {
  return questions.map((q) => ({ ...q, added }));
}
