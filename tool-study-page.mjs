import { toolCSV } from "./tool-study.mjs";
import { fixedCSV, ratesPath } from "./rates.mjs";

export function comparisonBlocks({ study, site, url, t, e, sectionLink, publisher, figure }) {
  const docs = [
    ["Codex · AGENTS.md", "https://learn.chatgpt.com/docs/agent-configuration/agents-md"],
    ["Claude Code · AGENTS.md", "https://code.claude.com/docs/en/memory#agents-md"],
    [t("Codex 工作树", "Codex worktrees"), "https://learn.chatgpt.com/docs/environments/git-worktrees"],
    [t("Claude Code 工作树", "Claude Code worktrees"), "https://code.claude.com/docs/en/common-workflows#run-parallel-sessions-with-worktrees"],
  ];
  const ref = i => `<a href="${docs[i][1]}">${e(docs[i][0])} ↗</a>`;
  const setup = `<section class="reading tool-setup">
    <h2>${t("项目里已经有 AGENTS.md，两个工具都会读吗？", "Will both tools read an existing AGENTS.md?")}</h2>
    <p>${t("Codex 会沿着项目根目录到当前工作目录查找指令。若同一目录还有 AGENTS.override.md，优先使用该文件。", "Codex looks for instructions from the project root down to the working directory. An AGENTS.override.md file takes priority over AGENTS.md in the same directory.")} ${ref(0)}</p>
    <p>${t("Claude Code 从 2.1.277 起支持直接读取 AGENTS.md。默认情况下，如果当前目录或上级目录已有适用的 CLAUDE.md 或 CLAUDE.local.md，Claude Code 通常会优先读这些文件。项目设置、显式导入和会话类型都会影响结果。", "Claude Code supports AGENTS.md directly from v2.1.277. By default, an applicable CLAUDE.md or CLAUDE.local.md in the working directory or above usually takes precedence. Imports, project settings and session type can change this behavior.")} ${ref(1)}</p>
    <p>${t("两边开工前，先让它们复述项目要求的测试命令。答案不一致时，先检查读取了哪些文件。已有 Codex 项目的读者可以从应用内工作树开始，习惯终端的 Claude Code 用户可以用 --worktree 分开改动。", "Ask each tool to identify the required test command and the file it came from. Resolve any discrepancy before comparing patches. Codex app users can start a worktree in the app. Claude Code terminal users can start one with --worktree.")} ${ref(2)} · ${ref(3)}</p>
  </section>`;
  const exercise = `<div class="example-input">
    <p>${t("输入示例，使用虚构编号", "Sample paths with fictional IDs")}</p>
    <pre><code>/a/status/9007199254740992
/a/status/9007199254740992?s=20
/b/status/9007199254740993</code></pre>
    <p>${t("预期顺序", "Expected order")}</p>
    <code>9007199254740992 → 9007199254740993</code></div>`;

  const {base, date, rows, groups} = study;
  const [c, x, both] = groups;
  const heading = t("为什么两种收藏排名会反过来？", "Why do the bookmark rankings reverse?");
  const description = t(
    `${date} 的 ${base} 篇 X 长文中，${rows.length} 篇原题出现了 Claude Code 或 Codex。按累计收藏中位数，只提 Claude Code 的一组更高。换成每千次曝光的收藏中位数，只提 Codex 的一组更高。`,
    `Of ${base} X Articles sampled on ${date}, ${rows.length} named Claude Code or Codex in the title. Posts naming only Claude Code had the higher median bookmark count. Posts naming only Codex had the higher median per 1,000 views.`
  );
  const cols = [
    t("原题提及", "Title mentions"), t("篇数", "Posts"), t("作者数", "Authors"),
    t("收藏中位数", "Median bookmarks"), t("每千曝光中位数", "Median per 1,000 views"),
    t("按作者计算", "By author"),
  ];
  const groupNames = ["Claude Code", "Codex", t("同时提及", "Both")];
  const table = groups.map((g,i) => {
    const values = [g.total, g.authors, g.bookmarks.toLocaleString("en-US"), g.rate.toFixed(2), g.authorRate.toFixed(2)];
    return `<tr><th scope="row">${groupNames[i]}</th>${values.map((v,k) => `<td data-label="${cols[k+1]}">${v}</td>`).join("")}</tr>`;
  }).join("");
  const studyName = t("Claude Code 和 Codex 相关 X 长文的收藏比较", "Bookmarks on X Articles mentioning Claude Code and Codex");
  const data = `<section class="reading tool-data" id="observations">
    <h2>${heading}</h2><p>${description}</p>
    ${figure.html}
    <table class="tool-metrics"><caption>${studyName} · ${date} UTC+8</caption>
    <thead><tr>${cols.map(text => `<th scope="col">${text}</th>`).join("")}</tr></thead>
    <tbody>${table}</tbody></table>
    <p>${t(
      `收藏次数同时受曝光规模影响。这里是先算每篇的收藏数 ÷ 曝光量 × 1,000，再取中位数。最右列先对每位作者的文章取中位数，再对作者取中位数，减小高产作者的影响。单一作者在两组中最多分别占 ${c.major}/${c.total} 篇和 ${x.major}/${x.total} 篇。`,
      `For each post, divide bookmarks by views and multiply by 1,000. Take the median of those rates. The final column takes a median within each author first, then across authors. The most prolific author in each single-name group contributed ${c.major} of ${c.total} and ${x.major} of ${x.total} posts respectively.`
    )}</p>
    <p>${t(
      `Codex 组 ${x.han}/${x.total} 篇原题含汉字，Claude Code 组为 ${c.han}/${c.total} 篇。标题文字只能提示样本构成，无法确认读者语言。另有 ${both.total} 篇同时提到两者，其中有一位作者同一题材的中英文版本。两条帖子各计一次。`,
      `Han characters appear in ${x.han} of ${x.total} Codex-only titles and ${c.han} of ${c.total} Claude Code-only titles. Script cannot identify reader language. Among ${both.total} posts that mention both tools, one author published Chinese and English versions on the same subject. Each post counts once.`
    )}</p>
    <p>${t("本站优先收录高收藏、高曝光长文，样本中有教程、工具介绍和创作案例。文章发布时间、读者和主题都不同，曝光还可能包含重复浏览。仅凭这张表无法判断哪款工具更好或用户更多。", "The archive favors highly bookmarked and widely viewed articles. Publication dates, audiences and subjects vary. Views can repeat. These posts cannot establish which tool performs better or has more users.")}</p>
    <details><summary>${t("如何复算这张表", "How to reproduce the table")}</summary>
      <p>${t("用采样时的 X 原题匹配两个名称，忽略大小写，Claude 和 Code 之间可带空格、连字符或直接相连。名称不能紧邻其他英文字母。两种名称同时出现时只进第三组。按原帖编号去重。", "We matched the original X titles case-insensitively. Spaces and hyphens between Claude and Code were optional. Neither name may touch another ASCII letter. Titles matching both enter only the third group. Each post ID appears once.")}</p>
      <p>${t("下载表格，用 row 对照固定样本。tool_group 给出原题分组，han_title 为 1 表示含汉字，author_group 代表匿名作者。用原始整数计算，最后保留两位小数。文件省略原题，便于复核汇总，不能用它独立重做标题匹配。", "Join the CSV to the fixed sample on row. The tool_group field records our classification. A han_title of 1 flags Han characters. The author_group field is anonymous. Round only the final figures. Titles are omitted, so the file supports checking the calculations but cannot independently verify the title labels.")}</p>
    </details>
    <nav class="buttons"><a download href="${site + toolCSV}">${t(`下载 ${rows.length} 篇样本 CSV`, `Download ${rows.length} rows · CSV`)}</a>
      <a download href="${site + fixedCSV}">${t(`全部 ${base} 篇 CSV`, `All ${base} rows · CSV`)}</a>
      ${sectionLink(ratesPath, t("收藏率研究与局限", "Full study and limitations"))}</nav>
  </section>`;
  return {
    setup, exercise, data,
    schema: {
      isBasedOn: docs.map(([name, link]) => ({"@type":"WebPage", name, url:link})),
      hasPart: {
        "@type":"Dataset", "@id":url+"#observations", name: studyName, description,
        url:url+"#observations", temporalCoverage:date, creator:publisher,
        isAccessibleForFree:true, isBasedOn:site+fixedCSV,
        distribution: {"@type":"DataDownload", contentUrl:site+toolCSV, encodingFormat:"text/csv"},
      },
    },
  };
}
