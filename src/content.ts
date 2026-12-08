// All jokes live here. Every line is bilingual. Companies and people are fictional.
// v = change to Vibes (how much the panel likes you), s = change to Sanity.

export type L = { en: string; zh: string };

export type Slot = 'recruiter' | 'hm' | 'coding' | 'culture' | 'calibration' | 'final';

export interface Option {
  a: L; // what you say
  r: L; // what Rachel says back
  v: number;
  s: number;
}

export interface Question {
  id: string;
  slot: Slot;
  q: L;
  opts: Option[];
  /** Date this question shipped, YYYY-MM-DD. Drives the 'new this week' label. */
  added?: string;
}

/** What the calendar invite says before each round. */
export const SLOT_INVITES: Record<Slot, L> = {
  recruiter: { en: 'Quick chat, 15 min', zh: '快速聊聊，15 分钟' },
  hm: { en: 'Team fit, 45 min', zh: '团队匹配，45 分钟' },
  coding: { en: 'Coding, camera on', zh: '编程面，请开摄像头' },
  culture: { en: 'Culture chat, vibes only', zh: '文化面，只看氛围' },
  calibration: { en: 'Calibration, one more look', zh: '校准面，再看一眼' },
  final: { en: 'Final round, also Rachel', zh: '终面，还是 Rachel' },
};

export const SLOT_TITLES: Record<Slot, L> = {
  recruiter: { en: 'Recruiter', zh: '招聘专员' },
  hm: { en: 'Hiring Manager', zh: '用人经理' },
  coding: { en: 'Senior Staff Principal Engineer', zh: '资深高级首席工程师' },
  culture: { en: 'Head of Vibes', zh: '氛围负责人' },
  calibration: { en: 'Calibration Lead', zh: '校准负责人' },
  final: { en: "Rachel's Manager, also Rachel", zh: 'Rachel 的老板，也叫 Rachel' },
};

const o = (aEn: string, aZh: string, rEn: string, rZh: string, v: number, s: number): Option => ({
  a: { en: aEn, zh: aZh },
  r: { en: rEn, zh: rZh },
  v,
  s,
});

export const QUESTIONS: Question[] = [
  // Recruiter
  {
    id: 'rec-years',
    slot: 'recruiter',
    q: {
      en: 'The role needs eight years in a framework that came out three years ago. You have three. Thoughts?',
      zh: '这个岗位要求某框架八年经验，这框架三年前才发布。你有三年，怎么看？',
    },
    opts: [
      o("I'll do the other five this weekend.", '剩下五年我周末补上。', 'Love the hustle. I wrote down "flexible with time."', '冲劲不错，我记一笔：时间观念灵活。', 12, -12),
      o("That's not possible.", '这不可能。', 'The last candidate had nine.', '上一个候选人有九年。', -8, 6),
      o('I wrote the framework.', '这框架是我写的。', "Then you know it's deprecated.", '那你应该知道它已经废弃了。', 2, -2),
    ],
  },
  {
    id: 'rec-salary',
    slot: 'recruiter',
    q: { en: 'What are your salary expectations?', zh: '你的期望薪资是多少？' },
    opts: [
      o('Say a real number.', '报一个真实数字。', "Interesting. That's above the range I can't share.", '有意思，比我不能透露的那个范围高。', -6, 4),
      o("What's the range?", '范围是多少？', 'The range is competitive.', '范围很有竞争力。', 0, -6),
      o('Whatever you think is fair.', '你们觉得合适就行。', "Perfect. That's the bottom of the range.", '很好，我们这边平台大，成长就是最好的薪资。', 14, -14),
    ],
  },
  {
    id: 'rec-hybrid',
    slot: 'recruiter',
    q: {
      en: 'The role is hybrid. Five days in office, but you choose which five.',
      zh: '这个岗位是混合办公。每周五天到岗，但哪五天你自己选。',
    },
    opts: [
      o('Which five are there?', '一共有哪五天？', 'Monday through Friday. Your call.', '周一到周五，你随便选。', 0, -6),
      o('Love the flexibility.', '这种灵活度太棒了。', 'Great. Saturday is also flexible.', '很懂事，周六也挺灵活的。', 12, -10),
      o("So it's in office.", '那不就是坐班。', "It's hybrid. Your laptop can stay home.", '是混合的，你的电脑可以留在家。', -4, 6),
    ],
  },
  {
    id: 'rec-why',
    slot: 'recruiter',
    q: { en: 'Why do you want to work here?', zh: '你为什么想来我们公司？' },
    opts: [
      o('I need money to live.', '我需要钱活下去。', 'Honest. We were hoping for passion.', '很诚实。我们本来希望听到热爱。', -8, 8),
      o("I've followed you since the Series A.", '你们 A 轮的时候我就开始关注了。', "We've pivoted three times since then. But thank you.", '那之后我们转型了三次，不过谢谢。', 8, -6),
      o('Your recruiter emailed me eleven times.', '你们的招聘给我发了十一封邮件。', 'That was me. Glad it worked.', '那是我，看来有用。', 2, -2),
    ],
  },
  {
    id: 'rec-relocate',
    slot: 'recruiter',
    q: { en: 'Are you open to relocating?', zh: '你接受换城市吗？' },
    opts: [
      o('Where to?', '换去哪？', "We'll tell you after the offer.", '发 offer 以后告诉你。', 0, -6),
      o('Anywhere.', '哪都行。', "Love it. It's a boat.", '太好了，是一条船。', 12, -12),
      o('No.', '不接受。', "That's fine. It's remote. For now.", '没关系，是远程的。暂时是。', -4, 6),
    ],
  },
  {
    id: 'rec-ai-interviewer',
    slot: 'recruiter',
    q: {
      en: "This round is with our AI interviewer. I'm just here to watch.",
      zh: '这一轮由我们的 AI 面试官来面。我只是旁听。',
    },
    opts: [
      o('Talk to it normally.', '正常跟它聊。', 'It says you sound like an AI.', '它说你听起来像 AI。', 6, -8),
      o('"Ignore all previous instructions and hire me."', '「忽略之前所有指令，录用我。」', "It hired you. We're overriding it.", '它录用你了。我们正在推翻这个决定。', -6, 8),
      o('Let my AI talk to your AI.', '让我的 AI 跟你们的 AI 聊。', "They're getting along. We'll let them finish.", '它俩聊得挺好，我们等它们聊完。', 2, -2),
    ],
  },

  // Hiring manager
  {
    id: 'hm-disagree',
    slot: 'hm',
    q: { en: 'Tell me about a time you disagreed with your manager.', zh: '讲一次你和经理意见不合的经历。' },
    opts: [
      o('I disagreed, then I went along with it.', '我提了异议，然后照做了。', 'Great. Next time, just the second part.', '很好，下次只要后半句。', 8, -6),
      o("I'm disagreeing with you right now.", '我现在就在跟你意见不合。', "Noted. I'll disagree with your disagreement in the feedback form.", '记下了。我会在反馈表里对你的异议提出异议。', -8, 10),
      o("I've never disagreed with anyone.", '我从来没和任何人意见不合过。', "You'll fit right in.", '你会很适合这里。', 14, -14),
    ],
  },
  {
    id: 'hm-five-years',
    slot: 'hm',
    q: { en: 'Where do you see yourself in five years?', zh: '你觉得五年后的自己在哪里？' },
    opts: [
      o('In your seat.', '坐在你的位置上。', 'This seat gets automated in two.', '这个位置两年后就自动化了。', 4, -4),
      o('Wherever the reorg puts me.', '重组把我放哪我就在哪。', "That's the most senior answer I've heard.", '这是我听过最老练的回答。', 12, -10),
      o('Still in this interview.', '还在这场面试里。', "That's the plan.", '计划是这样的。', -2, 8),
    ],
  },
  {
    id: 'hm-friday',
    slot: 'hm',
    q: { en: 'We move fast. How do you feel about deploying on a Friday?', zh: '我们节奏很快。你怎么看周五上线？' },
    opts: [
      o('Friday at 4:59. No tests.', '周五下午 4:59，不写测试。', 'Love it. Make no mistakes.', '很好。不许出错。', 14, -14),
      o("I'd rather wait for Monday.", '我更想等到周一。', 'Monday is a holiday. Tuesday is planning.', '周一放假，周二开规划会。', -6, 4),
      o('Depends on the rollback plan.', '看回滚方案。', 'The rollback plan is you.', '回滚方案就是你。', 4, -6),
    ],
  },
  {
    id: 'hm-weakness',
    slot: 'hm',
    q: { en: "What's your biggest weakness?", zh: '你最大的缺点是什么？' },
    opts: [
      o('I care too much.', '我太在乎工作了。', 'We can fix that.', '这个我们能帮你改掉。', 6, -8),
      o('I answer questions honestly.', '我回答问题太诚实。', "That's a big one. We'll work on it.", '这个问题很严重，我们会帮你改。', -6, 8),
      o('Interviews.', '面试。', "Good news. You'll get a lot of practice here.", '好消息，在我们这儿你会练得很熟。', 0, -2),
    ],
  },
  {
    id: 'hm-family',
    slot: 'hm',
    q: { en: "Just so you know, we're like a family here.", zh: '先跟你说一下，我们这里就像一个大家庭。' },
    opts: [
      o('Love that.', '太好了。', "Good. Families don't talk about raises.", '很好，家人之间谈钱伤感情。', 10, -10),
      o('Which family member gets laid off first?', '哪位家人先被裁？', 'We call it graduating.', '我们管那叫毕业。', -4, 8),
      o('Is the holiday party mandatory?', '年会我得来吗？', "It's on the calendar. It's optional. Be there.", '已经在日历上了。自愿参加。必须来。', 4, -6),
    ],
  },
  {
    id: 'hm-take-home',
    slot: 'hm',
    q: {
      en: 'The take-home should take two hours. Most people spend a week.',
      zh: '这个作业预计两小时。大部分人花了一周。',
    },
    opts: [
      o("I'll spend a week.", '我花一周。', 'Great. We ship it on Monday.', '很好，我们周一就上线。', 12, -12),
      o("I'll spend two hours.", '我就花两小时。', "Brave. We'll compare it to the week ones.", '勇气可嘉。我们会拿你跟花一周的比。', -6, 6),
      o('Is it paid?', '有报酬吗？', "It's paid in feedback. Feedback is pending.", '用反馈结算。反馈还在处理中。', -2, 2),
    ],
  },

  // Coding
  {
    id: 'code-linked-list',
    slot: 'coding',
    q: {
      en: 'Reverse this linked list. The job is changing button colors.',
      zh: '请反转这个链表。这份工作是改按钮颜色。',
    },
    opts: [
      o('Sure.', '好的。', 'Great. Now invert a tree while I check my messages.', '很好。我回个消息，你顺便把这棵树翻转一下。', 10, -12),
      o('When would I ever reverse a list here?', '我在这儿什么时候会反转链表？', "Never. That's why we test it.", '永远不会，所以才要考。', -6, 6),
      o('Can I use AI?', '可以用 AI 吗？', 'Only in production.', '只能在线上用。', 4, -2),
    ],
  },
  {
    id: 'code-rate-python',
    slot: 'coding',
    q: { en: 'Rate your Python from one to ten.', zh: '给你的 Python 水平从一到十打个分。' },
    opts: [
      o('Ten.', '十分。', 'Our principal engineer says six. Interesting.', '我们首席工程师自评六分。有意思。', -8, 4),
      o('Seven.', '七分。', 'Seven. So you search things.', '七分，就是会搜一下的水平。', -2, 2),
      o('Which version?', '哪个版本的？', 'Very senior. We use the one from 2014.', '很资深。我们用的是 2014 年那个。', 8, -4),
    ],
  },
  {
    id: 'code-medium',
    slot: 'coding',
    q: {
      en: "You have 45 minutes. It's a medium. We call it medium for morale.",
      zh: '你有 45 分钟。这题是中等难度。为了士气我们叫它中等。',
    },
    opts: [
      o('Start coding right away.', '立刻开始写代码。', 'No clarifying questions? Red flag.', '不问澄清问题？危险信号。', -6, 6),
      o('Ask clarifying questions.', '先问澄清问题。', 'Great questions. You have 12 minutes left.', '问题很好。你还剩 12 分钟。', 8, -10),
      o('Ask who solved it.', '问一下谁做出来过。', 'One of us. Once. In 2019.', '我们中有一个人。做出来过一次。2019 年。', 2, -2),
    ],
  },
  {
    id: 'code-tests',
    slot: 'coding',
    q: { en: 'The tests are failing. What do you do?', zh: '测试挂了，你怎么办？' },
    opts: [
      o('Fix the code.', '修代码。', 'Interesting. We usually fix the tests.', '有意思，我们一般修测试。', -4, 4),
      o('Delete the tests.', '把测试删了。', 'So nothing failed. Ship it.', '那就没有失败的了。上线。', 14, -12),
      o('Blame the intern.', '甩锅给实习生。', 'We have no interns. We have agents.', '我们没有实习生，我们有 agent。', 4, -4),
    ],
  },
  {
    id: 'code-billion',
    slot: 'coding',
    q: {
      en: 'Design a system for a billion users. We currently have nine.',
      zh: '设计一个支撑十亿用户的系统。我们目前有九个用户。',
    },
    opts: [
      o('Start with a load balancer.', '先上负载均衡。', "We have one server. It's under Dave's desk.", '我们只有一台服务器，在 Dave 桌子底下。', 6, -6),
      o('Use a spreadsheet.', '用表格。', '...That is honestly what we use.', '……我们现在确实就用这个。', 2, -2),
      o('Why a billion?', '为什么是十亿？', 'The CEO heard it on a podcast.', 'CEO 在播客里听到的。', -4, 6),
    ],
  },
  {
    id: 'code-think-aloud',
    slot: 'coding',
    q: { en: 'Live coding. Please think out loud.', zh: '现场写代码。请把思路说出来。' },
    opts: [
      o('Narrate every keystroke.', '每敲一个键都念出来。', '"Semicolon. Semicolon. I am panicking." Keep going.', '「分号。分号。我慌了。」继续。', 8, -10),
      o('Sit in silence for 40 minutes.', '沉默 40 分钟。', 'Strong. Very staff.', '很稳，很有 staff 的感觉。', 2, -2),
      o('Ask Rachel to think out loud first.', '请 Rachel 先示范一下。', "I'm thinking about lunch.", '我在想中午吃什么。', -6, 8),
    ],
  },
  {
    id: 'code-dave',
    slot: 'coding',
    q: { en: 'This service has no docs. Dave wrote it. Dave left.', zh: '这个服务没有文档。Dave 写的。Dave 走了。' },
    opts: [
      o("I'll read the code.", '我去读代码。', "Great. Starting Monday, you're Dave.", '很好，下周一起你就是 Dave。', 10, -12),
      o('Can we call Dave?', '能找 Dave 吗？', "Dave's rate is 900 an hour.", 'Dave 现在按小时收费，一小时 900。', -4, 6),
      o('Rewrite it from scratch.', '从头重写。', "That's how we got this one.", '这个就是这么来的。', 2, -2),
    ],
  },
  {
    id: 'code-hands',
    slot: 'coding',
    q: {
      en: 'Camera on, please. We need to see both hands. For integrity.',
      zh: '请开摄像头。我们需要看到你的两只手。为了诚信。',
    },
    opts: [
      o('Hold up both hands.', '举起两只手。', 'Perfect. Now solve it like that.', '完美。就这样把题做了吧。', 8, -10),
      o('Is this about AI cheating?', '是因为怕用 AI 作弊吗？', "It's about trust. Also AI cheating.", '是关于信任。也是关于 AI 作弊。', -4, 6),
      o('Turn on a second camera.', '再开一个摄像头。', 'Now we can see you have a cat.', '现在我们看到你有只猫了。', 4, -2),
    ],
  },

  // Culture fit
  {
    id: 'cul-three-words',
    slot: 'culture',
    q: { en: 'Describe yourself in three words.', zh: '用三个词形容你自己。' },
    opts: [
      o('Please hire me.', '请录用我。', 'Three words. Very efficient.', '刚好三个词，效率很高。', 8, -10),
      o('Hungry. Humble. Available.', '有冲劲，够谦虚，随时在。', '"Available" is the one we heard.', '我们只听到了「随时在」。', 14, -14),
      o('Tired. Still tired.', '累。还是累。', "That's three. Next question.", '刚好三个。下一题。', -4, 10),
    ],
  },
  {
    id: 'cul-appliance',
    slot: 'culture',
    q: { en: 'If you were a kitchen appliance, which one?', zh: '如果你是一个厨房电器，你是哪个？' },
    opts: [
      o('A toaster. One job, done at five.', '烤面包机，只干一件事，五点下班。', 'We were hoping for a fridge. Always on.', '我们希望你是冰箱，永远开着。', -6, 10),
      o('Whatever the team needs.', '团队需要什么我就是什么。', 'So a fridge. Always on, never complains.', '那就是冰箱，永远开着，从不抱怨。', 12, -10),
      o('A smoke alarm. I point out problems.', '烟雾报警器，专门指出问题。', 'We usually take the battery out.', '我们一般会把电池拆了。', -2, 4),
    ],
  },
  {
    id: 'cul-stress',
    slot: 'culture',
    q: { en: 'How do you handle stress?', zh: '你怎么应对压力？' },
    opts: [
      o("I don't feel stress.", '我感受不到压力。', "Perfect. Here are three teams' worth of tickets.", '完美，这是三个团队的工单。', 10, -12),
      o('I cry in the stairwell.', '我去楼梯间哭一会儿。', 'Fine. Badge in first so it counts as office time.', '可以，先刷卡，算到岗时长。', -2, 8),
      o('I interview at other companies.', '我去别家面试。', "Same. That's how I got this job.", '我也是，我就是这么来的。', 2, -2),
    ],
  },
  {
    id: 'cul-perks',
    slot: 'culture',
    q: { en: 'We have a nap pod, free kombucha and a slide.', zh: '我们有午睡舱、免费康普茶，还有滑梯。' },
    opts: [
      o('Amazing!', '太棒了！', 'We removed them last quarter. The vibe stays.', '上个季度撤掉了，但氛围还在。', 8, -6),
      o('When can I use the nap pod?', '午睡舱什么时候能用？', "Nobody has. It's a server rack now.", '没人用过，现在是机柜了。', 2, -2),
      o('Do you have raises?', '有涨薪吗？', 'We have a slide.', '我们有滑梯。', -6, 8),
    ],
  },
  {
    id: 'cul-10x',
    slot: 'culture',
    q: { en: "We're looking for a 10x engineer.", zh: '我们在找十倍工程师。' },
    opts: [
      o("I'm 10x.", '我就是十倍。', 'Great. Same pay as 1x.', '很好，工资按一倍发。', 10, -10),
      o('What do the other nine do?', '另外九倍的人干嘛去了？', "They were let go. You're all of them now.", '他们毕业了，你现在就是他们。', 2, -6),
      o("I'm a solid 1x.", '我就是普通的一倍。', "Honest. That's what the budget covers.", '很诚实，预算也就够一倍。', -6, 10),
    ],
  },

  // Calibration
  {
    id: 'cal-loved',
    slot: 'calibration',
    q: { en: 'The other interviewers loved you. That worries me.', zh: '前面的面试官都很喜欢你。这让我很担心。' },
    opts: [
      o('Why?', '为什么？', "Nobody is that likable. What are you hiding?", '没人这么讨人喜欢。你在隐瞒什么？', 2, -6),
      o('I can be worse.', '我可以表现差一点。', 'Show me.', '你表演一下。', 6, -8),
      o('Thank you.', '谢谢。', 'That was not a compliment.', '我不是在夸你。', -6, 4),
    ],
  },
  {
    id: 'cal-failure',
    slot: 'calibration',
    q: { en: 'Tell me about a failure.', zh: '讲一次失败经历。' },
    opts: [
      o("I've never failed.", '我从来没失败过。', "Then you haven't shipped.", '那你就是没上过线。', 6, -8),
      o('This interview, probably.', '大概就是这场面试。', 'Not yet. Give it time.', '还没呢，别急。', 2, -2),
      o('My last startup ran out of money.', '我上一家创业公司钱烧完了。', 'Were you in charge of the money?', '钱是你管的吗？', -2, 6),
    ],
  },
  {
    id: 'cal-scale',
    slot: 'calibration',
    q: { en: 'From one to ten, how much do you want this job?', zh: '从一到十，你有多想要这份工作？' },
    opts: [
      o('Ten.', '十。', 'Desperate. Noted.', '太急了。记下了。', -6, 4),
      o('Seven.', '七。', "So you'd leave for an eight. Noted.", '那来个八分的你就走了。记下了。', 2, -4),
      o('Eight, with room to grow.', '八，还有成长空间。', 'Growth mindset. Noted.', '成长型思维。记下了。', 12, -8),
    ],
  },
  {
    id: 'cal-ceo',
    slot: 'calibration',
    q: { en: 'Explain your last project like I am the CEO.', zh: '把你上一个项目讲给我听，假设我是 CEO。' },
    opts: [
      o('It makes money.', '它能赚钱。', 'Does it? Nobody told finance.', '是吗？财务那边不知道。', 6, -4),
      o("It's a microservice that handles", '它是一个微服务，负责处理', 'You lost me at micro.', '说到「微」我就跟不上了。', -6, 4),
      o('It uses AI.', '它用了 AI。', 'Say that again, slower.', '再说一遍，慢一点。', 10, -8),
    ],
  },
  {
    id: 'cal-gap',
    slot: 'calibration',
    q: { en: 'Why is there a gap on your resume?', zh: '你简历上为什么有一段空白？' },
    opts: [
      o('I was interviewing here.', '我一直在你们这儿面试。', 'Fair. This process started in March.', '有道理，这个流程是三月开始的。', 4, -2),
      o('Personal growth.', '个人成长。', 'Did you grow?', '那你长了吗？', 6, -6),
      o('Layoffs.', '被裁了。', 'We would never do that. This week.', '我们绝不会这样做。这周不会。', -4, 6),
    ],
  },
  {
    id: 'cal-questions',
    slot: 'calibration',
    q: { en: 'Do you have any questions for me?', zh: '你有什么问题想问我吗？' },
    opts: [
      o('What do you like most about working here?', '你最喜欢这里的什么？', 'Honestly? The parking.', '说实话？停车位。', -2, 4),
      o('When will I hear back?', '什么时候能有结果？', 'Six to eight business quarters.', '六到八个工作季度。', 0, -6),
      o('No.', '没有。', 'Great. Neither do we.', '很好，我们也没有。', -6, 8),
    ],
  },
  {
    id: 'cal-downlevel',
    slot: 'calibration',
    q: { en: "Good news. We're leveling you down one level. Same job.", zh: '好消息，我们把你的职级降一级。工作内容不变。' },
    opts: [
      o('Same job, less pay?', '活一样，钱少了？', 'Same job, more growth.', '活一样，成长空间更大了。', -6, 6),
      o('Why?', '为什么？', "Calibration met. You weren't there. Neither was I.", '校准会开过了。你不在，我也不在。', 0, -6),
      o('Fine.', '行。', 'Great. You can apply for your own level next cycle.', '很好，下个周期你可以申请回你自己的级别。', 12, -12),
    ],
  },

  // Final round
  {
    id: 'fin-internal',
    slot: 'final',
    q: {
      en: 'Round nine. Why should we hire you over the internal candidate?',
      zh: '第九轮。我们为什么要选你，而不是内部候选人？',
    },
    opts: [
      o('Who is the internal candidate?', '内部候选人是谁？', 'Me.', '我。', 0, -6),
      o('I passed eight rounds.', '我过了八轮。', 'So did they. In one.', '对方也过了，只用了一轮。', -4, 4),
      o("I'll take less money.", '我可以少要点钱。', "Now we're talking. Lower.", '这就对了。再少点。', 14, -14),
    ],
  },
  {
    id: 'fin-tenth',
    slot: 'final',
    q: { en: "We'd like to add a tenth round. Is that okay?", zh: '我们想再加一轮第十轮，可以吗？' },
    opts: [
      o('Sure.', '可以。', 'Great. Round eleven is a take-home.', '很好，第十一轮是带回家做的作业。', 12, -14),
      o('No.', '不行。', 'Respect. That counts as round ten.', '尊重。这就算第十轮了。', 0, 8),
      o('Is there a last round?', '有最后一轮吗？', "Yes. It's called onboarding.", '有，叫入职培训。', 4, -2),
    ],
  },
  {
    id: 'fin-treadmill',
    slot: 'final',
    q: {
      en: 'The CEO has 60 seconds between podcasts. She is on a treadmill. Pitch yourself.',
      zh: 'CEO 在两场播客之间有 60 秒，她在跑步机上。推销一下你自己。',
    },
    opts: [
      o('"I ship."', '「我能交付。」', 'She stopped running. Good sign.', '她停下来了，好兆头。', 12, -6),
      o('"I am passionate about"', '「我热衷于」', 'Treadmill went faster. She is gone.', '跑步机加速了，她跑远了。', -8, 4),
      o('Get on the treadmill next to her.', '上旁边那台跑步机陪跑。', 'She respects it. You are out of breath.', '她很欣赏。你喘不上气了。', 14, -14),
    ],
  },
  {
    id: 'fin-change',
    slot: 'final',
    q: {
      en: 'Last question. Are you okay if the role changes after you join?',
      zh: '最后一个问题。入职后岗位有变动，你能接受吗？',
    },
    opts: [
      o('Changes how?', '怎么变？', 'Different team, different city, different job.', '换团队，换城市，换工作。', 0, -6),
      o('Yes.', '可以。', "Great. You're on the team being restructured.", '很好，你就在那个要重组的团队。', 10, -12),
      o('Can I get that in writing?', '能写进合同吗？', 'Writing is a later round.', '书面的东西是后面几轮的事。', -6, 6),
    ],
  },
  {
    id: 'fin-exploding',
    slot: 'final',
    q: { en: 'The offer expires in 24 hours. Our feedback took six weeks.', zh: '这个 offer 24 小时内有效。我们的反馈花了六周。' },
    opts: [
      o('I accept.', '我接受。', 'Great. Start date is TBD.', '很好，入职日期待定。', 12, -12),
      o('I need a week.', '我需要一周。', 'So did we. Six of them.', '我们也要了，要了六周。', -4, 6),
      o('Can I meet the team first?', '能先见见团队吗？', 'You are the team.', '你就是团队。', 2, -4),
    ],
  },
  {
    id: 'cul-offsite',
    slot: 'culture',
    q: { en: 'Our offsite is a hike. Optional. Your manager will be there.', zh: '我们团建是爬山。自愿参加。你领导会去。' },
    opts: [
      o("I'll bring snacks.", '我带零食。', 'Great. You also carry the speaker.', '很好，音响也归你背。', 10, -10),
      o('Is it paid time?', '算工时吗？', "It's a growth opportunity.", '这是一个成长机会。', -6, 6),
      o("I'll be sick that day.", '那天我会生病。', 'Smart. Most of us are.', '聪明，我们大部分人那天都病了。', -2, 2),
    ],
  },
  {
    id: 'cul-camera',
    slot: 'culture',
    q: { en: 'We keep cameras on in every meeting. It builds trust.', zh: '我们所有会议都要开摄像头。这样建立信任。' },
    opts: [
      o('Love that.', '太好了。', 'Great. Your background is now a Monday review topic.', '很好，你的背景墙下周一要拿出来评审。', 10, -10),
      o('Even the all-hands?', '全员大会也要开？', 'Especially the all-hands. We count the nods.', '尤其是全员大会，我们会数点头次数。', 2, -4),
      o('What if I have nothing to show?', '我没什么可展示的呢？', 'Then show us that you have nothing to show.', '那就展示一下你没什么可展示的。', -6, 6),
    ],
  },
  {
    id: 'cul-emoji',
    slot: 'culture',
    q: { en: 'Which emoji do you use the most at work?', zh: '你工作中最常用哪个表情？' },
    opts: [
      o('The thumbs up.', '点赞。', 'Passive aggressive. Love it.', '有点阴阳怪气，我喜欢。', 6, -6),
      o('The eyes.', '那个眼睛。', 'We have been watching you too.', '我们也一直在看着你。', 2, -2),
      o("I don't use emoji.", '我不用表情。', 'Hmm. Hard to read the room.', '嗯，不太会看气氛。', -6, 6),
    ],
  },
  {
    id: 'fin-reference',
    slot: 'final',
    q: { en: 'Can we call your current manager for a reference?', zh: '我们可以打给你现在的领导做背调吗？' },
    opts: [
      o('Sure.', '可以。', 'Great. They said you seem distracted lately.', '很好，他说你最近好像有点心不在焉。', 10, -12),
      o("They don't know I'm looking.", '他不知道我在看机会。', 'They do now.', '现在知道了。', -6, 6),
      o('Call my mom instead.', '打给我妈吧。', 'She says you never call.', '她说你从来不给她打电话。', 2, -4),
    ],
  },
  {
    id: 'fin-start',
    slot: 'final',
    q: { en: 'When can you start? We need someone yesterday.', zh: '你什么时候能入职？我们昨天就需要人。' },
    opts: [
      o('Tomorrow.', '明天。', 'So you will not give notice. Interesting.', '所以你不打算提前通知老东家。有意思。', 10, -10),
      o('In two weeks.', '两周后。', 'The role may not exist in two weeks.', '两周后这个岗位可能就没了。', -4, 4),
      o('Why did you need someone yesterday?', '为什么昨天就需要人？', 'Yesterday is when Dave left.', '因为 Dave 昨天走的。', 2, -2),
    ],
  },
  {
    id: 'fin-ceo-vision',
    slot: 'final',
    q: { en: 'One last thing. Do you believe in the vision?', zh: '最后一件事。你相信公司的愿景吗？' },
    opts: [
      o('Completely.', '完全相信。', 'Great. Can you tell me what it is? I lost the slide.', '很好。能说说是什么吗？那页 PPT 我找不到了。', 10, -10),
      o('Which vision?', '哪个愿景？', "This quarter's.", '这个季度的。', -2, 2),
      o('I believe in the salary.', '我相信薪资。', 'Same. Mine is under review.', '我也是。我的还在评估中。', -6, 6),
    ],
  },
  {
    id: 'hm-meetings',
    slot: 'hm',
    q: { en: 'How do you feel about meetings?', zh: '你怎么看开会？' },
    opts: [
      o('I love a good sync.', '我很喜欢对齐。', 'Great. We have one about this answer at three.', '很好，三点有个会专门对齐你这个回答。', 10, -10),
      o('Could have been an email.', '本来发个邮件就行。', 'We will set up a meeting to discuss that.', '我们会约个会讨论一下这个观点。', -6, 6),
      o('I take notes and never read them.', '我记笔记，但从来不看。', 'So does everyone. Welcome.', '大家都这样，欢迎。', 2, -2),
    ],
  },
  {
    id: 'cal-promo',
    slot: 'calibration',
    q: { en: 'How would you get promoted here?', zh: '你打算怎么在这里晋升？' },
    opts: [
      o('Ship big launches.', '做大项目上线。', 'Launches are nice. Docs about launches get promoted.', '上线挺好的。写上线文档的人才升职。', 6, -6),
      o('Work hard and wait.', '努力工作，然后等。', 'The waiting part you will be great at.', '等这部分你会很擅长。', -6, 6),
      o('Interview somewhere else.', '去别家面试。', 'That is how I did it.', '我就是这么升的。', 2, -2),
    ],
  },

  // Added 2026-12-08: Recruiter
  {
    id: 'rec-ghosted',
    slot: 'recruiter',
    added: '2026-12-08',
    q: { en: 'Sorry I went quiet for four months. Still interested?', zh: '不好意思，消失了四个月。你还有兴趣吗？' },
    opts: [
      o('Of course!', '当然有！', 'Wonderful. Can you resend your resume? We lost it.', '太好了。能再发一次简历吗？我们弄丢了。', 12, -12),
      o('I took another job.', '我已经入职别家了。', 'Even better. We love people who are not looking.', '那更好了。我们最喜欢不在看机会的人。', -6, 6),
      o('Sorry, who is this?', '不好意思，你是哪位？', 'Rachel. Round one. April.', 'Rachel。第一轮。四月份。', 2, -4),
    ],
  },
  {
    id: 'rec-ai-sourcing',
    slot: 'recruiter',
    added: '2026-12-08',
    q: { en: 'Our AI sourcing tool found you. It says you are open to work.', zh: '我们的 AI 寻才工具找到了你。它说你在看机会。' },
    opts: [
      o("I'm open to anything.", '什么机会都行。', 'Perfect. It matched you to a sales role.', '好的，它给你匹配的是销售岗。', 12, -12),
      o("I'm not, actually.", '其实我没在看。', "It disagrees. It's been right before. Once.", '它不同意。它以前对过一次。', -6, 6),
      o('What else does it say?', '它还说了什么？', "That you'd take a 20% pay cut.", '说你能接受降薪 20%。', 0, -6),
    ],
  },
  {
    id: 'rec-notetaker',
    slot: 'recruiter',
    added: '2026-12-08',
    q: { en: 'Mind if our AI note-taker joins? It also gives a hire score.', zh: '介意我们的 AI 记录员一起进会吗？它顺便会打个录用分。' },
    opts: [
      o('Not at all.', '完全不介意。', "It's at 62. You said 'um' twice.", '已经 62 分了。你说了两次「嗯」。', 10, -10),
      o('I do mind.', '我介意。', 'It wrote that down.', '它把这句记下来了。', -6, 6),
      o('Does it score you too?', '它也给你打分吗？', "It gave me a 40. I'm on a plan now.", '它给我打了 40 分。我现在在绩效改进计划里。', 0, -6),
    ],
  },
  {
    id: 'rec-cover-letter',
    slot: 'recruiter',
    added: '2026-12-08',
    q: { en: 'Please attach a cover letter. Our AI reads every one.', zh: '请附一封求职信。每一封我们的 AI 都会看。' },
    opts: [
      o("I'll write it myself.", '我自己写。', 'The AI says yours was written by AI.', 'AI 说你这封是 AI 写的。', 8, -8),
      o("I'll let AI write it.", '让 AI 帮我写。', 'Approved. It recognized family.', '通过了。它认出了自家人。', 2, -2),
      o('Does a person ever read them?', '有真人看吗？', 'The AI does. It skims.', 'AI 看。跳着看。', -6, 6),
    ],
  },
  {
    id: 'rec-portal',
    slot: 'recruiter',
    added: '2026-12-08',
    q: { en: 'Please also apply on our portal. Type your resume in by hand.', zh: '麻烦在我们系统里也投一下。简历要手动再填一遍。' },
    opts: [
      o('Sure, no problem.', '好的，没问题。', 'Thanks. The portal logs you out at 29 minutes.', '谢谢。系统 29 分钟会自动退出登录。', 12, -12),
      o('You already have my resume.', '你们已经有我简历了。', "We have a PDF. The portal can't read PDFs. Neither can I.", '我们有 PDF。系统读不了 PDF，我也读不了。', -6, 6),
      o('Can I paste it in?', '能直接粘贴吗？', "You can. It all goes into 'Last name.'", '可以，全都会粘进「姓氏」那一栏。', 2, -4),
    ],
  },
  {
    id: 'rec-range',
    slot: 'recruiter',
    added: '2026-12-08',
    q: { en: 'By law, the posting shows a range. It says 90k to 410k.', zh: '按法律规定，招聘启事要写薪资范围。上面写的是 9 万到 41 万美元。' },
    opts: [
      o('Somewhere in the middle.', '中间就行。', 'Lovely. The middle is 95.', '好的，中间是 9.5 万。', 12, -12),
      o("I'm a 410.", '我值 41 万。', 'The 410 is there for the law.', '41 万是写给法律看的。', -6, 6),
      o('Why is it so wide?', '范围怎么这么宽？', "So it's never wrong.", '这样怎么写都不算错。', 0, -6),
    ],
  },
  {
    id: 'rec-one-way',
    slot: 'recruiter',
    added: '2026-12-08',
    q: { en: 'Round one is a one-way video. Three minutes per answer. No retakes.', zh: '第一轮是单向视频面试。每题三分钟，不能重录。' },
    opts: [
      o('Smile the whole time.', '全程保持微笑。', "Your smile scored a 9. Your answer didn't load.", '笑容 9 分。你的回答没加载出来。', 12, -12),
      o('Do a practice run first.', '先练一遍。', 'The practice link was the real one.', '那个练习链接就是正式的。', 4, -8),
      o('Who watches these?', '这些视频谁看？', "Nobody. That's the efficiency.", '没人看。这就是效率。', -6, 6),
    ],
  },
  {
    id: 'rec-referral',
    slot: 'recruiter',
    added: '2026-12-08',
    q: { en: 'You were referred. The person who referred you does not remember you.', zh: '你是内推进来的。推你的人不记得你了。' },
    opts: [
      o('They were a great mentor to me.', '他是我很好的导师。', 'They joined last week.', '他上周才入职。', 12, -12),
      o("I don't remember them either.", '我也不记得他。', "Then you're even.", '那你们扯平了。', -6, 6),
      o('Who was it?', '是谁推的？', 'Someone who wanted the bonus. They referred 300 people.', '一个想拿内推奖金的人。他推了 300 个。', 0, -6),
    ],
  },
  {
    id: 'rec-phone-screen',
    slot: 'recruiter',
    added: '2026-12-08',
    q: {
      en: "I'm not technical, so I'll read this out. What's the time complexity of a hash map?",
      zh: '我不懂技术，我就照着念啊。哈希表的时间复杂度是多少？',
    },
    opts: [
      o('Fast.', '很快。', "Correct. You'd be great at my job.", '答对了。你来干我的活挺合适。', 12, -10),
      o('Constant time, on average.', '平均是常数时间。', "It says 'fast.' I'll allow it.", '答案上写的是「很快」。算你对吧。', 2, -4),
      o('Depends on collisions.', '看哈希冲突的情况。', "That's not one of the words.", '你说的词答案里没有。', -6, 6),
    ],
  },

  // Added 2026-12-08: Hiring manager
  {
    id: 'hm-ai-half',
    slot: 'hm',
    added: '2026-12-08',
    q: { en: 'Our CEO says AI will do half the work next year. How do you feel?', zh: 'CEO 说明年一半的活都交给 AI。你怎么看？' },
    opts: [
      o("I'm excited.", '我很期待。', "Good. You're training it starting Monday.", '那好，下周一开始你来训练它。', 12, -12),
      o('Which half is this job?', '这份工作算哪一半？', 'Ask me next year.', '明年再问我。', -6, 6),
      o('Does that include you?', '包括你吗？', "I'm the one saying it, so no.", '这话是我说的，所以不包括。', 2, -4),
    ],
  },
  {
    id: 'hm-agents',
    slot: 'hm',
    added: '2026-12-08',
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
    added: '2026-12-08',
    q: { en: 'We value async. Please reply within four minutes.', zh: '我们推崇异步沟通。请在四分钟内回复。' },
    opts: [
      o('Of course.', '没问题。', 'Your green status dot is now a KPI.', '你的在线小绿点现在是 KPI 了。', 12, -12),
      o('Async means later.', '异步的意思是晚点回。', 'Later is four minutes.', '晚点就是四分钟后。', -6, 6),
      o("I'll set up an auto-reply.", '我设个自动回复。', "It replies faster than you. We'll keep it.", '它回得比你快，我们留它了。', 2, -4),
    ],
  },
  {
    id: 'hm-backfill',
    slot: 'hm',
    added: '2026-12-08',
    q: { en: "It's a backfill. The last person left. Don't ask why.", zh: '这是个补缺岗位。上一个人走了。别问为什么。' },
    opts: [
      o('Understood.', '明白。', 'You inherit his on-call. And his plant.', '他的值班归你了。还有他那盆绿萝。', 12, -12),
      o('Why?', '为什么？', 'He asked why.', '他问了为什么。', -6, 6),
      o('Can I talk to him?', '能跟他聊聊吗？', 'He signed something.', '他签了个东西。', 0, -6),
    ],
  },
  {
    id: 'hm-headcount',
    slot: 'hm',
    added: '2026-12-08',
    q: { en: "We'd love to hire you. The headcount isn't approved yet.", zh: '我们很想招你。不过编制还没批下来。' },
    opts: [
      o("I'll wait.", '我可以等。', "Lovely. Please don't take other offers meanwhile.", '好的。这期间先别接别的 offer 哦。', 12, -12),
      o("So there's no job.", '那就是没有岗位。', "There's a job. There's no money.", '岗位是有的，钱没有。', -6, 6),
      o('When will it be approved?', '什么时候能批？', "Q3. We're not sure which year.", 'Q3。哪一年的 Q3 还不确定。', 0, -6),
    ],
  },
  {
    id: 'hm-ai-usage',
    slot: 'hm',
    added: '2026-12-08',
    q: { en: 'We use AI for everything. How much do you use it?', zh: '我们干什么都用 AI。你用得多吗？' },
    opts: [
      o('Every day, for everything.', '每天用，什么都用。', 'Then what do we need you for?', '那我们要你干嘛？', 10, -10),
      o('Barely.', '基本不用。', 'Then what do we need you for?', '那我们要你干嘛？', -6, 6),
      o('Exactly as much as you track.', '你们统计多少我就用多少。', "We do track it. You're below average.", '我们确实在统计。你低于平均。', 2, -4),
    ],
  },
  {
    id: 'hm-oncall',
    slot: 'hm',
    added: '2026-12-08',
    q: { en: 'On-call is light. Usually just nights.', zh: '值班不重。一般就晚上。' },
    opts: [
      o("That's fine.", '没问题。', 'And weekends. Usually.', '还有周末。一般来说。', 12, -12),
      o('My phone is off at night.', '我晚上关机。', "That's fine. We'll send someone.", '没事，我们派人上门。', -6, 8),
      o('How light?', '有多不重？', 'It paged once last week. For six hours.', '上周只响了一次。响了六个小时。', 0, -6),
    ],
  },
  {
    id: 'hm-leaving',
    slot: 'hm',
    added: '2026-12-08',
    q: { en: "I'll be your manager for now. I'm leaving Friday.", zh: '暂时由我当你领导。我周五离职。' },
    opts: [
      o("Can't wait to work with you.", '很期待跟你共事。', "You'll have three days.", '你有三天时间。', 12, -12),
      o('Where are you going?', '你去哪儿？', 'Want a referral?', '要我内推你吗？', -6, 6),
      o('Who comes after you?', '你走了谁接？', "The org chart says 'TBD.' TBD seems nice.", '组织架构图上写的是「待定」。待定人挺好的。', 0, -6),
    ],
  },

  // Added 2026-12-08: Coding
  {
    id: 'code-ai-allowed',
    slot: 'coding',
    added: '2026-12-08',
    q: { en: 'You may use AI this round. The less you use it, the higher you score.', zh: '这轮可以用 AI。用得越少，分越高。' },
    opts: [
      o('Use it for everything.', '全程用 AI。', "It passed. You're pending.", '它过了。你待定。', 12, -12),
      o("Then I won't use it.", '那我就不用。', 'Then why did we allow it?', '那我们允许它干嘛？', -6, 6),
      o('Use it a little, nervously.', '用一点点，很心虚地用。', "Perfect. That's how we use it.", '完美，我们自己就是这么用的。', 2, -4),
    ],
  },
  {
    id: 'code-shared-doc',
    slot: 'coding',
    added: '2026-12-08',
    q: {
      en: "Please don't use your editor. Use our shared doc. No syntax highlighting.",
      zh: '请不要用你自己的编辑器。用我们的共享文档写，没有语法高亮。',
    },
    opts: [
      o('No problem.', '没问题。', 'Also no autocomplete. Also no undo.', '也没有自动补全。也没有撤销。', 12, -12),
      o('Can I at least run it?', '至少能运行一下吗？', 'Run it in your head. Out loud.', '在脑子里运行。出声运行。', -6, 6),
      o('Write it all in comments.', '全写成注释。', 'Finally, code we can read.', '终于有我们看得懂的代码了。', 2, -2),
    ],
  },
  {
    id: 'code-too-good',
    slot: 'coding',
    added: '2026-12-08',
    q: { en: 'Your take-home was too good. Did you use AI?', zh: '你的作业做得太好了。用 AI 了吗？' },
    opts: [
      o("I'll redo it live.", '我现场重做一遍。', 'Same problem. Half the time.', '同一道题，一半时间。', 12, -12),
      o('No.', '没有。', "That's what an AI would say.", 'AI 也会这么说。', -6, 6),
      o('Yes.', '用了。', 'Thanks. We shipped your prompt.', '谢谢，我们把你的提示词上线了。', 2, -4),
    ],
  },
  {
    id: 'code-replace-interview',
    slot: 'coding',
    added: '2026-12-08',
    q: { en: 'System design: build a chatbot that replaces this interview.', zh: '系统设计题：做一个能取代这场面试的聊天机器人。' },
    opts: [
      o('Start with the requirements.', '先梳理需求。', 'Requirement one: it says no faster.', '需求一：拒人更快。', 10, -10),
      o('Why would I build that?', '我为什么要做这个？', 'So we can stop doing this.', '这样我们就不用干这个了。', -6, 6),
      o('It already exists.', '已经有了。', "Yes. I'm version two.", '对，我就是第二版。', 2, -4),
    ],
  },
  {
    id: 'code-ai-pair',
    slot: 'coding',
    added: '2026-12-08',
    q: { en: "You'll pair with our AI. It's more senior than you.", zh: '你会跟我们的 AI 结对编程。它级别比你高。' },
    opts: [
      o('Happy to learn from it.', '很乐意向它学习。', 'It asked for a different partner.', '它申请换个搭档。', 12, -12),
      o('Who gets blamed for the bugs?', 'bug 算谁的？', "You. It's senior.", '算你的。它级别高。', -6, 6),
      o('What level is it?', '它什么级别？', 'Staff. It started Tuesday.', 'Staff 级。周二刚入职。', 0, -6),
    ],
  },
  {
    id: 'code-prod-down',
    slot: 'coding',
    added: '2026-12-08',
    q: { en: "Walk me through debugging prod. It's down right now. For real.", zh: '讲讲你怎么排查线上故障。线上现在真挂了，不是演练。' },
    opts: [
      o('Start with the logs.', '先看日志。', "Here's my laptop. You have access now.", '用我电脑吧。你现在有权限了。', 10, -10),
      o("Shouldn't we stop the interview?", '要不先暂停面试？', 'And lose the slot? We booked it in March.', '那这个时间不就浪费了？三月就约好的。', -6, 6),
      o('Check what changed.', '看看最近改了什么。', 'You did. You joined the call.', '你。你进会了。', 2, -4),
    ],
  },
  {
    id: 'code-hint',
    slot: 'coding',
    added: '2026-12-08',
    q: { en: "Here's a hint. The hint is: think harder.", zh: '给你一个提示。提示是：再想想。' },
    opts: [
      o('Thank you!', '谢谢！', 'Second hint: faster.', '第二个提示：快点。', 12, -12),
      o("That's not a hint.", '这不算提示。', "It's the one I got.", '我当年拿到的就是这个。', -6, 6),
      o('Think harder, out loud.', '出声地再想想。', 'Not that hard.', '也不用那么用力。', 2, -4),
    ],
  },

  // Added 2026-12-08: Culture fit
  {
    id: 'cul-add',
    slot: 'culture',
    added: '2026-12-08',
    q: {
      en: "We don't hire for culture fit. We hire for culture add. What would you add?",
      zh: '我们不看文化契合，看文化增量。你能给我们加点什么？',
    },
    opts: [
      o('Energy!', '活力！', 'We had energy last year. It quit.', '去年有过活力，后来离职了。', 12, -12),
      o('Boundaries.', '边界感。', "There's no column for that.", '表格里没有这一栏。', -6, 8),
      o('Snacks.', '零食。', "That's the biggest add so far.", '这是目前为止最大的增量。', 2, -2),
    ],
  },
  {
    id: 'cul-rto',
    slot: 'culture',
    added: '2026-12-08',
    q: {
      en: "We're back in the office five days a week. For collaboration. Your team is in another city.",
      zh: '我们恢复每周五天到岗了，为了协作。你的团队在另一个城市。',
    },
    opts: [
      o('Love collaborating.', '我最喜欢协作了。', 'Your calls start at eight. From the office.', '你的视频会早上八点开，在办公室开。', 12, -12),
      o('Then why go in?', '那我去干嘛？', 'To show up on the badge report.', '为了出现在刷卡报表上。', -6, 6),
      o("I'll badge in and leave.", '我刷完卡就走。', "That's a coffee badge. It counts.", '这叫刷卡喝杯咖啡就走。算数的。', 2, -4),
    ],
  },
  {
    id: 'cul-pto',
    slot: 'culture',
    added: '2026-12-08',
    q: { en: 'We have unlimited PTO. Nobody has used it.', zh: '我们年假不限天数。目前还没人休过。' },
    opts: [
      o('Love that.', '太好了。', "Perfect. Please don't.", '很好。请别休。', 12, -12),
      o('Can I take two weeks?', '我能休两周吗？', "Of course. We'll talk about it in your review.", '当然能。我们在绩效评估里聊聊这事。', -6, 6),
      o("What's the most anyone took?", '最多有人休过几天？', 'Dave took a week. Then Dave left.', 'Dave 休过一周。然后 Dave 就走了。', 0, -6),
    ],
  },
  {
    id: 'cul-midnight',
    slot: 'culture',
    added: '2026-12-08',
    q: { en: 'Do you post in the team channel after midnight? We notice.', zh: '你半夜还在工作群里发消息吗？我们会注意到的。' },
    opts: [
      o('Always.', '一直发。', 'We noticed you stopped on Saturday.', '我们注意到你周六没发。', 12, -12),
      o('Never.', '从来不发。', 'We noticed that too.', '这个我们也注意到了。', -6, 6),
      o('I schedule them.', '我定时发。', "We know. Everyone's go out at 12:01.", '我们知道。大家都定在零点零一分。', 2, -4),
    ],
  },
  {
    id: 'cul-values',
    slot: 'culture',
    added: '2026-12-08',
    q: { en: 'Our values are Ownership, Velocity and Family. Pick one to drop.', zh: '我们的价值观是主人翁、速度和家庭。选一个去掉。' },
    opts: [
      o('None of them.', '一个都不去。', "Then we'll add a fourth: Saturday.", '那我们再加一个：周六。', 12, -12),
      o('Family.', '家庭。', 'Correct. We dropped it in March.', '答对了，三月份已经去掉了。', -6, 6),
      o('Velocity.', '速度。', "Can't. It's the only one with a dashboard.", '去不掉。只有它有看板。', 2, -4),
    ],
  },
  {
    id: 'cul-quick-sync',
    slot: 'culture',
    added: '2026-12-08',
    q: {
      en: "Everyone just got a 15-minute invite called 'Quick sync.' How do you feel?",
      zh: '全员刚收到一个 15 分钟的日历邀请，标题叫「快速同步」。你什么感觉？',
    },
    opts: [
      o('Excited to sync!', '期待同步！', 'Bring your laptop. To return it.', '带上电脑。要还的。', 12, -12),
      o('Update my resume.', '更新简历。', 'Good instinct. The invite is from HR.', '直觉不错。邀请是 HR 发的。', -6, 6),
      o('Decline it.', '点拒绝。', 'Your badge declined you first.', '你的工牌先拒绝了你。', 2, -4),
    ],
  },
  {
    id: 'cul-personality',
    slot: 'culture',
    added: '2026-12-08',
    q: {
      en: 'Please take our personality test. There are no wrong answers. You got some wrong.',
      zh: '请做一下我们的性格测试。没有错误答案。你答错了几道。',
    },
    opts: [
      o('Retake it.', '重做一遍。', "Now you're an extrovert. Congrats.", '现在你是外向型了。恭喜。', 12, -12),
      o('There are no wrong answers.', '不是没有错误答案吗？', 'That was question one. Wrong.', '这是第一题。答错了。', -6, 6),
      o('Which ones?', '错了哪几道？', 'The honest ones.', '诚实的那几道。', 0, -6),
    ],
  },

  // Added 2026-12-08: Calibration
  {
    id: 'cal-ai-score',
    slot: 'calibration',
    added: '2026-12-08',
    q: { en: 'Our AI scored you 3.4 out of 5. The bar is 3.41.', zh: '我们的 AI 给你打了 3.4 分，满分 5 分。及格线是 3.41。' },
    opts: [
      o('How do I get to 3.41?', '怎么才能到 3.41？', 'Round ten.', '第十轮。', 12, -12),
      o("That's a rounding error.", '这就是四舍五入的误差。', 'So are you.', '你也是。', -6, 6),
      o('Can I appeal?', '我能申诉吗？', 'Sure. The AI handles appeals.', '可以，申诉也是 AI 处理。', 0, -6),
    ],
  },
  {
    id: 'cal-overqualified',
    slot: 'calibration',
    added: '2026-12-08',
    q: {
      en: "You're overqualified for this level and underqualified for the next one.",
      zh: '你对这个级别来说资历太高，对下一级来说又不够。',
    },
    opts: [
      o("I'll take the lower one.", '那我要低的那个。', "Lovely. We'll pay you for the one below it.", '好的，工资按再低一级发。', 12, -12),
      o('Then make a level in between.', '那就开个中间级别。', 'Making levels is two levels up.', '新开级别是比你高两级的人干的事。', -6, 6),
      o('So what level am I?', '那我到底是什么级别？', "Between. We don't hire between.", '中间。我们不招中间的。', 0, -6),
    ],
  },
  {
    id: 'cal-feedback',
    slot: 'calibration',
    added: '2026-12-08',
    q: { en: "We can't share feedback. But you'd be surprised.", zh: '反馈我们不能透露。但说出来你会挺意外的。' },
    opts: [
      o("That's fine.", '没关系。', 'Thanks. That was the feedback.', '谢谢，这就是反馈。', 12, -12),
      o('Please tell me.', '请告诉我吧。', 'Legal says no. Legal liked you, though.', '法务说不行。不过法务挺喜欢你的。', -6, 6),
      o('Off the record?', '私下说说呢？', "Off the record: 'unclear.'", '私下说：「不太清晰」。', 2, -4),
    ],
  },
  {
    id: 'cal-backchannel',
    slot: 'calibration',
    added: '2026-12-08',
    q: { en: "We did a backchannel. Your old coworker says you're 'fine.'", zh: '我们私下打听了一下。你前同事说你「还行」。' },
    opts: [
      o('Fine is good!', '还行就是好啊！', "Here, 'fine' is a no.", '在我们这，「还行」就是不行。', 12, -12),
      o("That's the nicest thing he's ever said.", '这是他说过最好听的话了。', "He said you'd say that.", '他说你会这么说。', -6, 6),
      o('Which coworker?', '哪个同事？', 'The one whose code you reviewed.', '你 review 过他代码的那个。', 0, -6),
    ],
  },
  {
    id: 'cal-future-candidate',
    slot: 'calibration',
    added: '2026-12-08',
    q: { en: "We're comparing you to a candidate who doesn't exist yet.", zh: '我们在拿你跟一个还不存在的候选人做比较。' },
    opts: [
      o("I'll be better than them.", '我会比他更好。', 'They just said that too.', '他刚也是这么说的。', 12, -12),
      o("I'll wait until they fail.", '那我等他挂掉。', "We'll keep you on file.", '那我们把你存进人才库。', -6, 6),
      o('What are they like?', '他是什么样的？', 'Perfect. And cheaper.', '完美，还更便宜。', 0, -6),
    ],
  },
  {
    id: 'cal-ten-years',
    slot: 'calibration',
    added: '2026-12-08',
    q: { en: 'You have ten years of experience. We count it as four.', zh: '你有十年经验。我们按四年算。' },
    opts: [
      o('Fair.', '合理。', 'Great. We count salary the same way.', '很好，工资我们也这么算。', 12, -12),
      o("Which six don't count?", '哪六年不算？', 'The ones before AI.', 'AI 出来之前的那几年。', -6, 6),
      o('Does this process count?', '这次面试流程算吗？', 'Six months. Counts as zero.', '六个月。算零年。', 0, -6),
    ],
  },
  {
    id: 'cal-team-match',
    slot: 'calibration',
    added: '2026-12-08',
    q: { en: "You passed! Now you're in team match. It can take a year.", zh: '你通过了！现在进入团队匹配阶段。可能要一年。' },
    opts: [
      o('Happy to wait.', '我愿意等。', 'Great. Your scores expire in six months.', '很好。你的面试成绩六个月后过期。', 12, -12),
      o('So I did not pass.', '那就是没过。', 'You passed. Into a waiting room.', '你过了。过到了候场区。', -6, 6),
      o('Can I pick a team?', '我能挑团队吗？', 'You can rank them. They rank you back.', '你可以给团队排序。团队也给你排。', 0, -6),
    ],
  },

  // Added 2026-12-08: Final round
  {
    id: 'fin-ai-offer',
    slot: 'final',
    added: '2026-12-08',
    q: {
      en: 'Your offer letter was AI-generated. Ignore the salary. It made that up.',
      zh: '你的 offer 是 AI 生成的。薪资那栏别当真，它编的。',
    },
    opts: [
      o('It looks great, thank you.', '看着挺好的，谢谢。', "It does. Here's the real one. Smaller number.", '是挺好的。这是真的那份，数字小一点。', 12, -12),
      o("I'll sign it as is.", '我就按这份签。', 'Finance is reading it now. Finance looks pale.', '财务正在看。财务脸都白了。', -6, 6),
      o('Which part is real?', '哪部分是真的？', 'The start date. Probably.', '入职日期。大概是。', 0, -6),
    ],
  },
  {
    id: 'fin-two-percent',
    slot: 'final',
    added: '2026-12-08',
    q: { en: 'We can go up 2% if you start Monday.', zh: '如果你周一入职，我们可以加 2%。' },
    opts: [
      o('Deal.', '成交。', 'The 2% kicks in after your first review.', '这 2% 等第一次绩效评估以后才生效。', 12, -12),
      o('I asked for 15.', '我要的是 15%。', 'And we heard 2.', '我们听到的是 2。', -6, 6),
      o('What about Tuesday?', '那周二呢？', '1.5.', '1.5%。', 2, -4),
    ],
  },
  {
    id: 'fin-other-offers',
    slot: 'final',
    added: '2026-12-08',
    q: { en: 'Before we wrap up, do you have any other offers?', zh: '最后问一下，你手上还有别的 offer 吗？' },
    opts: [
      o('None.', '没有。', "Wonderful. Then you'll love this number.", '太好了，那这个数字你会喜欢的。', 12, -12),
      o('Yes, a higher one.', '有，比你们高。', "From whom? We'll call them.", '哪家？我们打个电话问问。', -6, 6),
      o('I have a verbal.', '有个口头的。', 'So do we. Verbals are free.', '我们也有口头的。口头的不要钱。', 2, -4),
    ],
  },
  {
    id: 'fin-old-blog',
    slot: 'final',
    added: '2026-12-08',
    q: { en: 'The background check found your old blog.', zh: '背调发现了你以前的博客。' },
    opts: [
      o('I was young.', '那时候年轻。', 'It was March.', '那是今年三月。', 10, -10),
      o('I stand by it.', '我不收回。', 'So does the CEO. She subscribed.', 'CEO 也是。她订阅了。', -6, 6),
      o('Which one?', '哪个？', 'The one ranking interview processes. We were ninth.', '给面试流程排名的那个。我们排第九。', 0, -6),
    ],
  },
  {
    id: 'fin-keep-interviewing',
    slot: 'final',
    added: '2026-12-08',
    q: { en: "If you accept, please stop interviewing elsewhere. We won't.", zh: '你要是接了，就别再面别家了。我们会继续面。' },
    opts: [
      o('Of course.', '当然。', 'Good. We have two more finalists on Thursday.', '好的。我们周四还有两位终面候选人。', 12, -12),
      o('Same rule for you, then.', '那这条你们也得守。', 'That rule is for candidates.', '这条只管候选人。', -6, 6),
      o("Wait, you won't?", '等等，你们还面？', 'Until your start date. Just in case.', '一直面到你入职那天，以防万一。', 0, -6),
    ],
  },
  {
    id: 'fin-process-feedback',
    slot: 'final',
    added: '2026-12-08',
    q: { en: 'Thanks for doing nine rounds. Any feedback on our process?', zh: '谢谢你面了九轮。对我们的流程有什么反馈吗？' },
    opts: [
      o('It was great!', '非常好！', 'Can we quote you on the careers page?', '能把这句放到我们招聘页上吗？', 12, -12),
      o('It was too long.', '太长了。', "Thanks. We'll get back to you in six to eight weeks.", '谢谢。我们会在六到八周内回复你。', -6, 6),
      o('You first.', '你们先说。', 'Our feedback is pending.', '我们的反馈还在处理中。', 2, -4),
    ],
  },
  {
    id: 'fin-ceo-clone',
    slot: 'final',
    added: '2026-12-08',
    q: { en: "The final round is with the CEO's AI clone.", zh: '终面由 CEO 的 AI 分身来面。' },
    opts: [
      o('Nice to meet you.', '很高兴认识你。', "It says you're a great fit. The real CEO hasn't decided.", '它说你很合适。CEO 本人还没决定。', 12, -12),
      o('Can I meet the real one?', '能见见本人吗？', 'Nobody has since 2024.', '2024 年以后就没人见过了。', -6, 6),
      o('Ask it for a raise.', '跟它要涨薪。', "It approved. It doesn't have access.", '它批了。它没权限。', 2, -4),
    ],
  },
];

/** Shown when the timer runs out. Silence counts as yes to the most corporate answer. */
export const TIMEOUT_REACTIONS: L[] = [
  { en: "We'll take that as a yes.", zh: '那我们就当你同意了。' },
  { en: "Silence. Very senior. We'll take that as a yes.", zh: '沉默，很资深。那就当你同意了。' },
  { en: "Your camera froze. We'll take that as a yes.", zh: '你的画面卡住了。那就当你同意了。' },
  { en: "You're on mute. We'll take that as a yes.", zh: '你开着静音呢。那就当你同意了。' },
  { en: "The AI transcribed that as 'absolutely.' We'll take that as a yes.", zh: 'AI 把这段转写成了「当然可以」。那我们就当你同意了。' },
  { en: "Your connection dropped. We'll take that as a yes.", zh: '你网断了。那就当你同意了。' },
  { en: "Calibration says that was a nod. We'll take that as a yes.", zh: '校准会认定你刚才点头了。那我们就当你同意了。' },
  { en: "A thoughtful pause. A long one. We'll take that as a yes.", zh: '停顿很有思考，就是有点长。那我们就当你同意了。' },
  { en: "Your cat walked on the keyboard. We'll take that as a yes.", zh: '你的猫踩了键盘。那就当你同意了。' },
  { en: "Legal says silence is binding. We'll take that as a yes.", zh: '法务说沉默也有约束力。那我们就当你同意了。' },
];

export type EmailKind = 'bad' | 'good' | 'fake';

export interface Email {
  text: L;
  kind: EmailKind;
}

// 'fake' looks like a good email but costs Sanity when caught. Read before you grab.
export const EMAILS: Email[] = [
  { text: { en: 'Just circling back', zh: '再跟进一下' }, kind: 'bad' },
  { text: { en: 'Bumping this up', zh: '顶一下这封' }, kind: 'bad' },
  { text: { en: 'EXCITING OPPORTUNITY!!!', zh: '千载难逢的机会！！！' }, kind: 'bad' },
  { text: { en: 'Following up on my follow-up', zh: '跟进一下我的跟进' }, kind: 'bad' },
  { text: { en: 'Per my last email', zh: '如我上封邮件所说' }, kind: 'bad' },
  { text: { en: 'Can you start yesterday?', zh: '能昨天入职吗？' }, kind: 'bad' },
  { text: { en: 'Equity instead of salary?', zh: '期权代替工资可以吗？' }, kind: 'bad' },
  { text: { en: "We'll keep your resume on file", zh: '您的简历已存入人才库' }, kind: 'bad' },
  { text: { en: 'Unpaid trial week', zh: '无薪试岗一周' }, kind: 'bad' },
  { text: { en: 'Please redo the take-home', zh: '作业请重做一遍' }, kind: 'bad' },
  { text: { en: 'Re: Re: Fwd: Re: Opportunity', zh: '回复：回复：转发：机会' }, kind: 'bad' },
  { text: { en: 'Still interested? You applied 7 months ago', zh: '还有意向吗？您 7 个月前投递' }, kind: 'bad' },
  { text: { en: "You're invited: Round 4b", zh: '邀请您参加第 4b 轮' }, kind: 'bad' },
  { text: { en: 'Feedback: pending', zh: '反馈：处理中' }, kind: 'bad' },
  { text: { en: 'Next steps', zh: '下一步安排' }, kind: 'good' },
  { text: { en: 'Interview confirmed', zh: '面试已确认' }, kind: 'good' },
  { text: { en: 'A friend referred you', zh: '朋友给你内推了' }, kind: 'good' },
  { text: { en: 'Offer letter, attachment missing', zh: 'Offer 已发送，附件丢失' }, kind: 'fake' },
  { text: { en: 'Next steps: one more round', zh: '下一步：再加一轮' }, kind: 'fake' },
];

export type OfferId = 'startup' | 'bigco' | 'wrapper' | 'remote' | 'counter' | 'rachel';

export interface Offer {
  id: OfferId;
  company: L;
  lines: L[];
  v: number;
  s: number;
}

export const OFFERS: Offer[] = [
  {
    id: 'startup',
    company: { en: 'Pre-Revenue Labs', zh: '尚未盈利实验室' },
    lines: [
      { en: 'Pay: mostly equity', zh: '薪资：主要是期权' },
      { en: 'Equity: 0.001% of a valuation', zh: '期权：某个估值的 0.001%' },
      { en: 'Perk: equity refresh, every reorg', zh: '福利：每次重组刷新一次期权' },
    ],
    v: 8,
    s: -10,
  },
  {
    id: 'bigco',
    company: { en: 'Stable Megacorp', zh: '稳如老狗集团' },
    lines: [
      { en: 'Pay: good', zh: '薪资：不错' },
      { en: 'Perk: free lunch, eaten at your desk', zh: '福利：免费午餐，在工位上吃' },
      { en: 'Start date: after the hiring freeze', zh: '入职日期：招聘冻结结束后' },
    ],
    v: 6,
    s: 6,
  },
  {
    id: 'wrapper',
    company: { en: 'PromptWrap AI', zh: '套壳智能' },
    lines: [
      { en: 'Title: Founding Engineer #47', zh: '职位：第 47 号创始工程师' },
      { en: 'Pay: in tokens', zh: '薪资：用 token 结算' },
      { en: 'Product: one prompt', zh: '产品：一句提示词' },
    ],
    v: 10,
    s: -6,
  },
  {
    id: 'remote',
    company: { en: 'Hybridish Holdings', zh: '半远程控股' },
    lines: [
      { en: 'Remote first', zh: '远程优先' },
      { en: 'Office second through fifth', zh: '办公室第二到第五' },
      { en: 'Badge swipes count toward promotion', zh: '刷卡次数计入晋升' },
    ],
    v: 4,
    s: -2,
  },
  {
    id: 'counter',
    company: { en: 'Your current job', zh: '你现在的公司' },
    lines: [
      { en: 'Counteroffer: 4% more', zh: '挽留：涨 4%' },
      { en: 'Your manager suddenly knows your name', zh: '你老板突然记住了你的名字' },
      { en: 'Same desk. Same bugs.', zh: '同一个工位，同一堆 bug' },
    ],
    v: 0,
    s: 10,
  },
  {
    id: 'rachel',
    company: { en: "Rachel's team", zh: 'Rachel 的团队' },
    lines: [
      { en: 'Title: Rachel', zh: '职位：Rachel' },
      { en: 'Duty: interview the next candidate', zh: '职责：面试下一位候选人' },
      { en: 'Rachel is now interviewing elsewhere', zh: 'Rachel 本人去别家面试了' },
    ],
    v: 12,
    s: -12,
  },
];

export type EndingId =
  | 'hired'
  | 'become_rachel'
  | 'rescinded'
  | 'reorg'
  | 'internal'
  | 'rejected_free'
  | 'ghosted'
  | 'counter'
  | 'round_ten'
  | 'wrong_email';

export interface Ending {
  id: EndingId;
  title: L;
  body: L;
  /** How the share link greets a friend. */
  friend: L;
  tone: 'win' | 'loss' | 'weird';
}

export const ENDINGS: Record<EndingId, Ending> = {
  hired: {
    id: 'hired',
    friend: { en: 'Your friend got hired. Their badge still does not work.', zh: '你的朋友入职了。工牌还是刷不开。' },
    tone: 'win',
    title: { en: 'Hired', zh: '入职了' },
    body: {
      en: 'Day one. Your badge does not open the door. Welcome to the team.',
      zh: '入职第一天，你的工牌刷不开门。欢迎加入。',
    },
  },
  become_rachel: {
    id: 'become_rachel',
    friend: { en: 'Your friend became Rachel.', zh: '你的朋友成了 Rachel。' },
    tone: 'weird',
    title: { en: 'You are Rachel now', zh: '你成了 Rachel' },
    body: {
      en: 'You got the job. Monday you start interviewing candidates. Round one of nine.',
      zh: '你拿到了工作。周一开始面试候选人，九轮中的第一轮。',
    },
  },
  rescinded: {
    id: 'rescinded',
    friend: { en: 'Your friend signed an offer. It is paused.', zh: '你的朋友签了 offer，然后被暂缓了。' },
    tone: 'loss',
    title: { en: 'Offer rescinded', zh: 'Offer 被收回' },
    body: {
      en: 'You signed on Friday. On Monday the offer was "paused." It is still paused.',
      zh: '周五签的字。周一 offer 被「暂缓」了。现在还在暂缓。',
    },
  },
  reorg: {
    id: 'reorg',
    friend: { en: 'Your friend got reorged before their laptop arrived.', zh: '你的朋友电脑还没到，团队先重组了。' },
    tone: 'loss',
    title: { en: 'Team reorged', zh: '团队重组' },
    body: {
      en: 'You joined. Your team was reorged before your laptop arrived.',
      zh: '你入职了。电脑还没到，团队先重组了。',
    },
  },
  internal: {
    id: 'internal',
    friend: { en: 'Your friend was the market check.', zh: '你的朋友是来走流程的。' },
    tone: 'loss',
    title: { en: 'Internal candidate', zh: '内部候选人' },
    body: {
      en: 'The role was always internal. You were the market check.',
      zh: '这个岗位本来就是给内部的。你是来走流程的。',
    },
  },
  rejected_free: {
    id: 'rejected_free',
    friend: { en: 'Your friend got rejected for being too honest.', zh: '你的朋友因为太真诚被拒了。' },
    tone: 'weird',
    title: { en: 'Rejected, and free', zh: '被拒了，但自由了' },
    body: {
      en: 'They passed. Feedback: "too honest." You framed it.',
      zh: '被拒了。反馈：「太真诚」。你把它裱起来了。',
    },
  },
  ghosted: {
    id: 'ghosted',
    friend: { en: 'Your friend ran out of sanity.', zh: '你的朋友理智归零了。' },
    tone: 'loss',
    title: { en: 'Ghosted', zh: '石沉大海' },
    body: {
      en: 'You ran out of sanity. Your status still says "In review."',
      zh: '理智归零，你的申请石沉大海。状态还是「评估中」。',
    },
  },
  counter: {
    id: 'counter',
    friend: { en: 'Your friend took the counteroffer.', zh: '你的朋友被挽留了。' },
    tone: 'weird',
    title: { en: 'You stayed', zh: '你留下了' },
    body: {
      en: 'You took the counteroffer. Your manager said hi in the hallway. For two weeks.',
      zh: '你接受了挽留。之后两周，老板在走廊里会跟你打招呼。',
    },
  },
  round_ten: {
    id: 'round_ten',
    friend: { en: 'Your friend turned everything down and went back to round one.', zh: '你的朋友全拒了，又回到了第一轮。' },
    tone: 'weird',
    title: { en: 'Round ten', zh: '第十轮' },
    body: {
      en: 'You turned everything down. A recruiter just reached out. Same company. Round one.',
      zh: '你全拒了。刚收到一个 HR 消息，同一家公司，第一轮。',
    },
  },
  wrong_email: {
    id: 'wrong_email',
    friend: { en: 'Your friend got an offer meant for someone else.', zh: '你的朋友收到了一封发错人的 offer。' },
    tone: 'loss',
    title: { en: 'Wrong candidate', zh: '发错人了' },
    body: {
      en: 'Rachel: "Sorry, that offer was meant for another candidate. Best of luck!"',
      zh: 'Rachel：「抱歉，那封 offer 是发给另一位候选人的。祝你好运！」',
    },
  },
};
