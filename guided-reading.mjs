import { agentGuides } from "./agent-guides.mjs";

// xdeCocoon's original reading exercises. Each source note points to one
// reviewed original. The build joins it only to a currently public byline.
export const readingPaths = [
  {
    slug: "claude-code-best-practices", search: "Claude Code", topic: "软件开发",
    category: ["编程实践", "Coding workflow"],
    title: ["Claude Code 实践指南，怎样写项目说明和验收测试？", "Claude Code best practices for project rules and tests"],
    answer: [
      "把反复要用的项目规则放进 CLAUDE.md，把这次要复现的问题写进任务说明，用能暴露错误的测试验收。下面用一张收藏榜演示整个过程。",
      "Keep recurring project rules in CLAUDE.md. Give Claude Code the failing input and the behavior you need for this task, then rerun the checks yourself. Try it on a bookmark ranking bug."
    ],
    prompt: ["为什么 9 次收藏会排在 100 次前面？", "Why did 9 bookmarks rank above 100?"],
    steps: [
      [["固定项目规则", "Document a project rule"], ["在练习目录的 CLAUDE.md 中写两行，说明项目用 Node.js 22 自带的测试运行器，并给出命令 node --test rank.test.mjs。排序需求只属于这次任务。", "Put two lines in CLAUDE.md in the exercise directory. Specify the built-in Node.js 22 test runner and the command node --test rank.test.mjs. Save the ranking requirement for this task."]],
      [["先复现", "Reproduce the bug"], ["把下方的两个文件保存在空目录里。先运行测试，找出哪项断言出错。让 Claude Code 解释按文本比较数字时发生了什么，以及调用方的原数组发生了什么变化。", "Save the two files below in an empty directory and run the tests. Ask Claude Code to explain the effect of comparing counts as text and what happens to the caller’s array."]],
      [["把任务说具体", "Give a precise brief"], ["可以这样写「只修改 rank.mjs。收藏数以整数字符串传入，按数值从高到低排序，同分保留输入顺序，原数组保持不变。运行测试并列出改动。」", "Try this prompt. “Edit only rank.mjs. Sort decimal whole-number strings by value, highest first. Preserve input order on ties and leave the original array untouched. Run the tests and report the changes.”"]]
    ],
    takeaway: ["检查最终差异，确认只改了实现。再把两项同分记录交换位置重跑。这里的收藏数都在安全整数范围内，长帖子的编号仍按字符串保留。", "Inspect the diff to make sure the tests stayed intact. Swap the tied records and repeat the check. The counts here are safe integers. The post IDs stay as strings."],
    sources: [
      ["2136723307953262903", "从 Addy Osmani 的交接清单里找出另一位开发者复现错误需要的最少信息。", "Use Addy Osmani’s handoff advice to identify what a second developer needs to reproduce a failure."],
      ["2080710971228918066", "作者回顾了过多指令给模型带来的限制。试着删掉项目说明中只对一次任务有用的句子。", "The author describes the costs of too many instructions. Which rules belong only to one task?", "trq212"],
      ["2114604912520921136", "测试通过后，看看代码审查还要判断什么。", "Compare what a reviewer still needs to decide after a passing test."]
    ]
  },
  {
    slug: "learning-by-doing", search: "learning", topic: "学习方法",
    category: ["学习方法", "Learning a skill"],
    title: ["边做边学和刻意练习有什么区别？用两组数据试一试", "Learning by doing vs. deliberate practice, with two examples"],
    answer: [
      "边做边学从亲手完成任务开始。若想查出哪里出错，可以先写下判断，再对照结果，换一组材料重试。严格意义上的刻意练习还需要有经验的指导者针对个人弱点设计练习。",
      "Learning by doing starts with a real task. To improve a specific skill, make a prediction, check it and retry on a new case. In its original, narrower sense, deliberate practice also involves a qualified teacher tailoring work to the learner."
    ],
    prompt: ["给收藏榜写一句准确的标题", "Write an accurate headline for a bookmark chart"],
    steps: [
      [["先说明要比较什么", "Name the comparison"], ["编辑想知道两篇文章中哪一篇在观察期内增加了更多收藏。先写下你准备用哪两列计算，暂时不要打开答案。", "An editor wants to know which of two articles gained more bookmarks over an interval. Write down the two columns you need before opening the answer."]],
      [["给出可核对的答案", "Make a checkable claim"], ["在第一轮表格下写一句话，包括文章编号、日期和变化量。展开解析，只标记出错的部分，例如把期末总量写成了新增量。", "Use the first table to write a sentence with an entry number, dates and a change. Reveal the answer and mark exactly what you missed, such as reporting the closing total as the gain."]],
      [["换数据再试", "Retry with a new case"], ["第二轮有一篇文章的收藏数没有变化。尝试写出谁的表现更好，同时避免把持平写成增长。", "In the second round one count stays flat. Describe which entry did better without implying that its count increased."]]
    ],
    takeaway: ["这是一组可自主核对的练习。若你总把持平写成增长，可以请编辑挑出几组容易混淆的真实反例，逐句给反馈，再按表现调整下一题。", "This is a self-check. If you keep describing a flat count as growth, ask an editor to select confusing counterexamples, mark your wording and adjust the next task to your mistakes."],
    sources: [
      ["2094075106096009695", "把第一节的动手尝试和第二节的反馈间隔分开读。先决定能在什么时候发现错误。", "Compare the first section on doing the work with the second on shortening the delay before feedback.", "0xHvdes"],
      ["2127138717294883261", "作者用学语言的经历说明纠错机会有何差别。想想谁能看出这两句标题的问题。", "The writer contrasts opportunities for correction in language learning. Who could spot a misleading headline here?"],
      ["2086051211271196886", "这篇长文讨论重复。比较重复同一道题与根据错误换一道题，各能检验什么？", "This essay discusses repetition. What would you learn by repeating one case compared with trying a different case after feedback?"]
    ]
  },
  {
    slug: "claude-code-vs-codex", search: "Codex", topic: "软件开发",
    category: ["工具对比", "Tool comparison"],
    title: ["Claude Code 和 Codex 怎么选？拿同一个项目试一次", "Claude Code vs Codex on the same Git project"],
    answer: [
      "先看项目规则写在哪里，再让两款工具修同一个去重错误。下面给出可复用的输入和验收方法，并用 63 篇 X 长文解释为什么看收藏榜会得到两种答案。",
      "Check which project instructions each tool reads, then try one deduplication bug in both. A sample of 63 X Articles shows why bookmark counts alone can mislead."
    ],
    prompt: ["用三条链接测一次去重", "Try a three-link deduplication test"],
    steps: [
      [["给出同一份任务", "Give both tools the same task"], ["给两个独立的工作目录相同的起点。要求从三个 X 链接路径中提取唯一的帖子编号，保留首次出现的顺序，忽略查询参数。提交最小改动和一个失败用例。", "Start both working directories at the same commit. Ask each tool to extract distinct post IDs from three X link paths, keep first-seen order and ignore query parameters. Request a minimal patch and a regression test."]],
      [["保留两条不同记录", "Keep both distinct IDs"], ["第一条和第二条指向同一帖，第三条的编号只差一。把编号当作字符串保存。用 JavaScript 的 Number 转换这两个示例编号会得到相同的值，导致少收一篇。", "The first two paths identify the same post. The third ID differs by one. Keep IDs as strings. JavaScript Number converts these two sample IDs to the same value and silently drops a post."]],
      [["比较验收成本", "Measure the review work"], ["先用原版本重现错误，再在两个补丁上分别运行测试。把第三条移到开头，确认返回顺序也改变。记下人工纠正次数、无关改动和复核用时，再决定哪种工作方式适合这项任务。", "Reproduce the bug on the original code and test each patch. Move the third path to the top and check that the answer reverses. Record human corrections, unrelated edits and review time before deciding which workflow fits this task."]]
    ],
    takeaway: ["这是供读者复用的测试设计。本站核验过样例的预期结果，没有对两款产品进行速度或性能评测。", "We checked the expected output of this example. It is a reusable test design. We have no timed performance benchmark for these products."],
    sources: [
      ["2051891231953920174", "先看 Codex 应用如何选择本地或云端项目，以及哪些操作需要批准。", "Start with project selection and approval prompts in the Codex app."],
      ["2132737146096353512", "对照 Addy Osmani 给 Claude Code 提供可运行环境和验收反馈的方式。", "Compare how Addy Osmani gives Claude Code a running app and a way to verify its work."],
      ["2025920521871716562", "再看同一位开发者如何把两种工具放在独立工作树中，并用同一套检查复核改动。", "See how a developer assigns agents separate worktrees and runs shared checks before merging."]
    ]
  },
  {
    slug: "claude-code-review", search: "Claude Code", topic: "软件开发",
    category: ["代码审查", "Code review"],
    title: ["用 Claude Code 审查代码，怎样证明修复有效？", "How to review Claude Code changes before merging"],
    answer: [
      "让提交者给出一条改动前会失败、改动后能通过的检查。再让审查者找一个补丁作者没考虑到的输入。两个人如果只看同一条成功路径，同一个遗漏很容易通过两轮审查。",
      "Start a Claude Code review with one test that fails before the patch and passes after it. Have a reviewer choose a second input independently."
    ],
    prompt: ["用收藏榜的一次改动试试", "A worked example from a bookmark chart"],
    steps: [
      [["描述问题", "Specify the failure"], ["一篇文章周一有 40 次收藏，周三有 60 次，周二漏采。图表显示周三净增 20，读者会以为这 20 次都发生在周三。", "An article has 40 bookmarks on Monday and 60 on Wednesday. Tuesday is missing. Showing +20 under Wednesday assigns two days of change to one day."]],
      [["给出反例", "Provide a counterexample"], ["先要求缺少相邻读数时周三的日变化留空。再补一组周二 65、周三 60 的记录，第二组必须能显示 −5。", "The first test should leave Wednesday’s daily change blank. In a separate case, add a Tuesday reading of 65. Now the chart should show −5 on Wednesday."]],
      [["独立验收", "Review independently"], ["审查者再试周二和周三都是 60 的情形。正确结果为 0。如果 0 也变成了空白，修复只完成了一半。", "Let the reviewer try 60 on both Tuesday and Wednesday. The result should be zero. A patch that hides both zero and missing values still loses information."]]
    ],
    takeaway: ["交接时附上这三组输入和预期输出。合并前再看一遍用户实际看到的图，核对日期和负号。", "Attach the three inputs and expected outputs to the pull request. Open the rendered chart before merging and check the date labels and minus sign."],
    sources: [
      ["2136723307953262903", "先看如何描述目标、提供运行方法和澄清需求。", "Start with the handoff, including how to run the app and which decisions still need a person."],
      ["2122590683055993308", "再看怎样选择能发现真实回归的测试。", "Compare the tests that catch a regression with checks that only confirm a function ran."],
      ["2114604912520921136", "最后看一次变更经过哪些审查、何时需要人来判断。", "Follow one change through review and see where human judgment matters."]
    ]
  },
  {
    slug: "how-to-use-github", search: "GitHub", topic: "编程",
    category: ["工具入门", "Getting started"],
    title: ["GitHub 怎么下载单个文件、安装包和源码？", "How to download a file, app or source code from GitHub"],
    answer: [
      "只要一份表格，点开文件后用右上角的下载按钮。想装软件，先看 README 指向哪个发行版本和安装包。想读整个项目的代码，在仓库首页选 Code → Download ZIP。",
      "For one file, open it and use the download button above its contents. For an app, follow the README to an installer under Releases. For the whole source tree, choose Code → Download ZIP on the repository page."
    ],
    prompt: ["朋友只发来一个仓库链接，该点哪里？", "A friend sent a repository link. Where do you click?"],
    steps: [
      [["拿到一个文件", "Get a single file"], [
        "点进文件夹，再点文件名。看到内容预览后，找文件栏右上角的向下箭头。如果保存后打开的是带导航栏的网页，回到文件预览，用文件栏的下载按钮重新保存。",
        "Open the folder, then the filename. Look for the down arrow above the file preview. If your saved copy opens as a web page with GitHub navigation, return to the preview and use the file’s own download button."
      ]],
      [["找能安装的版本", "Find the build for your device"], [
        "先读项目主页的安装说明。若作者提供发行版，打开 Releases，展开对应版本的 Assets，核对系统和处理器。看到的如果只有 Source code 压缩包，先查作者是否另有安装说明。网页版工具可能直接给出访问地址。",
        "Check the installation instructions first. If the project publishes releases, open Releases, expand Assets for the version you need and match your operating system and processor. If only Source code archives appear, look for separate instructions. A web app may just have a link."
      ]],
      [["保留整个项目", "Keep a project snapshot"], [
        "仓库首页左上方确认分支，再用 Code → Download ZIP。解压后可以读到这一版的文件。需要持续拉取更新或协作时，再看下方的 Git 提交与推送练习。",
        "Check the selected branch on the repository page, then choose Code → Download ZIP. Extract the archive to read the files at that point in time. To pull future updates and contribute changes, try the Git collaboration exercise linked below."
      ]],
    ],
    takeaway: [
      "需要和同伴核对同一份数据时，在 GitHub 文件页按 Y，再复制地址。这样即使默认分支更新，对方打开的仍是这一版。",
      "To share the exact version you used, press Y on the GitHub file page and copy the resulting link. It will still point to that version when the default branch changes."
    ],
    sources: [
      ["2113525221374488901", "从第 3、4 节找出你需要的是网页、安装包还是项目文件。第 5 节介绍怎样记录试用结果。", "Sections 3 and 4 distinguish a web app, an installer and project files. Section 5 suggests what to record after a trial. The original is in Chinese."],
      ["2074744543170469894", "想把修改送回项目时，接着读第 6 至 8 节中的提交、分支和协作流程。", "For changes you want to send back, read sections 6–8 on commits, branches and collaboration. The original is in Chinese."],
    ],
  },
  {
    slug: "git-vs-github", search: "GitHub", topic: "编程",
    category: ["开发入门", "Getting started"],
    title: ["Git 和 GitHub 有什么区别？从第一次提交到 Pull Request", "Git vs GitHub explained with your first pull request"],
    answer: [
      "Git 在本地记录文件的版本。GitHub 托管远程仓库，团队可以在上面讨论和审阅改动。想知道同事为什么看不到你刚改的文件，先确认改动走到了哪一步。",
      "Git records file versions locally. GitHub hosts a remote repository for collaboration. Follow one change from a local edit to a pull request."
    ],
    prompt: ["改正 README 里的一处错字", "You fixed a typo in a README. Who can see it?"],
    steps: [
      [["保存与提交", "Save and commit"], ["在自己的练习仓库新建分支，修改 README。保存文件后用 git diff 查看变化。把修改加入暂存区并提交，git log 能看到这条本地记录。", "In a practice repository, make a branch and edit its README. Check the saved change with git diff. Stage and commit the edit, then find the local commit in git log."]],
      [["推送", "Push the branch"], ["把新分支推到自己的 GitHub 仓库。让同伴在 GitHub 上切换到这个分支，并核对最近一条提交。默认分支里的文字此时可以仍旧没变。", "Push the branch to your GitHub repository. Ask your teammate to switch to that branch on GitHub and check the latest commit. The default branch may still have the typo."]],
      [["发起审阅", "Open a pull request"], ["以新分支为来源，选择要合并到的目标分支。对照文件差异，确认只有那一行发生了变化，再说明要修正什么。", "Compare the new branch against its intended destination. In the pull request, inspect the file diff for the one expected line and explain the correction."]]
    ],
    takeaway: ["排查时从远端分支名和提交记录开始。远端已有这次提交，默认分支却没有，就去检查 Pull Request 的目标分支与合并状态。", "If the commit is visible on the remote branch but missing from the default branch, check the pull request’s base branch and merge status."],
    sources: [
      ["2074744543170469894", "按第六至第八节复习本地操作、分支和协作。", "Sections 6–8 cover local operations, branches and the first review. The original is in Chinese."],
      ["2104039563719262546", "再找一个公开项目，辨认 Issue、Fork 和 Pull Request 的不同用途。", "Use the second Chinese walkthrough to tell issues, forks and pull requests apart on a public project."]
    ]
  },
  {
    slug: "tim-denning-38-dan-koe-30", search: "@Tim_Denning", topic: "个人成长",
    category: ["职业选择", "Career choices"],
    title: ["「我 38 岁了」和「我 30 岁了」分别是谁写的？", "Tim Denning’s “I’m 38” and Dan Koe’s “I’m 30” compared"],
    answer: [
      "Tim Denning 的「我 38 岁了」讨论推迟选择的代价。Dan Koe 的「我 30 岁了」写给二十多岁感到迷茫的读者，建议先做一件能得到反馈的事。",
      "Tim Denning wrote “I’m 38” about the cost of delaying choices. Dan Koe wrote “I’m 30” for readers feeling lost in their twenties. Compare their advice."
    ],
    prompt: ["如果你在犹豫要不要转做设计", "Suppose you’re considering a move into design"],
    steps: [
      [["先拆开风险", "Separate the risks"], ["写下你愿意花的时间和不愿承担的损失。试做一个页面和辞掉一份工作是两个可以分开决定的问题。", "List the time you can spare and what you cannot afford to lose. Designing one page and leaving a job are two separate decisions."]],
      [["做一个小样", "Make a small sample"], ["选一张朋友看不懂的活动海报，用两个晚上做一个新版本。只改阅读顺序，先别改主题和配色。", "Choose an event flyer a friend finds confusing. Spend two evenings revising its reading order. Keep the event and colours the same."]],
      [["让反馈可比较", "Compare reactions"], ["请没见过原图的两个人分别看一版，问活动几点开始、在哪里举行。记下他们停顿的地方。两次反馈只能帮你决定下一步。", "Give each version to a different person who has never seen the flyer. Ask when and where the event starts. Note where each reader hesitates. Two reactions can suggest a next edit."]]
    ],
    takeaway: ["周末复盘两个问题。你想不想再做一个小样？读者有没有更容易找到信息？前者关乎兴趣，后者提示还要学什么。", "At the end of the week, ask whether you want to make another version and whether the reader found the information easily. The first answer tells you about interest, the second points to a skill to practise."],
    sources: [
      ["2013552215097778231", "38 岁这篇。留意开头关于推迟决定和承担风险的个人判断。", "The age-38 essay. Read the opening on risks deferred and the author’s personal priorities."],
      ["2132159151375876178", "30 岁这篇。第一节讨论还没找到热情时可以先做什么。", "The age-30 essay. Section I asks what you can build before finding a passion."],
      ["2015003038088573403", "作为延伸阅读，看 Tim 如何给自己的项目预留时间。", "A follow-up on the time Denning reserves for personal projects."]
    ]
  },

  {
    slug: "how-long-to-form-a-habit", search: "neuroplastic", topic: "心理学",
    category: ["阅读研究", "Reading research"],
    title: ["养成习惯需要多久？看懂 66 天和神经可塑性的证据", "How long does it take to form a habit? What 66 days means"],
    answer: [
      "一个动作要练多久，做起来才会感觉自然？一项研究给出的估计从 18 天到 254 天不等，中位数是 66 天。研究者用的是行为问卷，无法据此判断大脑在哪一天发生改变。",
      "The often-cited 66 days was a median estimate in one habit study. Estimates ranged from 18 to 254 days. The researchers used self-reports of automaticity."
    ],
    prompt: ["用一次阅读练习分清三个问题", "Separate three questions using a reading habit"],
    steps: [
      [["重复了几次？", "How often did it happen?"], ["假设你连续五个工作日午饭后都打开一篇长文，其中三天靠提醒，两天自己想了起来。可以确认的是五次打开。", "Suppose you opened an article after lunch on five weekdays. You used reminders three times and remembered on your own twice. You have evidence of five openings."]],
      [["多自然地做到了？", "How automatic did it feel?"], ["即便能分清哪天用了提醒，仍然不知道每次做这个动作费了多少心思。可以另外记录主观感受，和打开次数分开看。", "A reminder log says little about the effort it took to start reading. A separate note about how much thought the action required would capture another part of the experience."]],
      [["哪些变化看不到？", "What remains unknown?"], ["这两份记录都没有测量脑结构，也没有测到理解程度。想知道是否读懂，可以试着第二天不看原文，写出一条论点和支持它的证据。", "Neither record measures brain structure or understanding. For a question about comprehension, try writing down one claim and its supporting evidence the next day without looking."]]
    ],
    takeaway: ["下次看到「坚持多少天」的结论，先找研究对象、观察时长和实际测量的结果。这是阅读示例，不能用来评估个人健康。", "When a headline gives a deadline, look for the participants, observation period and measured outcome. This reading example cannot assess anyone’s health."],
    sources: [
      ["2086051211271196886", "作者从重复说到日常行为。试着在原文里标出从研究结论转向生活建议的那一句。", "Notice where the essay moves from a research claim about repetition to a suggestion for daily life."],
      ["2130437311183921494", "这篇葡语文章把两个研究放在同一条叙事里，可以逐项核对实验对象和观察结果。", "The Portuguese essay brings both studies into one story. Compare the participants and outcomes with the papers above."],
      ["2046910720521158855", "Tim Denning 从个人经验讨论环境线索。想想需要怎样的对照，才能把这个经验推广到别人。", "Tim Denning writes about cues from experience. Consider what comparison would be needed to generalize that account."]
    ]
  },
  {
    slug: "remember-what-you-read", search: "@thedankoe", topic: "学习方法",
    category: ["阅读与记忆", "Reading and recall"],
    title: ["读完就忘怎么办？用一段改稿检验自己读懂了什么", "How to remember what you read by using one idea"],
    answer: [
      "带着一个正在做的任务去读。合上文章，用自己的话写出一条能改变做法的建议，马上用一次。回看原文时，分开检查两件事。你记住了作者的意思吗？这条建议对手里的任务有用吗？",
      "Read with a task in mind. Close the tab, recall one idea and try it on that task. Reopen the article to check your memory against the source."
    ],
    prompt: ["用一条写作建议改活动通知", "Try an editing tip on an event invitation"],
    steps: [
      [["留一份原稿", "Keep the first draft"], ["假设你读到一条写作建议，重要行动要尽早说清楚。先保留这句原稿「非常感谢大家关注本次活动，我们现已开放报名」。", "Suppose an essay suggests putting the requested action early. Keep a copy of your draft. It reads, “We appreciate your interest in the workshop and are pleased to announce that registration is open.”"]],
      [["关掉文章再写", "Rewrite from memory"], ["你的改稿可以是「周五前报名参加工作坊」。回到原文，核对作者究竟在说行动、截止日期，还是句子长度。周五这个时间要来自活动安排。", "Try “Register for the workshop by Friday.” Check the essay again. Was the author talking about the action, the deadline or sentence length? The Friday deadline should come from the event brief."]],
      [["换一个场景", "Try a second setting"], ["第二天，给另一个活动写取消通知。先不看笔记，看看自己能否说清读者接下来该做什么。把想不起来的条件和原文链接放进同一条笔记。", "The next day, write a cancellation notice for another event without opening your notes. Can you say what the reader should do next? Keep the link next to the condition you forgot."]]
    ],
    takeaway: ["如果记得原句却不会改稿，下一次练习换一段真实材料。如果改稿有用却说不清出处，引用前回到原文核对。", "If you can recite a line but can’t edit the draft, try a fresh example. If the edit works but the attribution is hazy, return to the source before quoting it."],
    sources: [
      ["2081415714636996844", "看 Dan Koe 怎样用一个正在推进的项目决定要学什么、留下哪些想法。", "See how Dan Koe uses a project to choose what to learn and which ideas to keep."],
      ["2127138717294883261", "对照作者安排尝试和纠错的方式，想一想谁能看懂你的第二稿。", "Compare the writer’s cycle of attempts and feedback. Who could give your second draft a close read?"],
      ["2086051211271196886", "延伸阅读。关注作者对重复和注意力的讨论，科学论断请回看其依据。", "For another angle, read the author’s account of attention and repetition. Check the underlying evidence for scientific claims."]
    ]
  },
  {
    slug: "claude-code-skills", search: "Skills", topic: "人工智能",
    category: ["开发工作流", "Developer workflows"],
    title: ["Claude Code Skills 怎么写？用一份 SKILL.md 起草更新日志", "How to write a Claude Code skill with a SKILL.md example"],
    answer: [
      "在 SKILL.md 开头写明任务名称和用途，正文列出输入、输出和需要人工确认的情况。下面用三条模拟变更演示如何起草更新日志，再用重复和空白输入检查遗漏。",
      "Write a Claude Code SKILL.md to draft release notes. Test it on three changes, a duplicate and an empty input. Decide which exceptions need a person."
    ],
    prompt: ["试写一条更新日志", "Design a skill that drafts a changelog"],
    steps: [
      [["界定输入", "Define the input"], ["拿出上次发布的三条变更。第一条给收藏夹增加筛选，第二条重命名内部变量，第三条提到删除旧接口却没写迁移方式。", "Take three changes from a sample release. One adds filters to bookmarks, another renames an internal variable and the last removes an old endpoint without migration instructions."]],
      [["写下期望结果", "Specify the expected draft"], ["面向读者的草稿应说清筛选怎么用，省略内部变量的改名。旧接口单列为待确认，附上对应变更编号，留给维护者补充说明。", "Ask for a reader-facing line explaining how to use filters. Omit the internal rename. Flag the removed endpoint for review with its change number so a maintainer can supply migration details."]],
      [["划清边界", "Choose a stopping point"], ["只让它生成草稿。把同一条变更重复放进输入，检查草稿是否重复计入。给它一份空列表，确认它没有自行编造本次亮点。", "Stop at a draft. Duplicate one entry and check that it appears once. Try an empty list and confirm that the draft makes no new feature claims."]]
    ],
    takeaway: ["拿下一次发布验证复用价值。记录还需人工改动的地方。如果每次都要把规则全部重写，保留简短的检查清单可能更合适。", "On the next release, record what a person still had to change. If the whole procedure needs rewriting every time, keep a short checklist instead."],
    sources: [
      ["2033949937936085378", "从 Claude Code 团队的实例里区分参考资料、产品验证和模板。", "Use the Claude Code team’s examples to distinguish reference material, product verification and templates."],
      ["2013812311388229792", "看如何复用成熟的开源工具。动手前先看项目许可和依赖。", "Read the case for reusing an existing open-source tool. Check its licence and dependencies before trying it."],
      ["2014607139352859077", "对照另一种看法。作者用发布流程解释什么值得维护、什么适合单独组合。", "Read a contrasting view. A release workflow illustrates the cost of maintaining and combining skills."]
    ]
  },
  {
    slug: "obsidian-claude", search: "Obsidian", topic: "知识库",
    category: ["知识管理", "Notes and sources"],
    title: ["Obsidian 和 Claude 怎么配合，才能找回笔记的出处？", "How to use Obsidian with Claude and keep sources traceable"],
    answer: [
      "给每条笔记留一个原始链接，把自己的推断单独写清。先用两条可以公开分享的笔记，请 Claude 为结论标出依据，再用 Obsidian 的双向链接回到原文核对。",
      "Save a source link in each Obsidian note. Give Claude two public notes that disagree, ask for evidence and check each link in your vault."
    ],
    prompt: ["两份读书会通知，场地到底在哪？", "Two reading club notices disagree. Where is the meeting?"],
    steps: [
      [["保留两个来源", "Preserve both notices"], ["在一个练习库里新建「初版通知」和「变更通知」。前者写周四 A 厅，后者只说移至 B 厅。保留各自日期和来源，不覆盖旧笔记。", "Create two practice notes, “First notice” and “Venue change”. The first says Thursday in Room A. The second moves the event to Room B. Keep each publication date and source link."]],
      [["只提供必要内容", "Share only the relevant text"], ["只复制这两段示例，提问「列出时间、地点和各自的笔记名。标明哪一条替代了之前的安排。没有出现的信息请留空」。", "Paste only those two examples. Ask “List the day, room and supporting note for each detail. Identify which notice supersedes an earlier detail. Leave anything unstated blank.”"]],
      [["沿链接回查", "Trace the answer back"], ["在汇总笔记里写「周四，见 [[初版通知]]。B 厅，见 [[变更通知]]」。手动点开核对。两条都没提几点开始，不能把任何具体钟点填进去。", "In a summary note, link Thursday to [[First notice]] and Room B to [[Venue change]]. Open each link. Neither notice supplies a start time, so an answer with a specific hour needs correction."]]
    ],
    takeaway: ["这个例子只用到两段可分享的文字。真实笔记中如果包含聊天记录或客户资料，先检查分享范围，别把整个笔记库传出去。", "Two shareable excerpts are enough for this exercise. Check permissions before sharing real notes, especially messages or client information. Keep the rest of your vault private."],
    sources: [
      ["2057365060977390037", "从本地库、Markdown 和第一篇笔记开始。", "Start with the local vault, Markdown and a first note in this Chinese tutorial."],
      ["2026628809424781787", "对照文件夹、标签和反向链接在整理与复查时各自的用途。", "Compare folders, tags and backlinks in the author’s Obsidian and Claude setup."],
      ["2068914656421257540", "这是一篇含产品推广的同步体验。阅读时分清采集方便和来源可靠这两个问题。", "A product walkthrough with a referral offer. Consider capture convenience and reliability of the underlying source separately."]
    ]
  },
  {
    slug: "agent-harness", search: "harness", topic: "软件开发",
    category: ["智能体工程", "Agent engineering"],
    title: ["什么是 Agent Harness？用一次中断的采集任务看懂它", "What is an agent harness? A retry example from a reading app"],
    answer: [
      "Agent Harness 是围绕模型运行的一套程序。它规定模型能调用哪些工具、每一步留下什么状态、结果怎么验收，以及中断后从哪里恢复。把同一个任务执行两次，最容易看出这些规则有没有写清楚。",
      "An agent harness runs tools, keeps state and checks results around a model. Interrupt a job and restart it to see who handles unfinished work."
    ],
    prompt: ["保存了两篇文章，第三篇超时了", "A reading list times out after two saves"],
    steps: [
      [["限定任务", "Limit the job"], ["假设这一批有 A、B、C 三个公开文章编号。给采集步骤读取公开元数据和写入草稿的能力。把对外发布留给独立的验收步骤。", "A batch contains public article IDs A, B and C. Allow the collection step to read public metadata and write drafts. Reserve publication for a separate check."]],
      [["记录已完成的事", "Keep a checkpoint"], ["A 和 B 写入后分别记下成功状态，C 读取超时。只有草稿确认写入，才能把对应编号标成完成。如果重启后只记得读到了第三篇，就可能永远漏掉 C。", "A and B are saved. C times out during retrieval. Mark an ID complete only after its draft is stored. A cursor that merely says “reached item three” could lose C permanently."]],
      [["重放并核对", "Replay and check"], ["故意重放 B 和 C。读取完成后，草稿应当各有一份 A、B 和 C。让 C 再失败一次，核对原有的两份草稿是否原样保留，失败项能否单独定位。", "Replay B and C on purpose. After a successful retry, expect one draft per ID. Repeat with C still unavailable. The first two drafts should survive and the remaining failure should be identifiable."]]
    ],
    takeaway: ["检查运行记录时找三件事。哪一步失败，哪份结果已经保存，下一次准备处理哪个编号。这三项能帮助你决定要改工具、状态记录还是验收条件。", "A useful trace shows the failed step, the persisted results and the next ID to attempt. Those facts help locate the fix in a tool, a state transition or a check."],
    sources: [
      ["2041146899319971922", "用作者的组件清单定位工具、状态和错误处理。", "Locate tools, state and error handling on the author’s component map."],
      ["2042925773300908103", "看 Garry Tan 如何把可重复的判断步骤写进 Markdown，再找出哪些工作留给运行环境。", "See which decisions Garry Tan writes down in a Markdown skill and which jobs remain in the runtime."],
      ["2053231239721885918", "看 Addy Osmani 怎样把反复发生的错误变成可以验证的规则。", "See how Addy Osmani turns recurring errors into checks that can be run again."],
      ["2042978500567609738", "换一个角度，想想更换运行环境以后，哪些记忆和状态还能带走。", "Consider which memories and records would remain accessible if you changed runtimes."],
      ["2033993454653743191", "用会议准备的例子区分持续有效的指令、临时记录和工具调用。", "In the meeting preparation example, separate standing instructions, temporary notes and calls to tools."]
    ]
  },
  {
    slug: "how-to-make-money-with-claude", search: "Claude", topic: "独立创业",
    category: ["独立创业", "Independent work"],
    title: ["用 Claude 做付费服务，怎么验证有没有人愿意买？", "Can you make money with Claude? How to test a service idea"],
    answer: [
      "从客户现在已经在做的一件事开始。约定一份可以验收的交付物，拿虚构材料演示，再确认对方愿不愿意为下一份付费。创作者自述的收入不能用来预测你能赚多少。",
      "Test a service with fictional inputs and ask a buyer what they would pay for the next delivery. One creator’s earnings cannot predict yours."
    ],
    prompt: ["试做一份上门维修的报价草稿", "Test a quote-drafting service for a repair shop"],
    steps: [
      [["说清交付物", "Describe the deliverable"], ["店主当天记录了工时和材料。你提供一份按项目分行的报价草稿，缺失的单价标成待填。由店主确认价格、税费和最终发送。", "A shop owner records labour and parts. You supply a draft with a line for each item and a clear flag for each missing unit price. The owner approves the charges and sends the quote."]],
      [["扣除检查时间", "Count review time"], ["假设手写一份要 20 分钟。整理输入用 4 分钟，生成用 1 分钟，检查修改用 9 分钟。最后只节省了 6 分钟。再把沟通和返工记进去。", "Suppose the manual draft takes 20 minutes. Preparing the inputs takes four, generating the draft takes one and checking it takes nine. That saves six minutes before handoffs or rework."]],
      [["测试意愿", "Ask about the next job"], ["让店主拿这份示例和原来的模板比较。问哪一行仍要重写，以及愿不愿意为下一批同类草稿付费。如果返工抵消了节省的时间，先缩小服务范围。", "Ask the owner to compare the example with their usual template. Which line still needs a rewrite? Would they pay for the next batch? Narrow the service if corrections erase the time saved."]]
    ],
    takeaway: ["这是一个假设案例。节省的时间、客户的购买意愿和实际利润要分别记录。客户没同意之前，只使用虚构资料。", "This is a hypothetical example. Track time saved, willingness to pay and realized profit separately. Stick to fictional material until a client authorizes the use of real records."],
    sources: [
      ["2135043503075835908", "Deniz Sancar 列出了八种自己的尝试。分清服务、内容和软件的交付方式，收入数据为作者自述。", "Deniz Sancar describes eight attempts. Compare the work behind services, content and software. Earnings are self-reported."],
      ["2134307388383453326", "对照本地商家下班后补报价的场景，再读作者谈检查工作的段落。", "Read the example of after-hours quotes for local businesses alongside the section on checking the work."],
      ["2133600992264380648", "看内容项目中起草和挑错怎样分开。", "Compare the drafting and critique roles in a content workflow."],
      ["2028111088449896826", "把 Claude 记忆迁移计划拆成工作坊、文档整理和软件服务，核对假设中的每月客户数。", "Break down the Claude migration plan into workshops, documentation and software, then check how many customers the projections assume."],
      ["2029680516568600933", "Julien Bek 谈交付结果和出售工具的区别。试着改写维修案例中的交付承诺。", "Julien Bek compares selling an outcome with selling a tool. Try rewriting the repair shop’s service agreement."]
    ]
  },
  {
    slug: "dan-koe-one-day", search: "@thedankoe", topic: "个人成长",
    category: ["个人成长", "Personal growth"],
    title: ["Dan Koe 的一天重启法，早中晚分别做什么？", "Dan Koe’s “How to fix your entire life in 1 day” explained"],
    answer: [
      "Dan Koe 在原文第六节提出一个用一天重新审视选择的练习。早上写出不愿重复的生活，白天观察自己何时又回到习惯里，晚上选一件明天可以改变的事。一天能完成的是这次复盘。",
      "Dan Koe’s section VI is a one-day review. Picture a future to avoid, notice automatic choices and decide what to change tomorrow."
    ],
    prompt: ["一个总想写作却迟迟没动笔的例子", "A worked example for someone who keeps postponing writing"],
    steps: [
      [["早上写具体场景", "Morning · describe a scene"], ["把「不想再拖延」改成一个能观察到的场景。「如果明年还是这样，我每周都会存下二十个写作主题，却没有写出一篇给别人看的短文。」", "Make the unwanted future observable. “A year from now, I’m still saving twenty ideas a week and haven’t sent one short piece to a reader.”"]],
      [["白天观察一个选择", "Daytime · observe a choice"], ["下一次准备收藏教程时，记下刚才在做什么。假设你刚打开空白文档，因为想不出开头，又开始找选题。把这一刻记下来。", "The next time you reach for another tutorial, note what came just before it. Perhaps you opened a blank document, got stuck on the first sentence and went looking for another topic."]],
      [["晚上安排一个动作", "Evening · schedule one action"], ["明早先用 20 分钟把今天的卡点写成 150 字，发给一位愿意阅读的朋友。先问对方哪一句最难理解。", "Reserve 20 minutes tomorrow to turn today’s sticking point into a 150-word note. Share it with one willing reader and ask which sentence was hardest to follow."]]
    ],
    takeaway: ["示例里的字数和时长是本站为练习设的限制。第二天只核对有没有完成这次尝试，拿到的反馈能不能帮你再写一稿。", "The time and length limits are suggestions for this exercise. Tomorrow, check whether you tried it and whether the feedback helps you draft again."],
    sources: [
      ["2010751592346030461", "从第六节的三个时间段读起，再回读前面关于目标和身份的解释。", "Begin with the three parts of section VI, then return to the earlier discussion of goals and identity."],
      ["2010042119121957316", "同一作者谈兴趣太多时如何用写作组织想法。", "Compare Koe’s suggestion for organizing multiple interests through writing."],
      ["2015003038088573403", "对照 Tim Denning 的晨间时间安排，想想自己实际能留出多少时间。", "Compare Tim Denning’s morning routine with the time you actually have available."]
    ]
  },
  ...agentGuides,
];
