// Per-locale page metadata. The build writes one static index.html per locale from these.
import type { Lang } from './messages';

export const LOCALE_PATH: Record<Lang, string> = { en: '/', zh: '/zh/', fr: '/fr/', es: '/es/' };
export const HREFLANG: Record<Lang, string> = { en: 'en', zh: 'zh-CN', fr: 'fr', es: 'es' };
export const OG_LOCALE: Record<Lang, string> = { en: 'en_US', zh: 'zh_CN', fr: 'fr_FR', es: 'es_ES' };

export type PageMeta = { title: string; description: string; ogTitle: string; ogDescription: string; twitterDescription: string; noscript: string };

export const META: Record<Lang, PageMeta> = {
  en: {
    title: 'Round Nine · the interview survival game',
    description:
      'A 3 minute browser game about the tech job hunt. Survive nine rounds of interviews with Rachel, dodge vague recruiter emails, pick an offer, share your result. New loop every day.',
    ogTitle: 'Round Nine · can you survive the interview loop?',
    ogDescription: 'Nine rounds. One Rachel. Dodge recruiter emails, answer absurd questions, pick an offer. Daily loop, 3 minutes.',
    twitterDescription: 'Nine rounds. One Rachel. A 3 minute game about the tech job hunt.',
    noscript: 'Round Nine is a browser game and needs JavaScript.',
  },
  zh: {
    title: '第九轮面试 · 面试求生小游戏',
    description: '一个 3 分钟的求职面试小游戏。熬过 Rachel 的九轮面试，躲开 recruiter 的模糊邮件，挑一个 offer，分享你的结局。每天一套新题。',
    ogTitle: '第九轮面试 · 你能熬过这一轮吗？',
    ogDescription: '九轮面试，一个 Rachel。躲邮件，答离谱问题，挑 offer。每天一局，3 分钟。',
    twitterDescription: '九轮面试，一个 Rachel。3 分钟的求职小游戏。',
    noscript: '第九轮面试是网页游戏，需要开启 JavaScript。',
  },
  fr: {
    title: 'Round Nine · le jeu de survie en entretien',
    description:
      'Un jeu de 3 minutes sur la recherche d’emploi dans la tech. Tiens neuf tours d’entretien face à Rachel, esquive les mails flous des recruteurs, choisis une offre et partage ton résultat. Une nouvelle partie chaque jour.',
    ogTitle: 'Round Nine · tiendras-tu jusqu’au bout du process ?',
    ogDescription: 'Neuf tours. Une seule Rachel. Esquive les mails, réponds à des questions absurdes, choisis une offre. 3 minutes par jour.',
    twitterDescription: 'Neuf tours. Une seule Rachel. Un jeu de 3 minutes sur la recherche d’emploi dans la tech.',
    noscript: 'Round Nine est un jeu en ligne et a besoin de JavaScript.',
  },
  es: {
    title: 'Round Nine · el juego de sobrevivir entrevistas',
    description:
      'Un juego de 3 minutos sobre buscar trabajo en tech. Sobrevive a nueve rondas de entrevistas con Rachel, esquiva los correos vagos de reclutadores, elige una oferta y comparte tu resultado. Una partida nueva cada día.',
    ogTitle: 'Round Nine · ¿sobrevivirás al proceso?',
    ogDescription: 'Nueve rondas. Una Rachel. Esquiva correos, responde preguntas absurdas, elige una oferta. 3 minutos al día.',
    twitterDescription: 'Nueve rondas. Una Rachel. Un juego de 3 minutos sobre buscar trabajo en tech.',
    noscript: 'Round Nine es un juego web y necesita JavaScript.',
  },
};
