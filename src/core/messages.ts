export type Lang = 'en' | 'zh' | 'fr' | 'es';
export const LANGS: readonly Lang[] = ['en', 'zh', 'fr', 'es'];
/** Text in every language. en and zh are written in place; fr and es arrive from locale files, falling back to en. */
export type L = { en: string; zh: string; fr?: string; es?: string };

export const UI = {
  title: { en: 'Round Nine', zh: '第九轮面试' },
  timerLabel: { en: 'Time left', zh: '剩余时间' },
  docTitle: { en: 'Round Nine · the interview survival game', zh: '第九轮面试 · 面试求生小游戏' },
  language: { en: 'Language', zh: '语言' },
  tagline: {
    en: 'Nine rounds. One Rachel. Survive the loop, then pick an offer.',
    zh: '九轮面试，全是 Rachel。撑到最后，挑一个 offer。',
  },
  inviteTitle: { en: 'Interview loop, rounds 1 to 9', zh: '面试流程，第 1 到第 9 轮' },
  inviteWhen: { en: 'Today, all day', zh: '今天，全天' },
  inviteOrg: { en: 'Organizer: Rachel', zh: '组织者：Rachel' },
  invitePanel: { en: 'Panel: Rachel, Rachel, Rachel and 5 others', zh: '面试官：Rachel、Rachel、Rachel 等 5 人' },
  daily: { en: "Today's loop", zh: '今日面试' },
  dailyDone: { en: "See today's result", zh: '查看今日结果' },
  endless: { en: 'Endless loop', zh: '无尽模式' },
  streak: { en: 'Streak', zh: '连续' },
  days: { en: 'days', zh: '天' },
  best: { en: 'Endless best', zh: '无尽最佳' },
  rounds: { en: 'rounds', zh: '轮' },
  roundOf: { en: 'Round {n} of {total}', zh: '第 {n} 轮 / 共 {total} 轮' },
  roundN: { en: 'Round {n}', zh: '第 {n} 轮' },
  how1: { en: 'Answer Rachel before the timer runs out.', zh: '倒计时结束前回答 Rachel。' },
  how2: { en: 'Selling out raises Vibes. Honesty keeps Sanity.', zh: '说场面话涨印象分，说真话保住理智。' },
  how3: { en: 'In the inbox, tap a lane to dodge emails.', zh: '收件箱回合，点哪条道就去哪条道，躲开邮件。' },
  how4: { en: 'Silence counts as yes. Sanity at zero and you are ghosted.', zh: '不说话就算同意。理智归零，你的申请就石沉大海了。' },
  challengeTail: { en: 'Your turn.', zh: '轮到你了。' },
  vibes: { en: 'Vibes', zh: '印象分' },
  sanity: { en: 'Sanity', zh: '理智' },
  inbox: { en: 'Inbox', zh: '收件箱' },
  inboxHint: { en: 'Tap a lane to move. Dodge the vague ones. Catch the real ones, but check the attachment.', zh: '点哪条道就去哪条道。躲开废话邮件，接住真邮件，但要看清附件。' },
  inboxRound: { en: 'Your inbox is filling up', zh: '你的收件箱正在爆满' },
  left: { en: 'Left', zh: '左' },
  right: { en: 'Right', zh: '右' },
  tapToContinue: { en: 'Tap to continue', zh: '点击继续' },
  timeout: { en: 'You said nothing.', zh: '你什么都没说。' },
  rachelHeard: { en: 'Rachel heard:', zh: 'Rachel 听成了：' },
  invitedBy: { en: 'Rachel invited you to', zh: 'Rachel 邀请你参加' },
  joining: { en: 'Joining call', zh: '正在入会' },
  offersTitle: { en: 'You survived. Three offers came in.', zh: '你撑下来了。来了三个 offer。' },
  accept: { en: 'Accept', zh: '接受' },
  declineAll: { en: 'Decline all. Keep interviewing.', zh: '全部拒绝，继续面试' },
  daily_n: { en: 'Daily', zh: '每日' },
  endlessLabel: { en: 'Endless', zh: '无尽' },
  share: { en: 'Share card', zh: '分享卡片' },
  save: { en: 'Save image', zh: '保存图片' },
  copy: { en: 'Copy link', zh: '复制链接' },
  copied: { en: 'Copied', zh: '已复制' },
  postX: { en: 'Post on X', zh: '发到 X' },
  playEndless: { en: 'Try endless', zh: '玩无尽模式' },
  again: { en: 'Again', zh: '再来' },
  home: { en: 'Home', zh: '首页' },
  youSaid: { en: 'You', zh: '你' },
  candidate: { en: "Candidate: Emily. That's you.", zh: '候选人：Emily，也就是你。' },
  iSaid: { en: 'I said', zh: '我说' },
  cardCta: { en: 'Can you survive Round Nine?', zh: '你能撑过第九轮吗？' },
  tip: { en: 'Tip the panel', zh: '请面试官喝杯咖啡' },
  adLabel: { en: 'Ad', zh: '广告' },
  watch: { en: 'Watch Rachel in the skits', zh: '去看 Rachel 的短剧' },
  privacy: { en: 'Privacy', zh: '隐私' },
  fiction: {
    en: 'All companies and people are fictional. Any resemblance to your last loop is your problem.',
    zh: '公司和人物纯属虚构。如果和你上一次面试很像，那是你的问题。',
  },
  tickVibes: { en: 'Below this line the panel passes on you', zh: '低于这条线，面试官就不要你了' },
  tickSanity: { en: 'Below this line you start turning into Rachel', zh: '低于这条线，你开始变成 Rachel' },
  quick: { en: 'Quick answer', zh: '秒答' },
  fake: { en: 'Fake!', zh: '假的！' },
  legend: { en: 'blue sold out · green kept it real · gold hedged · black said nothing · red inbox chaos', zh: '蓝 违心 · 绿 真诚 · 黄 打太极 · 黑 没说话 · 红 邮件爆炸' },
  roundsBig: { en: 'rounds', zh: '轮' },
  pause: { en: 'Pause', zh: '暂停' },
  paused: { en: 'Paused. Tap continue when ready.', zh: '已暂停，准备好了再点继续' },
  firstTime: { en: 'First loop. No streak yet. Rachel is already typing.', zh: '第一次来，还没有连续天数。Rachel 已经在打字了。' },
  endingsFound: { en: 'Endings found', zh: '已解锁结局' },
  sealed: { en: 'Sealed', zh: '未解锁' },
  why: { en: 'Vibes {v}, the panel wanted {vp}. Sanity {s}, the floor is {sf}.', zh: '印象分 {v}，面试官要 {vp}。理智 {s}，底线是 {sf}。' },
  whyEndless: { en: 'You lasted {n} rounds before something gave out.', zh: '你撑了 {n} 轮，然后有什么东西先崩了。' },
  whyDecline: { en: 'You turned down every offer. The loop respects that and starts again.', zh: '你拒绝了所有 offer。面试流程尊重你，然后重新开始。' },
  newThisWeek: { en: 'New this week: {n} questions', zh: '本周新题：{n} 道' },
  newTag: { en: 'New', zh: '新题' },
  swipe: { en: 'Swipe for the other offers', zh: '左右滑动看其他 offer' },
  xHead: { en: 'Rachel is not the last thing I will build.', zh: 'Rachel 不会是我做的最后一个东西。' },
  xBody: {
    en: 'I make small free games and tools like this one. Follow me on X to catch the next.',
    zh: '我会一直做这种免费的小游戏和小工具，在 X 上关注我，下一个出来你第一时间就能看到。',
  },
  xFollow: { en: 'Follow', zh: '关注' },
  xClose: { en: 'Close', zh: '关闭' },
} as const;

export type UIKey = keyof typeof UI;

let lang: Lang = 'en';

/** The language every screen renders in. Shells decide it (URL, storage, device) and call setLang. */
export function setLang(l: Lang) {
  lang = l;
}

export const getLang = () => lang;

export function t(key: UIKey): string {
  return tl(UI[key]);
}

export function tl(v: L): string {
  return v[lang] ?? v.en;
}

export function roundLabel(n: number, total: number | null): string {
  return total ? t('roundOf').replace('{n}', String(n)).replace('{total}', String(total)) : t('roundN').replace('{n}', String(n));
}

/** Fills {name} placeholders in a message. */
export const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
