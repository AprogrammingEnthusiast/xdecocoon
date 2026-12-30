import { ageCSV } from "./age-study.mjs";

export function declines(rows) {
  const result = {
    ever: 0,
    recovered: 0,
    up: 0,
    same: 0,
    down: 0,
    downMoreViews: 0,
  };
  for (const { counts, views } of rows) {
    const lower = counts.some((value, i) => i > 0 && value < counts[i - 1]);
    const change = counts.at(-1) - counts[0];
    if (lower) result.ever++;
    if (lower && change > 0) result.recovered++;
    if (change > 0) result.up++;
    else if (change === 0) result.same++;
    else {
      result.down++;
      if (views.at(-1) > views[0]) result.downMoreViews++;
    }
  }
  return result;
}

export const lessonCSV = "data/reading-practice.csv";
const examples = (rows) =>
  [2, 4, 7, 10].map((id) => rows.find((r) => r.id === id));
export function startingFile(rows) {
  return (
    [
      "entry,before,after",
      ...examples(rows).map((r) =>
        [r.id, r.counts[0], r.counts.at(-1)].join(","),
      ),
    ].join("\r\n") + "\r\n"
  );
}

export function lessons(t) {
  return [
    {
      path: "guides/are-twitter-bookmarks-private/",
      category: t("隐私和数据", "Privacy and data"),
      title: t(
        "在 X（Twitter）收藏帖子，作者能看到我吗？",
        "Can people see your bookmarks on Twitter (X)?",
      ),
      prompt: t(
        "从同一篇文章两次少了 13 个收藏说起",
        "What can a drop of 13 bookmarks tell you?",
      ),
      answer: t(
        "只有你能在自己的 X 账号中查看书签。作者可以看到帖子的收藏总数，看不到收藏者名单。",
        "Only you can see your X Bookmarks in your account. The author can see a public count. X does not show them a list of the people who saved the post.",
      ),
    },
    {
      path: "guides/how-to-use-claude-code/",
      topic: "软件开发",
      category: t("第一个项目", "First project"),
      title: t(
        "Claude Code 入门教程，第一次用它处理 CSV",
        "How to use Claude Code for your first CSV project",
      ),
      prompt: t(
        "用四行数据验证它有没有算对",
        "Check the result against four real rows",
      ),
      answer: t(
        "先在独立目录里放一份公开的小样本。让 Claude Code 解释数据、生成一张新表，再手算两行，检查它能否区分减少和缺失。",
        "Start Claude Code in a practice folder with one public CSV. Ask it to explain the columns, write a separate report and distinguish a negative change from a missing value.",
      ),
    },
  ];
}

export function publishLessons({
  t,
  e,
  num,
  lang,
  live,
  liveHome = live,
  site,
  base,
  page,
  hero,
  crumbFor,
  sectionLink,
  age,
  publisher,
  homeImage,
}) {
  const pages = lessons(t),
    five = site + ageCSV;
  const xBookmarks = "https://help.x.com/en/using-x/bookmarks",
    xCounts = "https://help.x.com/en/using-x/bookmark-counts",
    install = "https://code.claude.com/docs/en/quickstart",
    permissions = "https://code.claude.com/docs/en/permissions";
  const anchor = (url, label) => `<a href="${e(url)}">${e(label)}</a>`;
  const part = (heading, body) =>
    `<section class="reading practice"><h2>${e(heading)}</h2>${body}</section>`;
  const paragraph = (zh, en) => `<p>${e(t(zh, en))}</p>`;
  const exports = (...links) => `<nav class="callout">${links.join(" ")}</nav>`;
  function table(caption, columns, rows) {
    return `<div class="scroll-table" role="region" aria-label="${e(caption)}" tabindex="0"><table><caption>${e(caption)}</caption><thead><tr>${columns.map((v) => `<th scope="col">${e(v)}</th>`).join("")}</tr></thead><tbody>${rows.map(([first, ...cells]) => `<tr><th scope="row">${e(first)}</th>${cells.map((v) => `<td>${e(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function publish(g, body, sources) {
    const url = base + g.path,
      date = "2026-12-29";
    const copy =
      crumbFor(g.category, "guides/") +
      `<article class="reading-guide">${hero(t("X破茧", "xdeCocoon") + " · " + g.category, g.title, g.answer)}
      <div class="guide-credit">${sectionLink("guides/", t("专题导读", "Reading guides"))} · xdeCocoon · <time datetime="${date}">${date}</time></div>
      ${body}</article>`;
    page(
      g.path,
      g.title + " | " + t("X破茧", "xdeCocoon"),
      g.answer,
      copy,
      {
        "@type": "WebPage",
        mainEntity: {
          "@type": "Article",
          "@id": url + "#guide",
          headline: g.title,
          description: g.answer,
          author: publisher,
          mainEntityOfPage: { "@id": url + "#webpage" },
          datePublished: date,
          inLanguage: lang,
          image: homeImage,
          publisher: { "@id": publisher["@id"] },
          isAccessibleForFree: true,
          isBasedOn: sources.map((url) => ({ "@type": "CreativeWork", url })),
        },
      },
      null,
      g.title,
    );
  }
  const stats = declines(age.rows);
  const example = age.rows.find((r) => r.id === 10);
  const signed = (n) => (n > 0 ? "+" + num(n) : num(n));
  const privacy =
    exports(
      anchor(xBookmarks, t("X 官方书签说明", "Bookmarks on X")),
      anchor(xCounts, t("谁能看到收藏数", "Who sees bookmark counts")),
    ) +
    part(
      t("在哪里找回收藏的文章？", "Which saved list are you looking for?"),
      `<p><strong>${t("在 X 上保存过。", "Saved it on X?")}</strong> ${t("打开该账号的「书签」。想取消某一条，打开那条帖子，用书签按钮取消即可。", "Open Bookmarks in that account. To remove one item, open the post and use its bookmark control.")}</p>
      <p><strong>${t("在 X破茧保存过。", "Saved it on xdeCocoon?")}</strong> ${anchor(liveHome, t("登录主站", "Sign in to xdeCocoon"))}${t("，选择「我的收藏」。这是单独保存的阅读列表。", " and open My bookmarks. This is a separate reading list.")}</p>
      <p><strong>${t("没收藏，只记得标题。", "Never saved it?")}</strong> ${sectionLink("tools/x-advanced-search/", t("按标题、作者或日期查找", "Search by title, author or date"))}${t("。本站只收录公开长文，无法读取你的 X 书签。", " in the public archive. The search has no access to your X Bookmarks.")}</p>
      <p>${t("想主动分享时，", "To share specific articles, ")}${anchor(live + "reading-lists/", t("自行挑选公开长文生成书单", "build a reading list"))}${t("。任何拿到书单链接的人都能看到你选的内容，链接不含你的私人收藏夹。", ". Anyone with that link can see the selections. The link omits your private library.")}</p>`,
    ) +
    part(
      t(
        "收藏少了 13 次，能确定有 13 个人取消吗？",
        "If the count fell by 13, did 13 people remove the post?",
      ),
      paragraph(
        "仅凭两次读数无法确定。下面这篇长文有两次各减少 13 个收藏，最后一次却比最初多 30。",
        "Two counts cannot tell you that. This article lost 13 bookmarks twice, yet ended the five-day observation period up 30.",
      ) +
        table(
          t(
            "编号 10 · 2026 年 12 月，北京时间",
            "Entry 10 · December 2026, UTC+8",
          ),
          [t("日期", "Day"), t("收藏数", "Bookmarks"), t("净变化", "Change")],
          example.counts.map((v, i) => [
            i + 25,
            num(v),
            i ? signed(v - example.counts[i - 1]) : "—",
          ]),
        ) +
        paragraph(
          "即使假设全部变化都来自读者操作，取消 13 次、没有新增，和取消 20 次、新增 7 次，都会得到同样的结果。这两种情形仅供举例。公开数字无法确定变化原因，也无法告诉我们谁读完了文章。",
          "Even in a simplified example, 13 removals and no additions would give the same result as 20 removals and seven additions. Both scenarios are hypothetical. Totals alone cannot establish the cause or tell you who read the article.",
        ),
    ) +
    part(
      t("有多少文章的收藏数下降过？", "How often did a bookmark count drop?"),
      paragraph(
        `我们跟踪了同一批 478 篇 X 长文，比较四个相邻的采样区间。${stats.ever} 篇至少有一次下降，其中 ${stats.recovered} 篇到最后仍有净增长。`,
        `We followed 478 X Articles across four consecutive intervals. ${stats.ever} had at least one drop. Of those, ${stats.recovered} still finished above their starting count.`,
      ) +
        paragraph(
          `只比较首尾两次读数，${stats.up} 篇增加、${stats.same} 篇持平、${stats.down} 篇减少。收藏减少的文章中，${stats.downMoreViews} 篇曝光量同期增加。`,
          `From the first reading to the last, ${stats.up} rose, ${stats.same} were unchanged and ${stats.down} fell. In that last group, views rose for ${stats.downMoreViews} posts.`,
        ) +
        `<p>${anchor(five, t("下载 478 行数据", "Download all 478 rows"))}${t("。在 O2 输入下面的公式，向下填充到 O479，筛选 TRUE，再数一数其中 N 列大于 0 的行。", ". In cell O2 enter the formula below, fill down through O479 and filter for TRUE. Count the remaining rows with a positive value in column N.")}</p><pre><code>=MIN(E2-D2,F2-E2,G2-F2,H2-G2)&lt;0</code></pre>` +
        paragraph(
          "数字来自 X破茧经 FxEmbed 读取的公开数据。采样间隔不一定正好是 24 小时，样本偏向高曝光、高收藏长文，无法推算单个读者取消收藏的概率。",
          "These public readings come via FxEmbed. Intervals vary in length. The collection favors widely viewed and frequently saved long-form posts. The results cannot predict an individual reader’s behavior.",
        ),
    ) +
    exports(
      sectionLink("method/", t("收录规则", "Selection rules")),
      sectionLink("trends/", t("近期变化", "Daily changes")),
      anchor(
        live + "tools/engagement-rate-calculator/",
        t("对比收藏率", "Compare bookmark rates"),
      ),
    );
  publish(pages[0], privacy, [xBookmarks, xCounts, five]);

  const prompt = t(
    "先阅读 reading-practice.csv，解释每列含义，暂时不要修改文件。",
    "Read reading-practice.csv, explain each column and wait before changing any files.",
  );
  const task = t(
    "新建 report.csv，保留 entry 并增加 net 列，net 等于 after 减 before。按 net 数值降序排列。遇到空值或非整数时先指出行号并停止。不要修改源文件，不要安装依赖。",
    "Create report.csv with entry and net. Subtract before from after and sort by numeric net, largest first. If a value is blank or non-integral, report its row and stop. Leave the input unchanged and install no dependencies.",
  );
  const lesson =
    part(
      t("1. 准备一个独立的练习目录", "1. Set up a practice folder"),
      `<p>${t("从", "Follow the ")}${anchor(install, t("Claude Code 官方快速入门", "official Claude Code quickstart"))}${t("选择适合你系统的安装方式。使用 Claude Code 需要符合条件的账号或服务访问权限，可能消耗用量。只想做这道练习也可以直接用表格计算。", " for your operating system. Claude Code requires eligible access and may use billable quota. You can also work through this exercise in a spreadsheet.")}</p>` +
        paragraph(
          "打开新终端，运行 claude --version。看到版本号后，新建空文件夹 reading-lab，只把下面的 CSV 放进去。打开该文件夹的终端，确认路径后运行 claude，按提示登录。",
          "Open a fresh terminal and run claude --version. Once it prints a version, make an empty folder named reading-lab. Save only the CSV below inside it. Open a terminal in that folder, confirm the path, run claude and follow the sign-in prompts.",
        ) +
        `<a class="cta" href="${site + lessonCSV}" download="reading-practice.csv">${t("下载四行练习数据", "Download the four-row CSV")}</a><pre><code>${e(startingFile(age.rows).trim())}</code></pre>
    <p>${t("选自", "Taken from the ")}${anchor(five, t("五日公开样本", "five-day public sample"))}${t("，before 和 after 为 2026 年 12 月 25 日和 29 日的收藏读数。", ". The before and after columns are bookmark readings from December 25 and 29, 2026.")}</p>`,
    ) +
    part(
      t(
        "2. 先看解释，再允许写入",
        "2. Read the explanation before approving a change",
      ),
      `<pre><code>${e(prompt)}</code></pre>` +
        paragraph(
          "确认它把 entry 解释为编号，把另两列解释为两个时间点的累计读数。先写下你认为增长最多的编号，再发下一条。",
          "Check that entry is treated as an identifier and that the other two columns are cumulative counts. Predict which row gained the most before sending the next instruction.",
        ) +
        `<pre><code>${e(task)}</code></pre><p>${t("请核对当前", "Review the active ")}${anchor(permissions, t("权限设置", "permission settings"))}${t("。这道题只需要读取一份文件并创建另一份文件。若要求安装软件或访问其他目录，先停下来检查。", ". This exercise needs one input and one new file. Pause if a proposed action would install software or reach outside that folder.")}</p>`,
    ) +
    part(
      t(
        "3. 对照答案，故意留一个空值",
        "3. Check the output and try a missing value",
      ),
      table(
        t(
          "手算参考答案，并非模型跑分",
          "Expected output calculated from the source rows",
        ),
        ["entry", "after − before", "net"],
        examples(age.rows)
          .sort(
            (a, b) => b.counts[4] - b.counts[0] - (a.counts[4] - a.counts[0]),
          )
          .map((r) => [
            r.id,
            num(r.counts[4]) + " − " + num(r.counts[0]),
            signed(r.counts[4] - r.counts[0]),
          ]),
      ) +
        paragraph(
          "第 2 号长文的期末收藏最多，第 7 号的净增最多。若结果把第 2 号排第一，检查排序是否误用了 after。若第 4 号是正数，检查有没有取绝对值。",
          "Entry 2 has the highest ending total. Entry 7 gained the most. If entry 2 leads the report, check whether the sort used after. If entry 4 is positive, check whether the calculation took an absolute value.",
        ) +
        paragraph(
          "另存一份副本，删除编号 4 的 after 数字，保留逗号。要求先检查这份副本。它应指出第 3 行缺值，并在写入前停下。把缺失当零会凭空产生一次 117,432 的下降。",
          "Save a copy and erase the after value for entry 4, keeping the comma. Ask Claude to check that copy first. It should flag line 3 and stop before writing. Treating the blank as zero would invent a decline of 117,432.",
        ),
    ) +
    exports(
      anchor(
        live + "reading-lists/claude-code/",
        t("Claude Code 实战书单", "Claude Code reading list"),
      ),
      sectionLink(
        "guides/claude-code-best-practices/",
        t("项目验收测试", "Project tests"),
      ),
      sectionLink(
        "guides/claude-code-skills/",
        t("把重复任务写成技能", "Write a skill"),
      ),
    );
  publish(pages[1], lesson, [install, permissions, five]);
}
