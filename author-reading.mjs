// Original editorial selections. Keep the subject of each collection separate
// from the publisher. Never carry reading notes over to an unrelated handle.
const orders = new Map([
  ["addyosmani", {
    title: ["Addy Osmani 的 Claude Code 文章，如何交付和审查代码", "Addy Osmani on Claude Code, testing and code review"],
    intro: [
      "拿一次修复来试读这三篇文章。假设用户双击收藏，同一篇文章就出现两次。要给 Claude Code 什么信息，又要给审查者留下什么证据？",
      "Read Addy Osmani on Claude Code through one bug. A double click saves an article twice. What should you give the agent, and what should the reviewer see?"
    ],
    steps: [
      ["2136723307953262903", "怎样交代任务？", "写明如何复现两条记录，以及修复后应该看见什么。", "How do you brief Claude?", "Show how to reproduce the duplicate and describe the expected result."],
      ["2122590683055993308", "测试能抓到这个错吗？", "在旧版本上跑一次，检查测试能否发现第二条记录。", "Would the test catch it?", "Run it on the old code. Check that it catches the second save."],
      ["2114604912520921136", "谁来判断可以合并？", "让审查人核对并发请求，并确认再次收藏的行为。", "Who can approve the fix?", "Ask the reviewer to check concurrent requests and a later intentional save."]
    ]
  }],
  ["thedankoe", {
    title: ["Dan Koe 文章选读，人生重启、多种兴趣和阅读方法", "Dan Koe articles on a one-day reset, interests and reading"],
    intro: [
      "在 Dan Koe 的长文里，如何重启一天、怎么兼顾几种兴趣、怎样记住读过的书，这三个问题可以放进同一个小项目里试。比如给朋友写一份周末散步地图。",
      "Try Dan Koe’s one-day reset, combine two interests and use what you read. Follow three essays with one example, a walking map for a friend."
    ],
    steps: [
      ["2010751592346030461", "今天想改掉什么？", "读第六节，挑出一段总被手机占去的时间，留给第一次探路。", "What would you change today?", "Use section VI to find a pocket of scrolling time for a first walk."],
      ["2010042119121957316", "两种兴趣怎样放在一起？", "试着用摄影和地方史，解释路线中值得停下的三个地方。", "How can two interests fit?", "Use photography and local history to explain three stops on your route."],
      ["2081415714636996844", "哪条笔记值得留？", "凭记忆给一个地点写图注，再翻回原书核对。", "Which note will you keep?", "Write a caption from memory, then check it against the book."]
    ]
  }],
  ["tim_denning", {
    title: ["Tim Denning 的「我 38 岁」和工作习惯文章选读", "Tim Denning’s “I’m 38” essay, side projects and habits"],
    intro: [
      "读完 Tim Denning 写给二三十岁读者的建议，可以用一周试试自己想做的事。下面以给同事做一份工作简报为例，分开看他的经历和可以亲自验证的做法。",
      "After Tim Denning’s “I’m 38” essay, try a week of writing a short digest for colleagues. These three readings help you design the experiment."
    ],
    steps: [
      ["2013552215097778231", "等一个月有什么代价？", "挑一项迟迟没做的决定，算算做一期样稿需要几小时。", "What would a month of waiting cost?", "Pick one delayed decision and estimate the hours for a first draft."],
      ["2015003038088573403", "清早能交出什么？", "先把简报写给一个熟悉的读者，发出后问哪一句最有用。", "What could you finish in a morning?", "Write for one colleague. Ask which line helped them most."],
      ["2046910720521158855", "明天还会写吗？", "提前打开草稿，记录一周里有几天真的动笔。这只能说明自己的行为。", "Will you start tomorrow?", "Leave the draft open and count the days you wrote. This tests your own routine."]
    ]
  }],
  ["khazix0918", {
    title: ["数字生命卡兹克的 Codex 入门和 GitHub Skills 教程", "Codex tutorials and GitHub skills by @Khazix0918"],
    intro: [
      "数字生命卡兹克写过两版 Codex 教程。想从一个网页开始，可以先看项目组织，再对照网页与应用实例，最后考虑怎样复用日常步骤。",
      "Compare two Chinese Codex tutorials by @Khazix0918 with English summaries. Begin with a page, compare it with an app, then plan a reusable skill."
    ],
    steps: [
      ["2020716502903906478", "第一次打开 Codex 先看哪里？", "从项目目录看起，把试验用的页面放在单独的文件夹里。", "Where do you start in Codex?", "Find the project view and put a trial page in a folder of its own."],
      ["2059476489687756848", "网页和应用怎样拆任务？", "对照两个例子，写下打开后的第一屏要能完成什么操作。", "How does an app differ from a page?", "Compare the two examples. List the actions the first screen should support."],
      ["2013812311388229792", "什么步骤值得做成 Skill？", "选一个重复操作，先确定需要哪些输入、输出和权限。", "What belongs in a skill?", "Pick a repeated step and spell out its inputs, outputs and permissions."]
    ]
  }],
  ["op7418", {
    title: ["归藏的 AI 设计 Skills 文章，PPT、插图和图标", "AI design skills for slides, diagrams and icons by @op7418"],
    intro: [
      "归藏的三个设计案例可以用来检查同一场产品演示。先看整套幻灯片的节奏，再看图解能否讲清操作，最后把图标缩小到真实使用尺寸。",
      "Try three design skills from @op7418 on a product demo. Review slide pacing, the labels on a diagram and the smallest version of an icon."
    ],
    steps: [
      ["2053657613460771142", "开场与结束怎样呼应？", "并排看新版 PPT Skill 的封面和尾页，找出共用的对齐线。", "Do the first and last slides belong together?", "Line up the opening and closing slides and find their shared grid."],
      ["2074728162018152817", "观众能看懂图解吗？", "盖住正文，只看标签，试着讲出每一步的先后关系。", "Can the diagram stand alone?", "Cover the text. Retell the steps from the labels alone."],
      ["2044634498432962806", "缩成图标还认得吗？", "把几款 SVG 缩到标签页大小，再挑辨识度高的版本。", "Does the icon survive at small sizes?", "Compare the SVG options at browser-tab size before picking one."]
    ]
  }]
]);

export function authorReading(rows, en) {
  const handle = rows[0]?.handle?.toLowerCase();
  const order = orders.get(handle);
  if (!order) return null;
  const own = new Map(rows.filter(a => a.handle.toLowerCase() === handle).map(a => [a.id, a]));
  const steps = order.steps.map(([id, zh, cnTask, eng, enTask]) => ({
    article: own.get(id), question: en ? eng : zh, task: en ? enTask : cnTask,
  }));
  if (steps.some(s => !s.article)) return null;
  const lang = en ? 1 : 0;
  return { title: order.title[lang], intro: order.intro[lang], steps };
}
