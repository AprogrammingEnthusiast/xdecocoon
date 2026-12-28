// Worked examples by xdeCocoon. The cited authors did not perform these tests.
export const agentGuides = [
  {
    slug: "codex-skills", search: "Codex", topic: "软件开发",
    category: ["可复用技能","Reusable skills"],
    title: ["Codex Skills 入门，写一个核对收藏变化的 SKILL.md", "Codex skills tutorial with a SKILL.md example"],
    answer: [
      "把需要反复核对的规则写进项目的 .agents/skills 目录。用两篇 X 长文的真实读数和一行缺失值做小测试，检查技能能否区分累计收藏和净增。",
      "Put a SKILL.md in a Codex project’s .agents/skills folder. Test it on two real bookmark counts and a blank value to distinguish totals from gains."
    ],
    prompt: ["用两篇 X 长文测试一条规则","Try the rule on two X Articles"],
    steps: [
      [["先写出你会怎么做","Do the check by hand"],["每周排榜时，把每篇文章最后一次收藏数减去第一次，再按差值降序。先算下面第 7 行和第 1 行。两篇文章的期末总数和增长量排出的名次恰好相反。","For a weekly ranking, subtract the first reading from the last on each post. Do that for entries 7 and 1 below. The order by final count reverses when you sort by gain."]],
      [["限定输入和输出","Define a narrow input and output"],["示例只读你粘贴的三列，只交付行号和变化。没有期末读数时应当指出缺项。这个任务可以完全靠文字说明，暂时用不到脚本或外部服务。","The example works on three pasted columns and returns IDs and changes. A missing final value needs a flag. These few records fit in the prompt and need no scripts or external service."]],
      [["故意换一条记录","Change one input"],["把示例中空着的期末值换成数字 0，再跑一次。此时 demo 行的正确变化是 −42。检查它有没有把空白和 0 当成同一回事。","Replace the missing value on the demo row with a zero. Now its change is −42. Check that the result distinguishes zero from a missing value."]]
    ],
    takeaway: ["保留一组手算结果，改动规则后再核对。若每次都只需要减法和排序，用电子表格就够了。技能可以负责说明缺项和整理例外。","Keep the hand calculations for the next revision. A spreadsheet can handle subtraction and sorting. A skill can help explain missing values and organize exceptions."],
    sources: [
      ["2051891231953920174","从 Codex 入门文章里找到技能、插件和项目目录各自承担的任务。","Locate the roles of skills, plugins and project folders in this introduction to Codex."],
      ["2051111166416396713","对照作者关于触发条件和测试的建议，设计一个不应调用技能的请求。","Use the writer’s testing advice to propose a request that should leave a skill idle."],
      ["2014607139352859077","用作者对工具复用的讨论判断，哪些步骤需要代码，哪些只要写清流程。","Compare the case for reusing tools with a procedure that can stay in plain text."]
    ]
  },
  {
    slug: "claude-code-subagents", search: "Subagent", topic: "多智能体系统开发",
    category: ["并行审阅","Delegating review"],
    title: ["Claude Code 子智能体怎么用？从只读链接检查开始","Claude Code subagents explained with a link check"],
    answer: [
      "Claude Code 子智能体适合独立检查一组文件，再把结论带回主对话。用一页 HTML 和两个页内链接，可以检验它是否找对了错误，是否遵守了只读边界。",
      "A Claude Code subagent can inspect files in its own context and report back. Try two links within a page to check what it flags and whether it stays read-only."
    ],
    prompt: ["给检查者一个能独立判断的问题","Give the reviewer one self-contained question"],
    steps: [
      [["定好任务边界","Define the review"],["把下面的小网页另存为练习目录里的 guide.html。只检查本页 # 开头的片段链接和现有 id 是否一致。不要访问外部网站，也不要改文件。","Save the small page below as guide.html in a practice directory. Limit the check to same-page fragments and element IDs. No outside sites or edits are needed."]],
      [["约定交回的证据","Request evidence"],["要求每条问题都带上文件名、原链接和页面里实际存在的标识。只说“发现一个错误”不能帮助你复查。","Ask for the file, the original link and the IDs that actually exist. A count of broken links alone will not tell you where to look."]],
      [["检查一处反例","Check for a false positive"],["页面有三处链接。一个指向存在的标题，一个拼错了单词，另一个指向站外。把站外链接也报成页面内错误，说明任务范围没说清。","The page contains one matching fragment, one typo and a link off the page. If a check reports the external link as a broken fragment, revisit the scope."]]
    ],
    takeaway: ["最后在主对话中复查证据，再决定是否修改。只有当审阅者需要共同分配任务和反复交换发现时，才值得比较团队模式。","Review the evidence in the main conversation before making changes. Consider a team when reviewers need a shared task list and frequent coordination."],
    sources: [
      ["2033167408463069526","比较独立返回检查结果与共同管理任务两种协作模式。","Compare returning an independent finding with coordinating a shared task list."],
      ["2061907337154367865","看看动态工作流怎样把较大的任务分成能独立处理的部分。","Look at how dynamic workflows split larger jobs into independent pieces."],
      ["2122590683055993308","回到验证环节，问怎样的检查能发现修复引入的新问题。","Use the verification examples to ask what would reveal a regression after a fix."]
    ]
  },
  {
    slug: "openclaw-vs-claude-code", search: "OpenClaw", topic: "自动化工具",
    category: ["工具对比","Tool comparison"],
    title: ["OpenClaw 和 Claude Code 的区别，消息和代码该交给谁？","OpenClaw vs Claude Code for messages and code changes"],
    answer: [
      "需要把聊天消息送给助手并收回结果，可以先看 OpenClaw 的网关。需要在代码库里定位错误和验证补丁，可以先看 Claude Code。下面按同一个问题拆解两段工作。",
      "OpenClaw can route a message to an assistant through a gateway. Claude Code can inspect a repository, change code and run checks. One bug can involve both."
    ],
    prompt: ["读书清单里同一本书出现了两次","One book shows up twice in a reading list"],
    steps: [
      [["先查收到几条请求","Count the incoming requests"],["一位读者说新增一次，列表却多出两行。先给这次请求一个测试编号。若相同编号被重复送达，就要检查接收端是否把重发也当成了新操作。","A reader submits one book and sees two rows. Give the test request an ID. If the same ID arrives twice, examine how the receiver treats retries."]],
      [["再查一次请求写了几行","Check writes per request"],["用临时副本重放一次输入，比较处理函数调用前后的文件内容。只收到一次却多出两行，就有了一个能在代码库里验证的问题。","Replay a single input on a scratch copy. Inspect the file before and after the handler runs. Two new rows after one delivery give you a bug you can reproduce in the repository."]],
      [["分开核对保存和回复","Check the saved state and reply separately"],["一条记录已经保存，用户却看不到确认消息时，先检查回复发往哪里。重复执行写入可能让列表里多出同一本书。","If the book is saved but the reader sees no confirmation, trace the destination of the reply before repeating a write. A retry could add another copy."]]
    ],
    takeaway: ["两款工具的能力有交集。比较时记录你已有的接入方式、需要操作的文件和谁批准修改。这里的例子只演示分工，没有跑产品性能或价格测试。","Both tools can fit into larger workflows. Compare the integrations you already use, the files involved and who approves edits. This exercise illustrates responsibilities and does not benchmark speed or pricing."],
    sources: [
      ["2025920521871716562","看一个开发者怎样让 OpenClaw 协调 Codex 和 Claude Code 的工作。","See one developer’s use of OpenClaw to coordinate Codex and Claude Code."],
      ["2029563318973952221","这个即时通信桥接项目展示了一条不同的消息接入路径。","This messaging bridge illustrates another path for bringing a coding task into a conversation."],
      ["2135958034560291222","换到另一款助手，看 MiniMax Bunny 怎么分开接收事件与发送回执，再回头检查示例缺了哪些记录。","Compare the inbox and outbox in MiniMax Bunny with the three events recorded in this example. What evidence is still missing?"]
    ]
  }
];
