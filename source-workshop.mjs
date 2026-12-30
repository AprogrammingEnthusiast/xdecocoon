import { digest } from "./publishing.mjs";

// Review only the matching author and source title. A replacement or
// retitled article keeps its own byline but loses this interpretation.
const reviewed = new Map([
  ["2135763894199050439", "8c21c6dc9c416b4e234b"],
  ["2074744543170469894", "056cc3c3a2c0b8478e42"],
  ["2135043503075835908", "59d46f7de4eea369b184"],
]);

export function workshop(a, t) {
  const expected = reviewed.get(a.id);
  if (
    !expected ||
    digest(a.handle.toLowerCase() + "\n" + a.title).slice(0, 20) !== expected
  )
    return null;
  if (a.id === "2135763894199050439")
    return {
      lead: t(
        "Google 的 70 条 AI 技巧里，查表格出处看第 4 条，整理会议记录看第 8 条，用自有材料出题看第 20 条。下面有三份可复制的提示词和核对方法。",
        "In Google’s 70 tips for 2026, start at #4 for spreadsheet sources, #8 for meeting notes or #20 for a study quiz. Try three original prompts with answer checks.",
      ),
      heading: t(
        "从 70 条技巧中挑一个任务试试",
        "Three prompts to try with Google’s 2026 AI tips",
      ),
      intro: t(
        "下面的练习由 X破茧编写，编号对应 Google 原文。先用虚构材料测试，尤其留意助手有没有补上你没提供的信息。",
        "The numbers point to Google’s article. These practice prompts are by xdeCocoon. Use the fictional inputs first and check for details the assistant invented.",
      ),
      questions: [
        [
          t(
            "第 4 条 · 表格里的数字从哪里来？",
            "Tip 4 · Check a spreadsheet claim",
          ),
          t(
            "公告 A 说活动有 80 个名额。签到表 B 记录了 62 人到场。请列出指标、数值、出处三列。没有证据的内容标为未知。",
            "Notice A lists 80 seats. Sign-in sheet B lists 62 attendees. Create three columns for metric, value and source. Mark unsupported information unknown.",
          ),
          t(
            "80 是容量，62 是到场人数。不能从两者推出报名人数。",
            "Capacity is 80 and attendance is 62. Neither source gives the number of registrations.",
          ),
        ],
        [
          t(
            "第 8 条 · 会议决定和建议怎样区分？",
            "Tip 8 · Separate a decision from a suggestion",
          ),
          t(
            "会议笔记：林说周五可以发布。团队决定先让周做一次测试，测试后再选日期。把已定事项、负责人和未定事项分开列出。",
            "Meeting notes. Lin suggests a Friday launch. The team agrees that Jo will test first and a date will be chosen afterward. List decisions, owners and unresolved items separately.",
          ),
          t(
            "已确定的是测试及负责人。周五只是建议，不能列成截止日。",
            "The test and its owner are confirmed. Friday is a suggestion and should stay out of the deadline column.",
          ),
        ],
        [
          t(
            "第 20 条 · 用一份材料自测",
            "Tip 20 · Quiz yourself on one source",
          ),
          t(
            "材料只有一句话：一篇文章从 20 次收藏变成 23 次。请出一道有关净变化的选择题，等我回答后再解释每个选项。",
            "Use only this fact. An article went from 20 bookmarks to 23. Ask one multiple-choice question about net change. Wait for my answer before explaining each option.",
          ),
          t(
            "净增是 3。两次总数无法确定期间有几个人新收藏、几个人取消。",
            "Net change is +3. The totals do not reveal how many people added or removed a bookmark.",
          ),
        ],
      ],
      references: [
        [
          "https://blog.google/innovation-and-ai/technology/ai/google-ai-tips-2026/",
          t(
            "Google 官方网页版 · 完整 70 条",
            "Google’s original web edition · All 70 tips",
          ),
        ],
      ],
      next: [
        "guides/how-to-use-claude-code/",
        t("用 CSV 验证一次真实计算", "Try a four-row CSV exercise"),
      ],
      download: true,
    };
  if (a.id === "2074744543170469894")
    return {
      lead: t(
        "Adrian Punk 的 GitHub 入门教程从建仓库讲到协作。第六节讲本地操作，第八节讲协作。只想试一次提交，可以用下方的浏览器练习。",
        "Adrian Punk’s GitHub tutorial covers a first repository, Git commits and pull requests. Try one README edit in your browser before installing Git.",
      ),
      heading: t(
        "第一次用 GitHub，怎么确认改动到了哪里？",
        "Your first GitHub edit, without installing Git",
      ),
      intro: t(
        "用自己的练习仓库，创建时勾选添加 README。下面只在 GitHub 网页操作。每完成一步，先说出队友在哪个分支能看到变化，再展开核对。",
        "Create a practice repository of your own with a README. Use GitHub in your browser for this exercise. At each step, predict where a teammate with access would see the change.",
      ),
      questions: [
        [
          t(
            "1 · 切换分支后，首页会变吗？",
            "1 · Does creating a branch change the homepage?",
          ),
          t(
            "从默认分支创建一个名为 readme-demo 的分支。打开 README，点编辑，增加一行「每周读一篇文章」。先不要提交。",
            "Create readme-demo from your default branch. Edit the README and add the line “Read one article each week.” Leave the edit uncommitted for now.",
          ),
          t(
            "新分支刚创建时与原分支指向同一份内容。编辑器里的文字要提交后才会出现在仓库的文件中。",
            "Both branches initially point to the same content. The text in your editor has not yet become a change in the repository.",
          ),
        ],
        [
          t(
            "2 · 提交后为什么还是旧版？",
            "2 · Why does the old README still appear?",
          ),
          t(
            "把刚才的一行提交到 readme-demo，记下提交说明。打开默认分支，再切回 readme-demo。",
            "Commit that line to readme-demo and note the commit message. Compare the default branch with readme-demo in the branch menu.",
          ),
          t(
            "此时新行只在 readme-demo 上。网页端提交已经写在 GitHub 上。本地使用 Git 时，还要把本地分支推送到远端。",
            "Only readme-demo contains the new line. A web commit is already on GitHub. A commit made locally with Git still needs to be pushed to reach the remote.",
          ),
        ],
        [
          t(
            "3 · 怎样发起一次只改一行的审阅？",
            "3 · What should a one-line pull request show?",
          ),
          t(
            "新建拉取请求。目标分支选默认分支，比较分支选 readme-demo。打开文件差异，检查是否只有预期的一行新增。",
            "Open a pull request with the default branch as base and readme-demo as compare. Look at the files changed and find the single added line.",
          ),
          t(
            "若差异为空，先核对分支方向和提交记录。拉取请求让人审阅差异，合并后默认分支才会包含新行。练习可以停在审阅这一步。",
            "If the diff is empty, check the branch names and commit history. Opening the review leaves the base unchanged until merge. You can stop at the review step.",
          ),
        ],
      ],
      references: [
        [
          "https://docs.github.com/en/get-started/using-github/hello-world",
          t("GitHub 官方 Hello World 教程", "GitHub’s Hello World tutorial"),
        ],
      ],
      next: [
        "guides/git-vs-github/",
        t("在本地验证 commit 和 push", "Compare commit and push locally"),
      ],
    };
  return {
    lead: t(
      "Deniz Sancar 分享了八种使用 Claude 的业务尝试。第一笔订单、多个项目的累计收入和已有业务的业绩如何区分？下文对照原帖中的三个例子。",
      "Deniz Sancar reports eight ways he used Claude in business. Compare a first sale, revenue over a period and results from a company he already ran.",
    ),
    heading: t(
      "这八段经历里，哪些数字可以比较？",
      "How to check the claims in the eight examples",
    ),
    intro: t(
      "以下数字均为作者自述，本站没有独立核实。读原帖时先记下统计区间、交付内容、成本和原有业务。缺少的项目先留空。",
      "The figures are the author’s own reports and have not been independently verified. Look for the time period, deliverable, costs and business history. Leave missing fields blank.",
    ),
    questions: [
      [
        t("第一笔订单和月收入", "One sale or a monthly figure?"),
        t(
          "作者提到 $97 时，卖出了几件东西？这是几笔订单？",
          "When the author mentions $97, how many items and orders does that cover?",
        ),
        t(
          "作者把三份代码打包卖出，记录的是首单价格。没有给出持续的成交频率，因此不能直接换算成月收入。",
          "He describes one bundle of three pieces of code in his first sale. There is no repeat order rate to support a monthly estimate.",
        ),
      ],
      [
        t("时间区间和金额下限", "Which time period does the number cover?"),
        t(
          "对照应用业务的小标题和文末回顾，两处数字能不能相加？",
          "Compare the apps section with the recap. Can you add the two amounts?",
        ),
        t(
          "两处都在讲从六月开始的同一项业务，标题采用较低的概数，回顾给出更高的下限。相加会把同一段收入重复统计。",
          "Both describe the same activity since June. The recap states a larger minimum than the heading does. Adding them would count the same business twice.",
        ),
      ],
      [
        t("原有业务和新工具的贡献", "What changed after introducing Claude?"),
        t(
          "软件业务在作者开始用 Claude 前是否已经运营？要衡量新工具的贡献还缺什么？",
          "Was the software company already running before the author adopted Claude? What evidence would isolate the effect of the tool?",
        ),
        t(
          "原帖明确提到业务原本就存在。要比较变化，至少需要同等时间内的订单、交付工时、支出及客户来源。现有数字不能把全部收入归因于 Claude。",
          "The author says the business already existed. A comparison would need orders, delivery hours, costs and customer sources over comparable periods. The figures cannot attribute all revenue to Claude.",
        ),
      ],
    ],
    references: [],
    next: [
      "guides/how-to-make-money-with-claude/",
      t("用一个虚构订单拆分交付成本", "Work through a sample delivery budget"),
    ],
  };
}

export function promptSheet(card) {
  return (
    [
      "# " + card.heading,
      card.intro,
      ...card.questions.flatMap(([heading, ask, answer]) => [
        "## " + heading,
        ask,
        answer,
      ]),
      ...card.references.map(([url, title]) => "[" + title + "](" + url + ")"),
    ].join("\n\n") + "\n"
  );
}

export function renderWorkshop(card, { t, e, sectionLink, site }) {
  const prompts = card.questions
    .map(
      ([heading, ask, answer]) =>
        `<h3>${e(heading)}</h3><p>${e(ask)}</p>
     <details class="answer"><summary>${t("展开核对", "Check your answer")}</summary><p>${e(answer)}</p></details>`,
    )
    .join("");
  const more = card.references
    .map(([url, label]) => `<a href="${url}">${e(label)} ↗</a>`)
    .join(" ");
  const file = "data/three-prompts-2026." + t("zh", "en") + ".md";
  return `<section id="workshop" class="practice">
    <div class="eyebrow">${t("X破茧 · 阅读练习", "Reading exercise by xdeCocoon")}</div>
    <h2>${e(card.heading)}</h2><p>${e(card.intro)}</p>${prompts}
    <nav class="buttons">${more}
      ${card.download ? `<a href="${site + file}" download>${t("下载三份练习 · Markdown", "Download three prompts · Markdown")}</a>` : ""}
      ${sectionLink(...card.next)}
    </nav>
  </section>`;
}
