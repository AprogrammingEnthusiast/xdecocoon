// These editorial questions compare two readings without changing topic
// membership or attributing the comparison to either author. Entries use
// public post IDs, never positions in a changing ranking.
const readings = new Map([
  ["数据系统", {
    source: "2003525933534179480",
    pair: "2011814697889316930",
    question: [
      "客户刚改过地址，订单系统和助手的记忆各存了一份。发货前该读哪一份？把上下文图里的事实来源和助手记忆的更新方式放在一起看。",
      "A customer changes their address. Both the order system and an assistant have a copy. Which one should shipping trust? Compare how a context graph records facts with how an assistant updates its memory.",
    ],
    label: ["Agent Builder 如何保存记忆", "How Agent Builder stores memories"],
  }],
  ["决策追踪", {
    source: "2003525933534179480",
    pair: "2088562056580464764",
    question: [
      "一笔破例批准的退款，账上只有金额。半年后要判断能否沿用这个先例，还需要留下哪些依据？读完决策记录，再回看当时采用的判断原则。",
      "A refund was approved as an exception. Six months later, what would you need beyond the amount to decide whether the precedent applies? Read the account of decision traces alongside a guide to the reasoning behind a choice.",
    ],
    label: ["如何做出更好的决定", "Principles for better decisions"],
  }],
  ["网络配置", {
    source: "2101993381303820704",
    pair: "2086694377016131669",
    question: [
      "网页打不开时，域名解析失败、连接慢和服务商返回拒绝提示是三种不同的现象。读个人排查记录时，哪些现象有测量结果支持，哪些只是对原因的猜测？",
      "A failed DNS lookup, a slow connection and an explicit refusal from a service look different. Which symptoms did the writer measure, and which explanations are still guesses?",
    ],
    label: ["从 DNS 到网络延迟", "DNS, latency and other network basics"],
  }],
  ["海外基础设施", {
    source: "2101993381303820704",
    pair: "2057607672875385264",
    question: [
      "把一次性的设备准备和长期的运营工作分开列。面向海外用户的网站上线三个月后，哪些开支和维护工作还会继续？",
      "Separate one-time setup from recurring work. Three months after a site launches overseas, which costs and maintenance tasks will the team still have?",
    ],
    label: ["一个出海网站的首年复盘", "The first year running a site for overseas readers"],
  }],
  ["家庭教育", {
    source: "2104223930253021355",
    pair: "2130276085396889927",
    question: [
      "孩子每天出门都要催。读到「根、干、枝、叶」的比喻时，试着把「自己准备好」拆成孩子明早就能完成的一小步。大人要怎样回应这一步？",
      "A child needs reminders every morning. As you read the tree analogy, break “get ready on your own” into one small step the child could manage tomorrow. How might a parent respond to that step?",
    ],
    label: ["从一个小动作开始培养习惯", "Building a habit one step at a time"],
  }],
  ["家庭关系", {
    source: "2104223930253021355",
    pair: "2130945041426444700",
    question: [
      "孩子说「我不想做」时，大人接下来的第一句话给孩子留下了哪些选择？用同一段对话，对照两篇文章怎样讨论安全感和自主性。",
      "A child says, “I don’t want to.” What choices does the adult’s first reply leave open? Use that exchange to compare how the two writers approach trust and autonomy.",
    ],
    label: ["让孩子参与选择", "Giving children a say in their choices"],
  }],
  ["计算复杂度", {
    source: "2127466258744365467",
    pair: "2081797628552270027",
    question: [
      "原文列举了几种假设情景。哪些判断只讨论理论上的可行性，哪些需要实际运行记录？对照一项长期编程评测，看看它能回答哪类问题。",
      "The essay considers several hypothetical scenarios. Which claims concern feasibility in principle, and which would need observations from real runs? Compare them with the questions a long-running coding benchmark can address.",
    ],
    label: ["长期编程任务怎么评测", "A benchmark for long-running coding tasks"],
  }],
  ["工程", {
    source: "2127466258744365467",
    pair: "2079654423828304282",
    question: [
      "把文章里的假设放进一次代码迁移。即使改写代码只用一瞬间，谁来确认行为没有变化，谁来决定何时切换？",
      "Apply the essay’s thought experiment to a code migration. If a rewrite were instant, who would still check that behavior stayed the same and decide when to switch?",
    ],
    label: ["一次大规模代码迁移", "A large-scale code migration"],
  }],
  ["数据清洗", {
    source: "2115006510979801566",
    pair: "2126350662892138733",
    question: [
      "录音和文字稿对同一个数字记得不一样。沿着原文的清洗流程找一遍，哪一步保留原始证据？这种分歧能否成为一道检验清洗质量的测试题？",
      "A recording and its transcript disagree on a number. Where in the cleanup process is the original evidence kept? Could that disagreement become a test case for the next batch?",
    ],
    label: ["把真实案例做成评测题", "Turning real examples into evaluation cases"],
  }],
  ["数据处理", {
    source: "2115006510979801566",
    pair: "2101454284927959080",
    question: [
      "一段视频被拆成画面、语音和文字后，下游程序怎样把三者还原到同一时刻？再看评估工具返回的结构化结果，找出两处交接都需要的字段。",
      "Once a video is split into frames, speech and text, how can another program match them to the same instant? Compare those handoffs with the fields a tool needs when it returns a structured evaluation.",
    ],
    label: ["评估工具如何返回结构化结果", "Structured results in agent evaluations"],
  }],
  ["语言学习", {
    source: "2078766646001561670",
    pair: "2094075106096009695",
    question: [
      "挑一句今天被纠正的表达，明天换个情境再说一次。哪些词不用提示也能想起来？用这个小测试分辨即时反馈和隔天记忆。",
      "Take a phrase corrected today and use it in a different situation tomorrow. Which words come back without a hint? Compare what immediate feedback tells you with what you recall the next day.",
    ],
    label: ["练习、反馈与记忆", "Practice, feedback and retention"],
  }],
  ["口语训练", {
    source: "2078766646001561670",
    pair: "2129102757449879856",
    question: [
      "选定一个场景，例如临时改签机票。分别用两篇文章的练习方式试讲一次，记录第一次卡住的位置，再看第二轮能否换种说法把要求讲清楚。",
      "Try the same speaking task twice, such as changing a flight at short notice. Use one practice routine per attempt. Where did you first get stuck, and could you rephrase the request on the second try?",
    ],
    label: ["用情景模拟练习英语口语", "Scenario practice for spoken English"],
  }],
  ["数据统计", {
    source: "2099746344466579566",
    pair: "study",
    question: [
      "283 万字可以来自少数几位作者，也可以来自很多作者。换成按作者计数，结论还一样吗？对照本站追踪的 478 篇长文，看看固定样本能回答什么。",
      "A corpus of 2.83 million Chinese characters could come from a handful of writers or from thousands. Would weighting each writer equally change the result? Compare the limits of that sample with our fixed set of 478 articles.",
    ],
    label: ["478 篇长文的两次榜单对照", "Two rankings of the same 478 articles"],
  }],
  ["语言学", {
    source: "2099746344466579566",
    pair: "2099030779141783567",
    question: [
      "破折号在访谈和说明书里承担的作用一样吗？读语料统计前，先把文本按体裁分组，再找一位作者在不同场景里反复使用的句式。",
      "Does a dash do the same work in an interview and a manual? Sort the examples by genre, then look for sentence patterns one writer uses across several settings.",
    ],
    label: ["用自己的旧稿提炼文风", "Studying a writer’s style through earlier drafts"],
  }],
  ["前端开发", {
    source: "2125643199158817074",
    pair: "2084538166577602899",
    question: [
      "把同一张文章卡片放进桌面三栏和手机单栏。标题多出一行时，哪条布局规则能让按钮仍然好找？按组件逐个检查标题、配图和操作区。",
      "Place the same article card in a three-column desktop layout and a single mobile column. If the headline wraps, which layout rule keeps the button easy to find? Check the heading, image and actions in turn.",
    ],
    label: ["页面布局与常用组件图解", "A visual guide to layouts and components"],
  }],
  ["设计规范", {
    source: "2125643199158817074",
    pair: "2128824110746878115",
    question: [
      "把「留白大一点」改写成一条可检查的间距规则，再和一句只描述风格的简短提示对照。哪些决定需要全站一致，哪些可以交给具体页面？",
      "Turn “give it more room” into a spacing rule you can check. Compare it with a short prompt that only names a style. Which choices need to stay consistent across a site, and which can vary by page?",
    ],
    label: ["用简短提示打磨一套界面", "Refining an interface with short prompts"],
  }],
  ["咨询风设计", {
    source: "2062080784572534958",
    pair: "2115059764887720204",
    question: [
      "同一份演示文稿，给客户决策和给团队复盘时，第一页应该保留哪一句结论？把视觉模板和实际交付前的需求沟通放在一起读。",
      "Imagine presenting the same deck to a client making a decision and to a team reviewing its work. Which sentence belongs on the first slide for each? Compare the visual template with the questions a designer asks before delivery.",
    ],
    label: ["一份演示文稿如何从需求走到交付", "From a client brief to a finished deck"],
  }],
  ["信息图制作", {
    source: "2062080784572534958",
    pair: "study",
    question: [
      "把图表标题遮住，读者能从标注看出两份前十榜用的是同一批文章吗？用本站的对照图试读一次，再决定样本量、时间和重合项各放在哪里。",
      "Cover the chart title. Can a reader tell from the labels that both top tens use the same articles? Try this with our comparison chart before deciding where to put the sample size, dates and overlapping entries.",
    ],
    label: ["两份前十榜的重合项对照图", "A chart comparing two top-ten lists"],
  }],
  ["手机卡", {
    source: "2042542080757543114",
    pair: "2096959902820282869",
    question: [
      "先列出设备是否支持 eSIM、主要使用地和每月用量。拿这些条件对照两地的选卡经验，哪些比较标准可以通用，哪些受当地运营商限制？",
      "Start with eSIM support, where the phone will be used and monthly usage. Compare the UK and US examples. Which criteria travel well, and which depend on the local carrier?",
    ],
    label: ["另一份按使用场景整理的选卡指南", "Choosing a US SIM by use case"],
  }],
  ["保号", {
    source: "2042542080757543114",
    pair: "2065630185945243954",
    question: [
      "首笔充值、维持号码有效的条件和日常通信费用要分开核对。对照两篇英国手机卡使用记录时，先看估算覆盖了多长时间，再以运营商现行条款为准。",
      "Check the initial top-up, activity required to keep the number and everyday usage costs separately. Compare the periods used in the two UK SIM estimates, then check the carrier’s current terms.",
    ],
    label: ["Giffgaff 的激活和使用记录", "Activating and using a Giffgaff SIM"],
  }],
  ["网络基础", {
    source: "2083195661353394227",
    pair: "2086694377016131669",
    question: [
      "界面上显示的累计流量、当前速率和等待时间分别用什么单位？把每个数字对应到一个具体问题，看看哪个能描述文件大小，哪个能描述响应快慢。",
      "What units describe total data, transfer speed and waiting time? Match each number to a question. Which describes the size of a transfer, and which tells you how quickly a response begins?",
    ],
    label: ["带宽、延迟与丢包的区别", "Bandwidth, latency and packet loss"],
  }],
  ["代理工具", {
    source: "2083195661353394227",
    pair: "2084538166577602899",
    question: [
      "把这个工具的界面当作一个设计案例。哪些标签显示当前状态，哪些控件会改变设置？如果只看文字和图标，第一次使用的人能区分它们吗？",
      "Read the interface as a design case. Which labels report the current state, and which controls change a setting? Could a first-time reader tell them apart using the text and icons alone?",
    ],
    label: ["界面里的导航和控件", "Navigation and controls in an interface"],
  }],
  ["社交网络", {
    source: "2087909492272836893",
    pair: "2119431663642153128",
    question: [
      "从一个插件项目出发，沿着作者、使用者和后来贡献者之间的关系画一条线。原先互不认识的人，第一次是通过什么具体工作产生联系的？",
      "Trace a path from a plugin author to a user and then to another contributor. What piece of work first connected people who had never met?",
    ],
    label: ["插件社区里的协作", "Collaboration in a plugin community"],
  }],
  ["人际关系", {
    source: "2087909492272836893",
    pair: "2011827303962329458",
    question: [
      "回想一次和陌生人的短交谈。对方第二天能否准确复述你在做的事？读完弱联系的例子后，试着把自己的介绍缩成一句容易转述的话。",
      "Think of a brief conversation with someone new. Could they explain your work to a friend the following day? After reading about weak ties, try one sentence they could easily repeat.",
    ],
    label: ["如何把想法讲清楚", "Putting an idea into words"],
  }],
  ["网络基础知识", {
    source: "2086694377016131669",
    pair: "2130561917404209582",
    question: [
      "实时翻译慢了两秒，等待发生在传输、语音识别还是翻译环节？对照一次实际体验和网络概念，看看仅凭总耗时能判断到哪一步。",
      "If a live translation arrives two seconds late, how much time went into transmission, speech recognition or translation? Compare a user’s experience with the network terminology and ask what the total delay alone can tell you.",
    ],
    label: ["实时语音翻译的体验记录", "A live speech translation test"],
  }],
  ["出海赚钱", {
    source: "2086694377016131669",
    pair: "2099415429831876747",
    question: [
      "海外读者能顺利打开一个页面，和他们愿意付费解决一个问题，需要不同的证据。把访问体验和需求调研放在一起读，哪条搜索词能说清用户在找什么？",
      "A page loading quickly overseas tells you little about what someone would pay for. Read the network primer alongside the demand research. Which search phrase describes a problem a visitor actually wants to solve?",
    ],
    label: ["从用户问题找到搜索词", "From user problems to search terms"],
  }],
  ["可观测性", {
    source: "2064051835636498924",
    pair: "2053231239721885918",
    question: [
      "助手把一张已取消的订单当作待发货。要区分它读到了旧数据、选错了工具，还是误读了工具返回值，运行记录里得保留哪些证据？对照另一篇里的提示、工具和运行环境逐项检查。",
      "An agent marks a cancelled order as ready to ship. What evidence in its trace would distinguish stale data, the wrong tool and a misread result? Compare the prompt, tools and environment in the companion article.",
    ],
    label: ["模型之外的智能体运行环境", "How the harness shapes agent behavior"],
  }],
  ["调试循环", {
    source: "2064051835636498924",
    pair: "2107220247396626756",
    question: [
      "修复了助手误发已取消订单的问题，怎么知道它没把正常订单也拦住？用两笔只有订单状态不同的输入，分别写下应该执行和不应执行的操作，再对照评估方法检查修复结果。",
      "A fix prevents an agent from shipping a cancelled order. Could it also block valid orders? Create a second test case that changes only the order status, write down the expected action for each case and compare your checks with the evaluation guide.",
    ],
    label: ["用评估用例验证智能体行为", "A guide to evaluation-driven development"],
  }],
]);

export function readingPair(key, rows, byId, translate) {
  const entry = readings.get(key);
  if (!entry || rows.length !== 1 || rows[0].id !== entry.source) return null;
  const study = entry.pair === "study";
  const other = study ? null : byId.get(entry.pair);
  if (!study && !other) return null;
  return {
    question: translate(...entry.question),
    label: translate(...entry.label),
    other,
  };
}
