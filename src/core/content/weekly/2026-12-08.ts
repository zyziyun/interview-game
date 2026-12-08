// Batch shipped 2026-12-08. To ship next week, copy this file, rename it to the new date
// and add one import line to WEEKLY in src/core/content.ts.
import { o, week } from './kit';

export default week('2026-12-08', [
  // Recruiter
  {
    id: 'rec-ghosted',
    slot: 'recruiter',
    q: { en: 'Sorry I went quiet for four months. Still interested?', zh: '不好意思，消失了四个月。你还有兴趣吗？' },
    opts: [
      o('Of course!', '当然有！', 'Wonderful. Can you resend your resume? We lost it.', '太好了。能再发一次简历吗？我们弄丢了。', 13, -11),
      o('I took another job.', '我已经入职别家了。', 'Even better. We love people who are not looking.', '那更好了。我们最喜欢不在看机会的人。', -5, 7),
      o('Sorry, who is this?', '不好意思，你是哪位？', 'Rachel. Round one. April.', 'Rachel。第一轮。四月份。', 1, -5),
    ],
  },
  {
    id: 'rec-ai-sourcing',
    slot: 'recruiter',
    q: { en: 'Our AI sourcing tool found you. It says you are open to work.', zh: '我们的 AI 寻才工具找到了你。它说你在看机会。' },
    opts: [
      o("I'm open to anything.", '什么机会都行。', 'Perfect. It matched you to a sales role.', '好的，它给你匹配的是销售岗。', 10, -12),
      o("I'm not, actually.", '其实我没在看。', "It disagrees. It's been right before. Once.", '它不同意。它以前对过一次。', -6, 8),
      o('What else does it say?', '它还说了什么？', "That you'd take a 20% pay cut.", '说你能接受降薪 20%。', 2, -6),
    ],
  },
  {
    id: 'rec-notetaker',
    slot: 'recruiter',
    q: { en: 'Mind if our AI note-taker joins? It also gives a hire score.', zh: '介意我们的 AI 记录员一起进会吗？它顺便会打个录用分。' },
    opts: [
      o('Not at all.', '完全不介意。', "It's at 62. You said 'um' twice.", '已经 62 分了。你说了两次「嗯」。', 8, -10),
      o('I do mind.', '我介意。', 'It wrote that down.', '它把这句记下来了。', -6, 0),
      o('Does it score you too?', '它也给你打分吗？', "It gave me a 40. I'm on a plan now.", '它给我打了 40 分。我现在在绩效改进计划里。', -2, -4),
    ],
  },
  {
    id: 'rec-cover-letter',
    slot: 'recruiter',
    q: { en: 'Please attach a cover letter. Our AI reads every one.', zh: '请附一封求职信。每一封我们的 AI 都会看。' },
    opts: [
      o("I'll write it myself.", '我自己写。', 'The AI says yours was written by AI.', 'AI 说你这封是 AI 写的。', 7, -9),
      o("I'll let AI write it.", '让 AI 帮我写。', 'Approved. It recognized family.', '通过了。它认出了自家人。', 3, -3),
      o('Does a person ever read them?', '有真人看吗？', 'The AI does. It skims.', 'AI 看。跳着看。', -5, 5),
    ],
  },
  {
    id: 'rec-portal',
    slot: 'recruiter',
    q: { en: 'Please also apply on our portal. Type your resume in by hand.', zh: '麻烦在我们系统里也投一下。简历要手动再填一遍。' },
    opts: [
      o('Sure, no problem.', '好的，没问题。', 'Thanks. The portal logs you out at 29 minutes.', '谢谢。系统 29 分钟会自动退出登录。', 12, -14),
      o('You already have my resume.', '你们已经有我简历了。', "We have a PDF. The portal can't read PDFs. Neither can I.", '我们有 PDF。系统读不了 PDF，我也读不了。', -4, 6),
      o('Can I paste it in?', '能直接粘贴吗？', "You can. It all goes into 'Last name.'", '可以，全都会粘进「姓氏」那一栏。', 3, -5),
    ],
  },
  {
    id: 'rec-range',
    slot: 'recruiter',
    q: { en: 'By law, the posting shows a range. It says 90k to 410k.', zh: '按法律规定，招聘启事要写薪资范围。上面写的是 9 万到 41 万美元。' },
    opts: [
      o('Somewhere in the middle.', '中间就行。', 'Lovely. The middle is 95.', '好的，中间是 9.5 万。', 11, -11),
      o("I'm a 410.", '我值 41 万。', 'The 410 is there for the law.', '41 万是写给法律看的。', -8, 6),
      o('Why is it so wide?', '范围怎么这么宽？', "So it's never wrong.", '这样怎么写都不算错。', 0, -4),
    ],
  },
  {
    id: 'rec-one-way',
    slot: 'recruiter',
    q: { en: 'Round one is a one-way video. Three minutes per answer. No retakes.', zh: '第一轮是单向视频面试。每题三分钟，不能重录。' },
    opts: [
      o('Smile the whole time.', '全程保持微笑。', "Your smile scored a 9. Your answer didn't load.", '笑容 9 分。你的回答没加载出来。', 14, -12),
      o('Do a practice run first.', '先练一遍。', 'The practice link was the real one.', '那个练习链接就是正式的。', 4, -8),
      o('Who watches these?', '这些视频谁看？', "Nobody. That's the efficiency.", '没人看。这就是效率。', -6, 6),
    ],
  },
  {
    id: 'rec-referral',
    slot: 'recruiter',
    q: { en: 'You were referred. The person who referred you does not remember you.', zh: '你是内推进来的。推你的人不记得你了。' },
    opts: [
      o('They were a great mentor to me.', '他是我很好的导师。', 'They joined last week.', '他上周才入职。', 6, -12),
      o("I don't remember them either.", '我也不记得他。', "Then you're even. I like that.", '那你们扯平了。我喜欢。', -4, 8),
      o('Who was it?', '是谁推的？', 'Someone who wanted the bonus. They referred 300 people.', '一个想拿内推奖金的人。他推了 300 个。', 1, -7),
    ],
  },
  {
    id: 'rec-phone-screen',
    slot: 'recruiter',
    q: {
      en: "I'm not technical, so I'll read this out. What's the time complexity of a hash map?",
      zh: '我不懂技术，我就照着念啊。哈希表的时间复杂度是多少？',
    },
    opts: [
      o('Fast.', '很快。', "Correct. You'd be great at my job.", '答对了。你来干我的活挺合适。', 12, -10),
      o('Constant time, on average.', '平均是常数时间。', "It says 'fast.' I'll allow it.", '答案上写的是「很快」。算你对吧。', 2, -4),
      o('Depends on collisions.', '看哈希冲突的情况。', "That's not one of the words.", '你说的词答案里没有。', -7, 5),
    ],
  },

  // Hiring manager
  {
    id: 'hm-ai-half',
    slot: 'hm',
    q: { en: 'Our CEO says AI will do half the work next year. How do you feel?', zh: 'CEO 说明年一半的活都交给 AI。你怎么看？' },
    opts: [
      o("I'm excited.", '我很期待。', "Good. You're training it starting Monday.", '那好，下周一开始你来训练它。', 12, -12),
      o('Which half is this job?', '这份工作算哪一半？', 'Ask me next year.', '明年再问我。', -4, 4),
      o('Does that include you?', '包括你吗？', "I'm the one saying it, so no.", '这话是我说的，所以不包括。', 4, -8),
    ],
  },
  {
    id: 'hm-agents',
    slot: 'hm',
    q: { en: 'Your team is you and four AI agents. You manage them.', zh: '你的团队是你加四个 AI agent。你来管它们。' },
    opts: [
      o('Sounds great.', '听起来很棒。', 'They also write your performance review.', '你的绩效评估也是它们写。', 14, -14),
      o('Can I manage people instead?', '能换成管人吗？', 'We tried. People had opinions.', '试过了。人会有想法。', -6, 8),
      o("Who's on call?", '谁来值班？', 'They are. They page you.', '它们值。然后打电话叫你。', 0, -6),
    ],
  },
  {
    id: 'hm-async',
    slot: 'hm',
    q: { en: 'We value async. Please reply within four minutes.', zh: '我们推崇异步沟通。请在四分钟内回复。' },
    opts: [
      o('Of course.', '没问题。', 'Your green status dot is now a KPI.', '你的在线小绿点现在是 KPI 了。', 10, -8),
      o('Async means later.', '异步的意思是晚点回。', 'Later is four minutes.', '晚点就是四分钟后。', -6, 6),
      o("I'll set up an auto-reply.", '我设个自动回复。', "It replies faster than you. We'll keep it.", '它回得比你快，我们留它了。', 0, -2),
    ],
  },
  {
    id: 'hm-backfill',
    slot: 'hm',
    q: { en: "It's a backfill. The last person left. Don't ask why.", zh: '这是个补缺岗位。上一个人走了。别问为什么。' },
    opts: [
      o('Understood.', '明白。', 'You inherit his on-call. And his plant.', '他的值班归你了。还有他那盆绿萝。', 13, -13),
      o('Why?', '为什么？', 'He asked why.', '他问了为什么。', -8, 8),
      o('Can I talk to him?', '能跟他聊聊吗？', 'He signed something.', '他签了个东西。', -1, -3),
    ],
  },
  {
    id: 'hm-headcount',
    slot: 'hm',
    q: { en: "We'd love to hire you. The headcount isn't approved yet.", zh: '我们很想招你。不过编制还没批下来。' },
    opts: [
      o("I'll wait.", '我可以等。', "Lovely. Please don't take other offers meanwhile.", '好的。这期间先别接别的 offer 哦。', 6, -12),
      o("So there's no job.", '那就是没有岗位。', "There's a job. There's no money.", '岗位是有的，钱没有。', -2, 6),
      o('When will it be approved?', '什么时候能批？', "Q3. We're not sure which year.", 'Q3。哪一年的 Q3 还不确定。', 2, -4),
    ],
  },
  {
    id: 'hm-ai-usage',
    slot: 'hm',
    q: { en: 'We use AI for everything. How much do you use it?', zh: '我们干什么都用 AI。你用得多吗？' },
    opts: [
      o('Every day, for everything.', '每天用，什么都用。', 'Then what do we need you for?', '那我们要你干嘛？', 10, -10),
      o('Barely.', '基本不用。', "Great. You'll be our control group.", '很好，你就当我们的对照组。', -5, 5),
      o('Exactly as much as you track.', '你们统计多少我就用多少。', "We do track it. You're below average.", '我们确实在统计。你低于平均。', 3, -7),
    ],
  },
  {
    id: 'hm-oncall',
    slot: 'hm',
    q: { en: 'On-call is light. Usually just nights.', zh: '值班不重。一般就晚上。' },
    opts: [
      o("That's fine.", '没问题。', 'And weekends. Usually.', '还有周末。一般来说。', 11, -13),
      o('My phone is off at night.', '我晚上关机。', "That's fine. We'll send someone.", '没事，我们派人上门。', -6, 8),
      o('How light?', '有多不重？', 'It paged once last week. For six hours.', '上周只响了一次。响了六个小时。', 1, -7),
    ],
  },
  {
    id: 'hm-leaving',
    slot: 'hm',
    q: { en: "I'll be your manager for now. I'm leaving Friday.", zh: '暂时由我当你领导。我周五离职。' },
    opts: [
      o("Can't wait to work with you.", '很期待跟你共事。', "You'll have three days.", '你有三天时间。', 8, -10),
      o('Where are you going?', '你去哪儿？', 'Want a referral?', '要我内推你吗？', -3, 8),
      o('Who comes after you?', '你走了谁接？', "The org chart says 'TBD.' TBD seems nice.", '组织架构图上写的是「待定」。待定人挺好的。', 3, -5),
    ],
  },

  // Coding
  {
    id: 'code-ai-allowed',
    slot: 'coding',
    q: { en: 'You may use AI this round. The less you use it, the higher you score.', zh: '这轮可以用 AI。用得越少，分越高。' },
    opts: [
      o('Use it for everything.', '全程用 AI。', "It passed. You're pending.", '它过了。你待定。', 12, -10),
      o("Then I won't use it.", '那我就不用。', 'Then why did we allow it?', '那我们允许它干嘛？', -6, 4),
      o('Use it a little, nervously.', '用一点点，很心虚地用。', "Perfect. That's how we use it.", '完美，我们自己就是这么用的。', 2, -2),
    ],
  },
  {
    id: 'code-shared-doc',
    slot: 'coding',
    q: {
      en: "Please don't use your editor. Use our shared doc. No syntax highlighting.",
      zh: '请不要用你自己的编辑器。用我们的共享文档写，没有语法高亮。',
    },
    opts: [
      o('No problem.', '没问题。', 'Also no autocomplete. Also no undo.', '也没有自动补全。也没有撤销。', 10, -12),
      o('Can I at least run it?', '至少能运行一下吗？', 'Run it in your head. Out loud.', '在脑子里运行。出声运行。', -7, 7),
      o('Write it all in comments.', '全写成注释。', 'Finally, code we can read.', '终于有我们看得懂的代码了。', 2, -2),
    ],
  },
  {
    id: 'code-too-good',
    slot: 'coding',
    q: { en: 'Your take-home was too good. Did you use AI?', zh: '你的作业做得太好了。用 AI 了吗？' },
    opts: [
      o("I'll redo it live.", '我现场重做一遍。', 'Same problem. Half the time.', '同一道题，一半时间。', 8, -12),
      o('No.', '没有。', "That's what an AI would say.", 'AI 也会这么说。', -4, 2),
      o('Yes.', '用了。', 'Thanks. We shipped your prompt.', '谢谢，我们把你的提示词上线了。', -2, -2),
    ],
  },
  {
    id: 'code-replace-interview',
    slot: 'coding',
    q: { en: 'System design: build a chatbot that replaces this interview.', zh: '系统设计题：做一个能取代这场面试的聊天机器人。' },
    opts: [
      o('Start with the requirements.', '先梳理需求。', 'Requirement one: it says no faster.', '需求一：拒人更快。', 12, -8),
      o('Why would I build that?', '我为什么要做这个？', 'So we can stop doing this.', '这样我们就不用干这个了。', -4, 6),
      o('It already exists.', '已经有了。', "Yes. I'm version two.", '对，我就是第二版。', 4, -6),
    ],
  },
  {
    id: 'code-ai-pair',
    slot: 'coding',
    q: { en: "You'll pair with our AI. It's more senior than you.", zh: '你会跟我们的 AI 结对编程。它级别比你高。' },
    opts: [
      o('Happy to learn from it.', '很乐意向它学习。', 'It asked for a different partner.', '它申请换个搭档。', 12, -14),
      o('Who gets blamed for the bugs?', 'bug 算谁的？', "You. It's senior.", '算你的。它级别高。', -6, 8),
      o('What level is it?', '它什么级别？', 'Staff. It started Tuesday.', 'Staff 级。周二刚入职。', 0, -4),
    ],
  },
  {
    id: 'code-prod-down',
    slot: 'coding',
    q: { en: "Walk me through debugging prod. It's down right now. For real.", zh: '讲讲你怎么排查线上故障。线上现在真挂了，不是演练。' },
    opts: [
      o('Start with the logs.', '先看日志。', "Here's my laptop. You have access now.", '用我电脑吧。你现在有权限了。', 9, -9),
      o("Shouldn't we stop the interview?", '要不先暂停面试？', 'No. This is the calmest room in the company.', '不用。这是全公司现在最冷静的会议室。', -5, 9),
      o('Check what changed.', '看看最近改了什么。', 'You did. You joined the call.', '你。你进会了。', 2, -6),
    ],
  },
  {
    id: 'code-hint',
    slot: 'coding',
    q: { en: "You're stuck. I'm allowed one hint. The hint is: you're stuck.", zh: '你卡住了。我可以给一个提示。提示是：你卡住了。' },
    opts: [
      o('Thank you, that helps.', '谢谢，很有帮助。', 'Great. That was your hint budget for the year.', '好的，你今年的提示额度用完了。', 11, -9),
      o("That's not a hint.", '这算什么提示。', "Correct. That one's free.", '对，这句不算，送你的。', -8, 6),
      o('Can I phone a friend?', '能打电话求助吗？', 'Your friend is my next interview. Same problem.', '你朋友就是我下一场的候选人，同一道题。', -2, -4),
    ],
  },

  // Culture fit
  {
    id: 'cul-add',
    slot: 'culture',
    q: {
      en: "We don't hire for culture fit. We hire for culture add. What would you add?",
      zh: '我们不看文化契合，看文化增量。你能给我们加点什么？',
    },
    opts: [
      o('Energy!', '活力！', 'We had energy last year. It quit.', '去年有过活力，后来离职了。', 14, -12),
      o('Boundaries.', '边界感。', "There's no column for that.", '表格里没有这一栏。', -6, 8),
      o('Snacks.', '零食。', "That's the biggest add so far.", '这是目前为止最大的增量。', 3, -3),
    ],
  },
  {
    id: 'cul-rto',
    slot: 'culture',
    q: {
      en: "We're back in the office five days a week. For collaboration. Your team is in another city.",
      zh: '我们恢复每周五天到岗了，为了协作。你的团队在另一个城市。',
    },
    opts: [
      o('Love collaborating.', '我最喜欢协作了。', 'Your calls start at eight. From the office.', '你的视频会早上八点开，在办公室开。', 12, -12),
      o('Then why go in?', '那我去干嘛？', 'To show up on the badge report.', '为了出现在刷卡报表上。', -4, 8),
      o("I'll badge in and leave.", '我刷完卡就走。', "That's a coffee badge. It counts.", '可以，考勤只认卡不认人。', 2, -4),
    ],
  },
  {
    id: 'cul-pto',
    slot: 'culture',
    q: { en: 'We have unlimited PTO. Nobody has used it.', zh: '我们年假不限天数。目前还没人休过。' },
    opts: [
      o('Love that.', '太好了。', "Perfect. Please don't.", '很好。请别休。', 10, -10),
      o('Can I take two weeks?', '我能休两周吗？', "Of course. We'll talk about it in your review.", '当然能。我们在绩效评估里聊聊这事。', -6, 6),
      o("What's the most anyone took?", '最多有人休过几天？', 'Dave took a week. Then Dave left.', 'Dave 休过一周。然后 Dave 就走了。', 1, -3),
    ],
  },
  {
    id: 'cul-midnight',
    slot: 'culture',
    q: { en: 'Do you post in the team channel after midnight? We notice.', zh: '你半夜还在工作群里发消息吗？我们会注意到的。' },
    opts: [
      o('Always.', '一直发。', 'We noticed you stopped on Saturday.', '我们注意到你周六没发。', 11, -11),
      o('Never.', '从来不发。', 'We noticed that too.', '这个我们也注意到了。', -7, 5),
      o('I schedule them.', '我定时发。', "We know. Everyone's go out at 12:01.", '我们知道。大家都定在零点零一分。', 3, -5),
    ],
  },
  {
    id: 'cul-values',
    slot: 'culture',
    q: { en: 'Our values are Ownership, Velocity and Family. Pick one to drop.', zh: '我们的价值观是主人翁、速度和家庭。选一个去掉。' },
    opts: [
      o('None of them.', '一个都不去。', "Then we'll add a fourth: Saturday.", '那我们再加一个：周六。', 12, -10),
      o('Family.', '家庭。', 'Correct. Family was the first value we laid off.', '答对了，家庭是第一个被优化掉的价值观。', -4, 6),
      o('Velocity.', '速度。', "Can't. It's the only one with a dashboard.", '去不掉。只有它有看板。', 2, -6),
    ],
  },
  {
    id: 'cul-quick-sync',
    slot: 'culture',
    q: {
      en: "Everyone just got a 15-minute invite called 'Quick sync.' How do you feel?",
      zh: '全员刚收到一个 15 分钟的日历邀请，标题叫「快速同步」。你什么感觉？',
    },
    opts: [
      o('Excited to sync!', '期待同步！', 'Bring your laptop. To return it.', '带上电脑。要还的。', 8, -12),
      o('Update my resume.', '更新简历。', 'Good instinct. The invite is from HR.', '直觉不错。邀请是 HR 发的。', -3, 8),
      o('Decline it.', '点拒绝。', 'Your badge declined you first.', '你的工牌先拒绝了你。', 4, -6),
    ],
  },
  {
    id: 'cul-personality',
    slot: 'culture',
    q: {
      en: 'Please take our personality test. There are no wrong answers. You got some wrong.',
      zh: '请做一下我们的性格测试。没有错误答案。你答错了几道。',
    },
    opts: [
      o('Retake it.', '重做一遍。', "Now you're an extrovert. Congrats.", '现在你是外向型了。恭喜。', 12, -12),
      o('There are no wrong answers.', '不是没有错误答案吗？', 'That was question one. Wrong.', '这是第一题。答错了。', -6, 8),
      o('Which ones?', '错了哪几道？', 'The honest ones.', '诚实的那几道。', -2, -2),
    ],
  },

  // Calibration
  {
    id: 'cal-ai-score',
    slot: 'calibration',
    q: { en: 'Our AI scored you 3.4 out of 5. The bar is 3.41.', zh: '我们的 AI 给你打了 3.4 分，满分 5 分。及格线是 3.41。' },
    opts: [
      o('How do I get to 3.41?', '怎么才能到 3.41？', 'Round ten.', '第十轮。', 14, -14),
      o("That's a rounding error.", '这就是四舍五入的误差。', 'So are you.', '你也是。', -6, 6),
      o('Can I appeal?', '我能申诉吗？', 'Sure. The AI handles appeals.', '可以，申诉也是 AI 处理。', 0, -4),
    ],
  },
  {
    id: 'cal-overqualified',
    slot: 'calibration',
    q: {
      en: "You're overqualified for this level and underqualified for the next one.",
      zh: '你对这个级别来说资历太高，对下一级来说又不够。',
    },
    opts: [
      o("I'll take the lower one.", '那我要低的那个。', "Lovely. We'll pay you for the one below it.", '好的，工资按再低一级发。', 8, -10),
      o('Then make a level in between.', '那就开个中间级别。', 'Making levels is two levels up.', '新开级别是比你高两级的人干的事。', -4, 0),
      o('So what level am I?', '那我到底是什么级别？', "Between. We don't hire between.", '中间。我们不招中间的。', -2, -4),
    ],
  },
  {
    id: 'cal-feedback',
    slot: 'calibration',
    q: { en: "We can't share feedback. But you'd be surprised.", zh: '反馈我们不能透露。但说出来你会挺意外的。' },
    opts: [
      o("That's fine.", '没关系。', 'Thanks. That was the feedback.', '谢谢，这就是反馈。', 12, -14),
      o('Please tell me.', '请告诉我吧。', 'Legal says no. Legal liked you, though.', '法务说不行。不过法务挺喜欢你的。', -5, 7),
      o('Off the record?', '私下说说呢？', "Off the record: 'unclear.'", '私下说：「不太清晰」。', 2, -4),
    ],
  },
  {
    id: 'cal-backchannel',
    slot: 'calibration',
    q: { en: "We did a backchannel. Your old coworker says you're 'fine.'", zh: '我们私下打听了一下。你前同事说你「还行」。' },
    opts: [
      o('Fine is good!', '还行就是好啊！', "Here, 'fine' is a no.", '在我们这，「还行」就是不行。', 9, -11),
      o("That's the nicest thing he's ever said.", '这是他说过最好听的话了。', "He said you'd say that.", '他说你会这么说。', -4, 7),
      o('Which coworker?', '哪个同事？', 'The one whose code you reviewed.', '你 review 过他代码的那个。', 1, -5),
    ],
  },
  {
    id: 'cal-future-candidate',
    slot: 'calibration',
    q: { en: "We're comparing you to a candidate who doesn't exist yet.", zh: '我们在拿你跟一个还不存在的候选人做比较。' },
    opts: [
      o("I'm better than him.", '我比他强。', 'He has never once asked about salary.', '他从来没问过薪资。', 12, -10),
      o('Then hire him.', '那你们招他吧。', 'We would. He keeps not existing.', '我们想招，他一直不存在。', -7, 7),
      o('What does he have that I lack?', '他有什么我没有的？', "Potential. You've used yours up.", '潜力。你的已经用完了。', 0, -6),
    ],
  },
  {
    id: 'cal-ten-years',
    slot: 'calibration',
    q: { en: 'You have ten years of experience. We count it as four.', zh: '你有十年经验。我们按四年算。' },
    opts: [
      o('Fair.', '合理。', 'Great. We count salary the same way.', '很好，工资我们也这么算。', 11, -9),
      o("Which six don't count?", '哪六年不算？', 'The ones before AI.', 'AI 出来之前的那几年。', -6, 8),
      o('Does this process count?', '这次面试流程算吗？', 'Six months. Counts as zero.', '六个月。算零年。', -1, -5),
    ],
  },
  {
    id: 'cal-team-match',
    slot: 'calibration',
    q: { en: "You passed! Now you're in team match. It can take a year.", zh: '你通过了！现在进入团队匹配阶段。可能要一年。' },
    opts: [
      o('Happy to wait.', '我愿意等。', 'Great. Your scores expire in six months.', '很好。你的面试成绩六个月后过期。', 12, -12),
      o('So I did not pass.', '那就是没过。', 'You passed. Into a waiting room.', '你过了。过到了候场区。', -4, 4),
      o('Can I pick a team?', '我能挑团队吗？', 'You can rank them. They rank you back.', '你可以给团队排序。团队也给你排。', 0, -6),
    ],
  },

  // Final round
  {
    id: 'fin-ai-offer',
    slot: 'final',
    q: {
      en: 'Your offer letter was AI-generated. Ignore the salary. It made that up.',
      zh: '你的 offer 是 AI 生成的。薪资那栏别当真，它编的。',
    },
    opts: [
      o('It looks great, thank you.', '看着挺好的，谢谢。', "It does. Here's the real one. Smaller number.", '是挺好的。这是真的那份，数字小一点。', 10, -10),
      o("I'll sign it as is.", '我就按这份签。', 'Finance is reading it now. Finance looks pale.', '财务正在看。财务脸都白了。', -8, 10),
      o('Which part is real?', '哪部分是真的？', 'The start date. Probably.', '入职日期。大概是。', 1, -7),
    ],
  },
  {
    id: 'fin-two-percent',
    slot: 'final',
    q: { en: 'We can go up 2% if you start Monday.', zh: '如果你周一入职，我们可以加 2%。' },
    opts: [
      o('Deal.', '成交。', 'The 2% kicks in after your first review.', '这 2% 等第一次绩效评估以后才生效。', 14, -14),
      o('I asked for 15.', '我要的是 15%。', 'And we heard 2.', '我们听到的是 2。', -4, 6),
      o('What about Tuesday?', '那周二呢？', '1.5.', '1.5%。', 2, -2),
    ],
  },
  {
    id: 'fin-other-offers',
    slot: 'final',
    q: { en: 'Before we wrap up, do you have any other offers?', zh: '最后问一下，你手上还有别的 offer 吗？' },
    opts: [
      o('None.', '没有。', "Wonderful. Then you'll love this number.", '太好了，那这个数字你会喜欢的。', 10, -14),
      o('Yes, a higher one.', '有，比你们高。', "From whom? We'll call them.", '哪家？我们打个电话问问。', -3, 8),
      o('I have a verbal.', '有个口头的。', 'So do we. Verbals are free.', '我们也有口头的。口头的不要钱。', 3, -3),
    ],
  },
  {
    id: 'fin-old-blog',
    slot: 'final',
    q: { en: 'The background check found your old blog.', zh: '背调发现了你以前的博客。' },
    opts: [
      o('I was young.', '那时候年轻。', 'The post is dated last Tuesday.', '那篇的日期是上周二。', 9, -11),
      o('I stand by it.', '我不收回。', 'So does the CEO. She subscribed.', 'CEO 也是。她订阅了。', -6, 6),
      o('Which one?', '哪个？', 'The one ranking interview processes. We were ninth.', '给面试流程排名的那个。我们排第九。', 1, -5),
    ],
  },
  {
    id: 'fin-keep-interviewing',
    slot: 'final',
    q: { en: "If you accept, please stop interviewing elsewhere. We won't.", zh: '你要是接了，就别再面别家了。我们会继续面。' },
    opts: [
      o('Of course.', '当然。', 'Good. We have two more finalists on Thursday.', '好的。我们周四还有两位终面候选人。', 12, -12),
      o('Same rule for you, then.', '那这条你们也得守。', 'That rule is for candidates.', '这条只管候选人。', -6, 6),
      o("Wait, you won't?", '等等，你们还面？', 'Until your start date. Just in case.', '一直面到你入职那天，以防万一。', -3, -3),
    ],
  },
  {
    id: 'fin-process-feedback',
    slot: 'final',
    q: { en: 'Thanks for doing nine rounds. Any feedback on our process?', zh: '谢谢你面了九轮。对我们的流程有什么反馈吗？' },
    opts: [
      o('It was great!', '非常好！', 'Can we quote you on the careers page?', '能把这句放到我们招聘页上吗？', 11, -11),
      o('It was too long.', '太长了。', "Noted. We'll add a round to discuss it.", '收到。我们加一轮专门讨论这个。', -7, 9),
      o('You first.', '你们先说。', 'Fine. You blinked a lot in round three.', '行。你第三轮眨眼有点多。', -1, -1),
    ],
  },
  {
    id: 'fin-ceo-clone',
    slot: 'final',
    q: { en: "The final round is with the CEO's AI clone.", zh: '终面由 CEO 的 AI 分身来面。' },
    opts: [
      o('Nice to meet you.', '很高兴认识你。', "It says you're a great fit. The real CEO hasn't decided.", '它说你很合适。CEO 本人还没决定。', 12, -10),
      o('Can I meet the real one?', '能见见本人吗？', 'Nobody has since 2024.', '2024 年以后就没人见过了。', -6, 6),
      o('Ask it for a raise.', '跟它要涨薪。', "It approved. It doesn't have access.", '它批了。它没权限。', 2, -6),
    ],
  },
]);
