// Fixed inputs are checked against the versioned download in guide-examples.test.mjs.
// The exercises work as plain HTML. No user answer or interaction is sent anywhere.
export function feedbackExample(slug, helpers) {
  const { t, e, site, sources = [], xurl, paragraph, code, table, section } = helpers;
  const reveal = (zh, en, body) =>
    '<details class="answer"><summary>' + e(t(zh, en)) + '</summary>' + body + '</details>';
  if (slug === "learning-by-doing") {
    const columns = [t("样本编号", "Entry"), t("期初", "Start"), t("期末", "End")];
    return section(
      t("两轮练习", "Two rounds"),
      t("总量领先，增长也领先吗？", "Does the largest total also mean the largest gain?"),
      paragraph(
        "以下是 X破茧固定样本中四篇文章的真实读数。编号对应下载表的 entry 列。每次比较只看表中两篇文章，日期按北京时间计算。",
        "These observations come from four X Articles in our fixed sample. Match the entry numbers to the CSV. Compare only the two rows in each round. Dates use UTC+8.",
      ) +
      table(t("第一轮 · 2026 年 12 月 25 日到 26 日的收藏数", "Round 1 · Bookmarks, Dec 25 to 26, 2026"), columns, [
        ["11", "83,410", "83,391"], ["12", "78,575", "80,131"],
      ]) +
      reveal("第一轮答案 · 核对净变化", "Round 1 answer · Check the change",
        paragraph(
          "12 号净增 1,556 次，算式是 80,131 − 78,575。11 号净减 19 次，期末总量仍更高。可以写成「12 月 25 日至 26 日，12 号文章净增 1,556 次收藏，总量仍落后于 11 号」。",
          "Entry 12 gained 1,556 bookmarks (80,131 − 78,575). Entry 11 lost 19 and still had the higher total. One possible headline is “Dec 25–26, entry 12 gains 1,556 bookmarks but trails entry 11 in total saves.”",
        )) +
      table(t("第二轮 · 2026 年 12 月 28 日到 29 日的收藏数", "Round 2 · Bookmarks, Dec 28 to 29, 2026"), columns, [
        ["10", "87,256", "87,243"], ["13", "78,840", "78,840"],
      ]) +
      reveal("第二轮答案 · 持平也能领先吗？", "Round 2 answer · Can a flat result finish ahead?",
        paragraph(
          "13 号净变化为 0，10 号为 −13。可以写「12 月 28 日至 29 日，13 号收藏持平，10 号减少 13 次」。两个时点的总数无法告诉我们中间有多少次收藏或取消收藏。",
          "Entry 13 finished ahead on net change, zero versus −13. Try “Dec 28–29, entry 13 holds steady as entry 10 loses 13 bookmarks.” Two readings cannot reveal how many people saved or removed a bookmark in between.",
        )) +
      paragraph(
        "Ericsson 和 Harwell 在 2019 年的论文中区分了自主设定目标的练习和经过指导者针对个人设计的刻意练习。上面的题目由本站编写，论文没有测试这些题的学习效果。",
        "Ericsson and Harwell distinguish self-directed, purposeful practice from individualized work designed by a qualified teacher. We wrote the exercises above. The paper did not test these exercises.",
      ),
      [
        [t("固定样本 CSV · 第 10 至 13 号", "Fixed sample CSV · entries 10–13"), site + "data/2026-12-25-to-29-age.csv", "DigitalDocument"],
        ["Ericsson & Harwell (2019)", "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.02396/full", "ScholarlyArticle"],
      ],
    );
  }

  if (slug === "claude-code-best-practices") {
    return section(
      t("运行测试", "Run the tests"),
      t("在两个文件里复现并修正排序", "Reproduce the ranking bug in two files"),
      paragraph(
        "使用 Node.js 22，在空目录里保存下面两个文件即可复现，无需安装依赖或登录 Claude。先保留文件里的错误。第一个文件名为 rank.mjs。",
        "Use Node.js 22 in an empty directory. You can run the example without dependencies or a Claude account. Save the first file as rank.mjs and keep the bug for the first run.",
      ) +
      code([
        "export function bySaves(rows) {",
        "  return rows.sort((a, b) =>",
        "    b.saves.localeCompare(a.saves))",
        "}",
      ].join("\n")) +
      paragraph("第二个文件名为 rank.test.mjs。", "Save the second file as rank.test.mjs.") +
      code([
        'import test from "node:test"',
        'import assert from "node:assert/strict"',
        'import { bySaves } from "./rank.mjs"',
        '',
        'const rows = values => values.map((saves, i) => ({',
        '  id: String(i), saves',
        '}))',
        'const ids = list => list.map(row => row.id)',
        '',
        'test("numeric order", () => {',
        '  const input = rows(["9", "100", "80"])',
        '  assert.deepEqual(ids(bySaves(input)), ["1", "2", "0"])',
        '})',
        'test("keep ties", () => {',
        '  const input = rows(["42", "42", "57"])',
        '  assert.deepEqual(ids(bySaves(input)), ["2", "0", "1"])',
        '})',
        'test("keep input", () => {',
        '  const input = rows(["2", "5"])',
        '  bySaves(input)',
        '  assert.deepEqual(ids(input), ["0", "1"])',
        '})',
      ].join("\n")) +
      code("node --test rank.test.mjs") +
      reveal("查看参考修复和实测结果", "Show the fix and test results",
        paragraph(
          "先复制数组，再按数值降序比较。相等的两项比较结果为 0。用下面的函数替换 rank.mjs 中的实现，再运行同一条命令。",
          "Copy the array, then compare counts numerically in descending order. Equal counts compare as zero. Replace the function in rank.mjs and rerun the same command.",
        ) +
        code([
          "export function bySaves(rows) {",
          "  return [...rows].sort((a, b) =>",
          "    Number(b.saves) - Number(a.saves))",
          "}",
        ].join("\n")) +
        table(t("本站在 Node.js 22 的运行结果", "Our run on Node.js 22"), [t("断言", "Test"), t("修复前", "Before"), t("修复后", "After")], [
          [t("数值顺序", "Order"), t("失败", "Fail"), t("通过", "Pass")],
          [t("同分顺序", "Ties"), t("通过", "Pass"), t("通过", "Pass")],
          [t("保留输入", "Input"), t("失败", "Fail"), t("通过", "Pass")],
        ])) +
      paragraph(
        "这里验证的是两份程序的行为。例子和参考修复由本站编写，没有运行 Claude Code 或评测模型。实际项目还应单独规定无效输入怎样处理。",
        "We ran the code before and after our own fix. This exercise tests program behavior. We did not run Claude Code or measure model performance. Real projects also need a policy for invalid inputs.",
      ),
      [
        ["Claude Code · Best practices", "https://code.claude.com/docs/en/best-practices"],
        ["Claude Code · CLAUDE.md", "https://code.claude.com/docs/en/memory"],
      ],
    );
  }

  if (slug === "how-to-make-money-with-claude") {
    const ref = sources.find(({article}) => article.id === "2028111088449896826");
    if (!ref) return null;
    return section(
      t("核对计划", "Check a projection"),
      t("Claude 记忆迁移计划里的每月 12 万美元是怎么算的？", "How does a Claude migration plan reach $120,000 a month?"),
      paragraph(
        "在 @ideabrowser 的方案里，第 4 至 6 个月每月有三项收入。下表按作者给出的数量和金额还原每项单价。币种为美元。",
        "The plan by @ideabrowser models three monthly revenue streams for months 4–6. The table reconstructs unit prices from the author’s volumes and projections. All amounts are in US dollars.",
      ) +
      table(t("按单月计算的假设收入", "Projected revenue for one month"), [t("服务", "Work"), t("数量", "Units"), t("单价", "Price"), t("合计", "Total")], [
        [t("培训", "Classes"), "10", "5,000", "50,000"],
        [t("文档", "Docs"), "8", "5,000", "40,000"],
        [t("软件", "Software"), "3", "10,000", "30,000"],
      ]) +
      reveal("如果只办了 6 场培训呢？", "What if only six workshops sell?",
        paragraph(
          "另外两项保持不变，培训收入从 5 万美元降到 3 万美元，单月总额降至 10 万美元。再问一个实际问题。举办培训的同一个人，每周还剩多少时间维护 11 份服务合同？",
          "Keeping the other two rows fixed, workshop revenue falls from $50,000 to $30,000 and the total falls to $100,000. How much time would a solo operator have left to service 11 contracts?",
        )) +
      paragraph(
        "培训按场次计，另两项按月计。有的客户可能购买多项服务，无法据此推断独立客户数。原文提供了商业设想，未提供这些收入的到账凭证、成本或利润记录。",
        "Workshops are counted per event. The other rows are monthly agreements. Clients may overlap, so the table cannot establish a unique customer count. The article offers a proposal without receipts, costs or a profit statement.",
      ),
      [[t("@ideabrowser 的 X 原文", "Original X Article by @ideabrowser"), xurl(ref.article), "CreativeWork"]],
    );
  }
  return null;
}
