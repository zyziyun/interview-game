export type Lang = 'en' | 'zh';

const UI = {
  title: { en: 'Round Nine', zh: '第九轮面试' },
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
  endlessSub: { en: 'Rounds never stop. How long can you last?', zh: '面试永不结束，你能撑几轮？' },
  streak: { en: 'Streak', zh: '连续' },
  days: { en: 'days', zh: '天' },
  best: { en: 'Endless best', zh: '无尽最佳' },
  rounds: { en: 'rounds', zh: '轮' },
  how1: { en: 'Answer Rachel before the timer runs out.', zh: '倒计时结束前回答 Rachel。' },
  how2: { en: 'Selling out raises Vibes. Honesty keeps Sanity.', zh: '说场面话涨印象分，说真话保住理智。' },
  how3: { en: 'In the inbox, tap a lane to dodge emails.', zh: '收件箱回合，点哪条道就去哪条道，躲开邮件。' },
  how4: { en: 'Silence counts as yes. Sanity at zero and you are ghosted.', zh: '不说话就算同意。理智归零，你的申请就石沉大海了。' },
  challenge: { en: 'A friend got', zh: '你的朋友拿到了' },
  challengeTail: { en: 'Your turn.', zh: '轮到你了。' },
  vibes: { en: 'Vibes', zh: '印象分' },
  sanity: { en: 'Sanity', zh: '理智' },
  round: { en: 'Round', zh: '第' },
  roundSuffix: { en: '', zh: '轮' },
  of: { en: 'of', zh: '/' },
  inbox: { en: 'Inbox', zh: '收件箱' },
  inboxHint: { en: 'Tap a lane to move. Dodge the vague ones. Catch the real ones, but check the attachment.', zh: '点哪条道就去哪条道。躲开废话邮件，接住真邮件，但要看清附件。' },
  inboxRound: { en: 'Your inbox is filling up', zh: '你的收件箱正在爆满' },
  dodgeHit: { en: 'Ouch', zh: '中招' },
  caughtIt: { en: 'Nice', zh: '接住了' },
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
  result: { en: 'Result', zh: '结果' },
  daily_n: { en: 'Daily', zh: '每日' },
  endlessLabel: { en: 'Endless', zh: '无尽' },
  survived: { en: 'Survived', zh: '撑过' },
  share: { en: 'Share card', zh: '分享卡片' },
  save: { en: 'Save image', zh: '保存图片' },
  copy: { en: 'Copy link', zh: '复制链接' },
  copied: { en: 'Copied', zh: '已复制' },
  postX: { en: 'Post on X', zh: '发到 X' },
  playEndless: { en: 'Try endless', zh: '玩无尽模式' },
  again: { en: 'Again', zh: '再来' },
  home: { en: 'Home', zh: '首页' },
  rachelSaid: { en: 'Rachel said', zh: 'Rachel 说' },
  youSaid: { en: 'You', zh: '你' },
  candidate: { en: "Candidate: Emily. That's you.", zh: '候选人：Emily，也就是你。' },
  iSaid: { en: 'I said', zh: '我说' },
  cardCta: { en: 'Can you survive Round Nine?', zh: '你能撑过第九轮吗？' },
  tip: { en: 'Tip the panel', zh: '请面试官喝杯咖啡' },
  adLabel: { en: 'Ad', zh: '广告' },
  adPlaceholder: { en: 'Ad space. Seen by very tired engineers.', zh: '广告位，观众是非常疲惫的工程师。' },
  watch: { en: 'Watch Rachel in the skits', zh: '去看 Rachel 的短剧' },
  privacy: { en: 'Privacy', zh: '隐私' },
  fiction: {
    en: 'All companies and people are fictional. Any resemblance to your last loop is your problem.',
    zh: '公司和人物纯属虚构。如果和你上一次面试很像，那是你的问题。',
  },
  todayDone: { en: "You already played today's loop. New loop tomorrow.", zh: '今天的面试你已经面过了，明天有新的。' },
  shareText: { en: 'I did Round Nine', zh: '我面完了第九轮' },
  endlessOver: { en: 'rounds survived', zh: '轮后倒下' },
  quit: { en: 'Leave', zh: '离开' },
  tickVibes: { en: 'Below this line the panel passes on you', zh: '低于这条线，面试官就不要你了' },
  tickSanity: { en: 'Below this line you start turning into Rachel', zh: '低于这条线，你开始变成 Rachel' },
  quick: { en: 'Quick answer', zh: '秒答' },
  fake: { en: 'Fake!', zh: '假的！' },
  fakeHint: { en: 'Stars are real emails. Stars with a broken clip are fakes.', zh: '带星的是真邮件，带断开回形针的是假的。' },
  legend: { en: 'navy sold out · green kept it real · gold hedged · red inbox chaos', zh: '深蓝 违心 · 绿 真诚 · 黄 打太极 · 红 邮件爆炸' },
  roundsBig: { en: 'rounds', zh: '轮' },
  pause: { en: 'Paused', zh: '暂停' },
  resume: { en: 'Resume', zh: '继续' },
} as const;

export type UIKey = keyof typeof UI;

let lang: Lang = 'en';

export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem('rn.lang');
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    /* storage blocked */
  }
  return navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

export function setLang(l: Lang) {
  lang = l;
  document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en';
  try {
    localStorage.setItem('rn.lang', l);
  } catch {
    /* storage blocked */
  }
}

export const getLang = () => lang;

export function t(key: UIKey): string {
  return UI[key][lang];
}

export function tl(v: { en: string; zh: string }): string {
  return v[lang];
}

export function roundLabel(n: number, total: number | null): string {
  if (lang === 'zh') return total ? `第 ${n} 轮 / 共 ${total} 轮` : `第 ${n} 轮`;
  return total ? `Round ${n} of ${total}` : `Round ${n}`;
}
