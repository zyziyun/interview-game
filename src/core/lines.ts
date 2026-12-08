// Small bits of UI flavor text that are not interview questions.
import type { L } from './content';
import type { Risk } from './engine';

/** Rachel's read before round nine. Tells the player which way they are drifting. */
export const HINTS: Record<'honest' | 'eager' | 'fine' | 'fried', L> = {
  honest: { en: 'Calibration says you are a little too honest.', zh: '校准会觉得你有点太真诚了。' },
  eager: { en: 'Calibration says you are a little too eager. Like me.', zh: '校准会觉得你有点太积极了。跟我挺像的。' },
  fine: { en: 'Calibration is cautiously neutral. That is the best it gets.', zh: '校准会的态度是谨慎中立。这已经是最好的了。' },
  fried: { en: 'You look tired. That is not a question.', zh: '你看起来很累。这不是一个问题。' },
};

/** Shown on each offer card so the pick is not blind. */
export const RISK: Record<Risk, L> = {
  none: { en: 'Twist risk: none. Sadly.', zh: '翻车风险：无。可惜。' },
  low: { en: 'Twist risk: low', zh: '翻车风险：低' },
  medium: { en: 'Twist risk: medium', zh: '翻车风险：中' },
  high: { en: 'Twist risk: high', zh: '翻车风险：高' },
  rachel: { en: 'Twist risk: you become Rachel', zh: '翻车风险：你会变成 Rachel' },
};

/** After an inbox round, by how badly it went. Picked by seed so runs vary. */
export const INBOX_LINES: Record<'clean' | 'some' | 'bad', L[]> = {
  clean: [
    { en: 'Inbox zero. Rachel is suspicious.', zh: '收件箱清零。Rachel 起了疑心。' },
    { en: 'Nothing got through. You feel like a spam filter.', zh: '一封都没漏。你感觉自己像个垃圾邮件过滤器。' },
    { en: 'Clean inbox. Nobody will believe you.', zh: '收件箱干干净净，说出去都没人信。' },
    { en: 'You dodged everything, including one real offer. Probably.', zh: '你全躲开了，大概也躲开了一个真 offer。' },
    { en: 'Zero unread. Your phone thinks you died.', zh: '未读为零，手机以为你出事了。' },
  ],
  some: [
    { en: 'A few got through. You replied "Sounds good!" to all of them.', zh: '漏了几封。你每封都回了「好的没问题！」' },
    { en: 'You now have two calendar invites at the same time. Both say "quick".', zh: '你现在有两个时间重叠的会议邀请，标题都写着「很快」。' },
    { en: 'You archived one by accident. It was the important one.', zh: '你手滑归档了一封，偏偏是重要的那封。' },
    { en: 'One recruiter now calls you "a strong maybe."', zh: '有个 HR 现在管你叫「强烈的待定」。' },
    { en: 'You accepted a 7 a.m. sync by tapping too fast.', zh: '手太快，接受了一个早上七点的对齐会。' },
  ],
  bad: [
    { en: 'You are now in nine group chats about "quick syncs."', zh: '你被拉进了九个「快速对齐」群。' },
    { en: 'Your inbox has a scroll bar now. It did not before.', zh: '你的收件箱出现了滚动条。之前是没有的。' },
    { en: 'You agreed to three take-homes. Due Monday.', zh: '你答应了三份作业，都是周一交。' },
    { en: 'Your out of office reply now says "always."', zh: '你的自动回复现在写着「一直不在」。' },
    { en: 'Unread count: yes.', zh: '未读：数不清。' },
  ],
};

/** Names the last email that got you. {e} is replaced with the subject line. */
export const INBOX_HIT_LINE: L = { en: 'The one that got you: "{e}"', zh: '最扎心的一封：「{e}」' };
