// Character art. Skin, hair and suit colors are illustration, not UI, so they stay out of core/tokens.ts.
// Rachel and you, drawn in SVG. Navy blazer and sage tee, same as the skits.
export type Mood = 'neutral' | 'pleased' | 'unimpressed' | 'talking';

export function rachelSvg(mood: Mood = 'neutral', size = 96): string {
  const mouth =
    mood === 'pleased'
      ? '<path d="M41 62 Q48 68 55 62" stroke="#5a2b22" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      : mood === 'unimpressed'
        ? '<path d="M41 64 L55 62" stroke="#5a2b22" stroke-width="2.6" stroke-linecap="round"/>'
        : mood === 'talking'
          ? '<ellipse cx="48" cy="63" rx="4.5" ry="3" fill="#5a2b22"/>'
          : '<path d="M42 63 L54 63" stroke="#5a2b22" stroke-width="2.6" stroke-linecap="round"/>';
  const brows =
    mood === 'unimpressed'
      ? '<path d="M34 44 L43 46 M53 46 L62 44" stroke="#2a1d18" stroke-width="2.4" stroke-linecap="round"/>'
      : '<path d="M34 45 Q38 43 43 45 M53 45 Q58 43 62 45" stroke="#2a1d18" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  return `<svg class="avatar" width="${size}" height="${size}" viewBox="0 0 96 96" aria-hidden="true">
  <circle cx="48" cy="48" r="48" fill="#dfe6f2"/>
  <path d="M14 96 Q16 74 48 72 Q80 74 82 96 Z" fill="#1f2d4d"/>
  <path d="M40 72 L48 86 L56 72 Z" fill="#f5f1e8"/>
  <path d="M36 73 L48 96 L44 96 Z M60 73 L48 96 L52 96 Z" fill="#16223d"/>
  <rect x="42" y="62" width="12" height="12" rx="4" fill="#e9b99a"/>
  <path d="M26 50 Q24 22 48 21 Q72 22 70 50 L70 66 Q64 70 60 66 L60 44 Q48 40 36 44 L36 66 Q32 70 26 66 Z" fill="#2a1d18"/>
  <ellipse cx="48" cy="50" rx="16" ry="19" fill="#f0c6a8"/>
  <path d="M32 42 Q40 30 58 34 Q64 36 64 44 Q52 34 32 42 Z" fill="#2a1d18"/>
  ${brows}
  <circle cx="40" cy="51" r="2.3" fill="#2a1d18"/><circle cx="56" cy="51" r="2.3" fill="#2a1d18"/>
  ${mouth}
</svg>`;
}

export function youSvg(size = 64, hurt = false): string {
  return `<svg class="avatar you${hurt ? ' hurt' : ''}" width="${size}" height="${size}" viewBox="0 0 96 96" aria-hidden="true">
  <path d="M16 96 Q18 70 48 68 Q78 70 80 96 Z" fill="#8fae8b"/>
  <rect x="42" y="58" width="12" height="12" rx="4" fill="#d9a988"/>
  <path d="M28 58 Q26 22 48 22 Q70 22 68 58 Q64 62 62 56 L62 40 Q56 32 48 33 Q40 32 34 40 L34 56 Q32 62 28 58 Z" fill="#2a1d18"/>
  <ellipse cx="48" cy="45" rx="14" ry="17" fill="#e8b996"/>
  <path d="M34 40 Q44 30 62 38 Q56 32 48 32 Q38 32 34 40 Z" fill="#2a1d18"/>
  ${
    hurt
      ? '<path d="M37 44 L43 48 M43 44 L37 48 M53 44 L59 48 M59 44 L53 48" stroke="#2a1d18" stroke-width="2.4" stroke-linecap="round"/><path d="M42 58 Q48 54 54 58" stroke="#5a2b22" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
      : '<circle cx="40" cy="46" r="2.3" fill="#2a1d18"/><circle cx="56" cy="46" r="2.3" fill="#2a1d18"/><path d="M43 56 L53 56" stroke="#5a2b22" stroke-width="2.4" stroke-linecap="round"/>'
  }
  <rect x="20" y="76" width="56" height="20" rx="3" fill="#cfd5df"/>
  <rect x="24" y="79" width="48" height="14" rx="2" fill="#8a93a3"/>
</svg>`;
}
