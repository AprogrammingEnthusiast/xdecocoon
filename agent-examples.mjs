import { agePath } from "./age-study.mjs";

export const auditFile = lang => "data/audit-bookmark-changes." + lang + ".md";
export function auditSkill(t) {
  return [
    "---",
    "name: audit-bookmark-changes",
    "description: " + t(
      "用户需要核对所给两次收藏读数时，计算逐行变化并标明缺项。",
      "Check paired bookmark readings supplied by the user and flag missing values.",
    ),
    "---",
    t("只使用用户提供的三列 CSV。没有数据时请索取。", "Use only the three-column CSV provided by the user. Ask for it if absent."),
    "entry,start,end",
    t("编号按字符串处理。两个计数都须为非负整数。", "Keep each entry ID as text. Both counts must be nonnegative integers."),
    t("空白是缺失值。保留数字 0。无效值单列并说明。", "Flag blanks as missing. Keep zero. List invalid rows separately with reasons."),
    t("每行用 end 减 start。按差值降序返回编号和变化，平局保持输入顺序。", "Subtract start from end. Return IDs and changes in descending order, keeping input order for ties."),
    t("只在回答里给出结果。不要访问网络、运行命令或改动文件。", "Respond in text only. Do not fetch data, run commands or edit files."),
  ].join("\n");
}

export function agentExample(slug, { t, e, base, site, paragraph, code, table, section }) {
  if (slug === "codex-skills") {
    const file = site + auditFile(t("zh","en"));
    return section(
      t("下载示例", "Get the example"), t("一份可自行核对的 SKILL.md", "A SKILL.md you can check by hand"),
      paragraph(
        "先阅读文件，再把它保存到练习仓库的 .agents/skills/audit-bookmark-changes/SKILL.md。在这个仓库里打开 Codex CLI 或 IDE 扩展，输入 $ 选择技能，也可以用 /skills 查看列表。",
        "Read the example and save it as SKILL.md in the practice repository at .agents/skills/audit-bookmark-changes/SKILL.md. In the Codex CLI or IDE extension, type $ to select a skill or /skills to see the list.",
      ) +
      code(auditSkill(t)) +
      `<p><a download="SKILL.md" href="${e(file)}">${t("下载 SKILL.md 文本","Download the SKILL.md text")}</a></p>` +
      paragraph(
        "把下面的调用和数据一起交给 Codex。第 7 行和第 1 行取自 2026 年 12 月 25 日至 29 日的固定样本。最后一行是故意构造的缺项。",
        "Send the request with its data. Entries 7 and 1 use Dec 25–29, 2026 readings from the fixed sample. The demo row is a deliberately incomplete example.",
      ) +
      code("$audit-bookmark-changes\nentry,start,end\n7,93233,100830\n1,1479764,1484724\ndemo,42,\n") +
      table(t("手算校验","Expected results"),[t("行号","Entry"),t("应返回","Change"),t("判断依据","Reason")],[
        ["7","+7,597","100,830 − 93,233"],["1","+4,960","1,484,724 − 1,479,764"],
        ["demo",t("待核对","Missing"),t("期末空白","Blank end")],
      ]) +
      paragraph(
        "数字来自逐行相减。这里提供验收标准，模型输出的文字和格式可能不同。若列表里没有技能，先确认当前目录在练习仓库内，再检查文件夹名称和文件开头的 name、description。",
        "The table gives arithmetic checks. A model’s wording may vary. If the skill is missing, check that you are inside the practice repo and verify the directory name, name field and description.",
      ),
      [
        [t("OpenAI 技能文档","OpenAI skills documentation"),"https://learn.chatgpt.com/docs/build-skills"],
        [t("五天数据与口径","Five-day data and method"),base+agePath],
      ],
    );
  }
  if (slug === "claude-code-subagents") {
    const spec = [
      "---",
      "name: check-guide-links",
      "description: "+t("检查练习网页的页内链接，返回不匹配项。","Check local fragment links in the sample HTML page and report mismatches."),
      "tools: Read, Grep, Glob",
      "---",
      t("仅读取练习目录里的 guide.html。","Read only guide.html in the practice folder."),
      t("核对以 # 开头的 href 是否对应文档中真实存在的 id。","Compare href values starting with # against the IDs in this document."),
      t("报告文件名、错误链接和实际 id。不要修改页面。","Report the filename, broken link and actual IDs. Leave the page unchanged."),
    ].join("\n");
    return section(
      t("只读样例","Read-only example"), t("一个 Claude Code 项目子智能体","A project subagent for Claude Code"),
      paragraph(
        "在单独的练习项目里，将第一段保存到 .claude/agents/check-guide-links.md。tools 列出三个可用的读取或检索工具。限定到一个文件是给模型的任务要求，练习目录里只放这两个示例文件。",
        "Save this as .claude/agents/check-guide-links.md in a separate practice project. The tools field lists three reading and search tools. The filename is an instruction to the model, so keep only the two example files in the project.",
      ) + code(spec) + code(t(
        '<!doctype html>\n<title>练习</title>\n<h2 id="method">方法</h2>\n<a href="#method">看方法</a>\n<a href="#methd">去复算</a>\n<a href="https://example.org/">站外资料</a>',
        '<!doctype html>\n<title>Practice</title>\n<h2 id="method">Method</h2>\n<a href="#method">Method</a>\n<a href="#methd">Recalculate</a>\n<a href="https://example.org/">Reference</a>',
      )) +
      paragraph(
        "第二段是 guide.html 的内容。把两份文件准备好后，在项目里开启一次 Claude Code 会话。请求“使用 check-guide-links 子智能体检查 guide.html 的页内链接，返回证据，保留所有文件原样”。",
        "The second block is guide.html. Start a Claude Code session in the project. Ask it to use the check-guide-links subagent to check guide.html, return the evidence and leave all files untouched.",
      ) +
      table(t("预期检查结果","Expected findings"), [t("目标","Target"),t("结论","Finding")],[
        ["#method",t("匹配现有 id","Matches an ID")],
        ["#methd",t("没有对应 id，少了一个 o","No matching ID. The o is missing.")],
        ["example.org",t("不在本次检查内","Outside the check")],
      ]) +
      paragraph(
        "只报告一处失配。手动修复后，再检查一次，结果应为零处失配。这两个数字来自示例 HTML 的结构。委派本身也会产生模型请求。",
        "Expect one mismatch. Correct it by hand and check again for zero mismatches. These counts follow from the example HTML. Delegation consumes additional model requests.",
      ),
      [
        [t("Claude Code 子智能体","Claude Code subagents"),"https://code.claude.com/docs/en/sub-agents"],
        [t("智能体团队的分工","Agent teams"),"https://code.claude.com/docs/en/agent-teams"],
      ],
    );
  }
  if (slug === "openclaw-vs-claude-code") {
    return section(
      t("判断表","Decision table"), t("聊天网关、代码库与回执","The gateway, repository and reply"),
      paragraph(
        "OpenClaw 的 Gateway 可以连接聊天渠道和助手。Claude Code 可以读取代码、编辑文件并执行检查。下面的模拟记录里只有 books.csv 这一个练习文件，不必连接真实聊天账号。",
        "An OpenClaw Gateway can connect chat channels with an assistant. Claude Code can inspect code, edit files and run checks. This paper exercise uses a fictional books.csv and needs no live messaging account.",
      ) +
      code("request-17  received  1\nrequest-17  books.csv  12 → 14\nrequest-17  replies   1") +
      table(t("一次添加应多一行","Expect one new row per addition"),[t("收到","Inputs"),t("新增行","New rows"),t("先查哪里","Check first")],[
        ["2","2",t("重发和重复处理","Retries and repeat handling")],
        ["1","2",t("写入函数","Write function")],
        ["1","1",t("没收到回执时查回复去向","Reply route if no reply arrives")],
      ]) +
      paragraph(
        "示例里同一个请求只收到一次，文件从 12 行变成 14 行。先用临时文件定位多写的那一行。若改用两个不同请求编号分别添加两本书，正确结果恰好是 14 行。修复时别把第二次有效添加丢了。",
        "One request arrived and the file grew from 12 rows to 14. Check the extra write on a copy. Now try a control with two distinct requests for two books. Here 14 rows is correct. A fix must preserve the second valid addition.",
      ),
      [
        [t("OpenClaw 网关与渠道","OpenClaw Gateway and channels"),"https://docs.openclaw.ai/"],
        [t("Claude Code 能力概览","Claude Code overview"),"https://code.claude.com/docs/en/overview"],
      ],
    );
  }
  return null;
}
