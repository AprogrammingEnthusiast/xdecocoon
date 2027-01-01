import { readingLists } from "./lists-view.mjs";
import { agePath } from "./age-study.mjs";
import { dailyEvidence } from "./daily-data.mjs";
import { guidePath } from "./guide.mjs";

// The daily comparison can include a different sample from the fixed study.
export function trendBrief(report, t, num) {
  const { from, to, total, rising, top, change } = report;
  const articleCount = num(total) + (total === 1 ? " X Article" : " X Articles");
  if (!rising) {
    return {
      title: t("X 长文每日收藏变化", "Daily bookmark changes on X Articles"),
      intro: t(
        `${from} 至 ${to}，X破茧对比了 ${num(total)} 篇长文，没有一篇的收藏数增加。下表按两次读数的差值排序。`,
        `From ${from} to ${to}, we compared ${articleCount}. None gained bookmarks. The table ranks posts by the difference between the two readings.`,
      ),
      example: "",
    };
  }
  const first = top[0];
  const ties = change.filter((row) => row.delta === first.delta).length;
  const example = t(
    `这篇长文的收藏数从 ${num(first.before)} 增至 ${num(first.after)}，净增 ${num(first.delta)} 次。`,
    `This article went from ${num(first.before)} to ${num(first.after)} bookmarks, a net gain of ${num(first.delta)}.`,
  );
  return {
    title: t("X 长文收藏增长榜", "X Articles ranked by daily bookmark growth"),
    intro: t(
      `${from} 至 ${to}，X破茧对比了 ${num(total)} 篇长文，其中 ${num(rising)} 篇收藏增加，最高净增 ${num(first.delta)} 次。榜单按相邻两天的收藏数差值排序。`,
      `From ${from} to ${to}, ${num(rising)} of ${articleCount} gained bookmarks. The largest net gain was ${num(first.delta)}. Compare the counts for both days below.`,
    ),
    example: ties === 1 ? example : t(
      `${num(ties)} 篇并列第一。${example}`,
      `${num(ties)} articles tied for first place. ${example}`,
    ),
  };
}

export function publishReports({
  liveHome,
  cohort,
  ageLink,
  dailyExtract,
  displayTitle,
  rateLink,
  emit,
  base,
  site,
  studyImage,
  publisher,
  t,
  e,
  page,
  crumbFor,
  hero,
  idName,
  sectionLink,
  post,
  report,
  study,
  panel,
  panelPath,
  historical,
  researchPath,
  csvPath,
  num,
  method,
}) {
  const signed = (n) => (n > 0 ? "+" : "") + num(n);
  const topic = t("X 长文收藏变化", "X Article bookmark changes");
  const methodLink = sectionLink("method/", method);
  const liveResearch = `<nav class="jump" aria-label="${t("主站数据","Main site data")}">
    <a href="${liveHome}rising/weekly/">${t("查看近 7 天收藏榜","Explore the 7-day ranking")} →</a>
    <a href="${liveHome}data/bookmark-concentration/">${t("478 篇长文的 7 天收藏集中度","How concentrated were bookmark gains across 478 articles?")} →</a>
  </nav>`;
  const table = (rows, caption, mode, fixed = false) => {
    const cols = [
      t("长文与作者", "Article and author"),
      t("前日收藏", "Previous"),
      t("当日收藏", "Latest"),
      t("净变化", "Net change"),
    ];
    return `<div class="scroll-table" tabindex="0" role="region" aria-label="${e(caption)}"><table>
    <caption>${e(caption)}</caption><thead><tr>${cols.map((label) => `<th scope="col">${e(label)}</th>`).join("")}</tr></thead>
    <tbody>${rows
      .map((row, i) => {
        const a = row.article;
        const label = a
          ? sectionLink(post(a), displayTitle(a))
          : e(t("匿名样本", "Anonymous entry"));
        const source = a
          ? `<a href="https://x.com/${a.handle}/status/${a.id}">@${e(a.handle)} ↗</a>`
          : "";
        const rank = !fixed && dailyExtract?.rankings.get(row.id);
        const comparison = rank ? `<small class="paired-ranks">${t(
          `净变化第 ${rank.net} · 累计第 ${rank.total}`,
          `Net #${rank.net} · Total #${rank.total}`,
        )}</small>` : "";
        return `<tr><th scope="row">${label}<small>${source}${fixed ? " · CSV #" + row.id : ""}</small>${comparison}</th>
      <td data-label="${cols[1]}">${num(row.before)}</td><td data-label="${cols[2]}"${mode === "total" ? ' class="primary"' : ""}>${num(row.after)}</td>
      <td data-label="${cols[3]}"${mode === "delta" ? ' class="primary"' : ""}>${signed(row.delta)}</td></tr>`;
      })
      .join("")}</tbody></table></div>`;
  };
  const summary = (r) =>
    `<dl class="metrics">${[
      [t("可比文章", "Matched articles"), r.total],
      [t("收藏上升", "Gained"), r.rising],
      [t("持平", "Unchanged"), r.flat],
      [t("收藏减少", "Declined"), r.falling],
      [t("变化中位数", "Median change"), signed(r.median)],
    ]
      .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
      .join("")}</dl>`;
  const methodology = t(
    "样本只包含 X破茧公开收录、连续两个北京时间自然日都取得收藏和曝光读数的 X 原生长文。每篇按原帖 ID 计算一次。净变化等于后一天读数减前一天读数，保留负值。采样时刻因文章而异，间隔不一定正好 24 小时。",
    "The sample includes public X Articles in xdeCocoon with both bookmark and view counts on consecutive calendar days in UTC+8. We count each original post once. Net change is the later count minus the earlier count, including declines. Observation times vary and may be less or more than 24 hours apart.",
  );
  const limitations = t(
    "读数来自 FxEmbed 转述的 X 公开数据。净变化不能区分新增收藏、取消收藏与平台校正，也无法判断独立读者人数。收录门槛和发现渠道影响样本，结果只适用于这些文章。",
    "We obtain public X counts via FxEmbed. A net change cannot distinguish new saves, removals or platform corrections, or tell us how many people read a post. Discovery channels and inclusion thresholds shape the sample. These results only describe the entries shown.",
  );
  const tie = t(
    "按收藏数或净变化降序，变化相同时先按期末收藏数排序，仍相同则按原帖编号的文本升序排列。总数榜同分也按编号排列。",
    "Lists sort in descending order. Ties in net change use the later bookmark total, then ascending post ID as text. Equal totals also use post ID.",
  );
  const notes = (
    fixed = false,
  ) => `<section class="context notes" id="method"><h2>${t("如何比较两天的读数", "How the comparison works")}</h2><p>${methodology}</p>
    <p>${fixed ? t("两份榜单使用相同的 478 篇长文。两张榜的第十名都没有并列。", "Both rankings use the same 478 articles. Neither had a tie at the tenth position.") : tie}</p><p>${limitations}</p><p>${methodLink} · <a href="https://github.com/FxEmbed/FxEmbed">FxEmbed ↗</a></p></section>`;
  if (report) {
    const { title, intro, example } = trendBrief(report, t, num);
    const comparison = dailyEvidence({
      data: dailyExtract, report, site, base, publisher, t, e, num, displayTitle, post, sectionLink,
    });
    const leader = report.top[0].article;
    const highlight = example
      ? `<p class="trend-leader">${sectionLink(post(leader), displayTitle(leader))}<br>${e(example)}</p>`
      : "";
    const question = report.rising
      ? t("哪篇 X 长文的收藏增加最多？", "Which X Article gained the most bookmarks?")
      : t("哪些长文的收藏数变了？", "How did bookmark counts change?");
    const overlap =
      report.intersection === null
        ? ""
        : `<p>${e(
            t(
              `在相同样本里，累计收藏前十和净增前十有 ${report.intersection} 篇重合。`,
              `In the same sample, ${report.intersection} of the ten most bookmarked articles were also in the top ten by net change.`,
            ),
          )}</p>`;
    const byTotal = dailyExtract && report.total >= 10
      ? `<details id="by-total" class="study-entries">
        <summary>${t("对照同一批长文的累计收藏前十", "Compare the top ten by total bookmarks in this sample")}</summary>
        ${table(report.cumulative.slice(0, 10),
          report.to + " · " + t("按期末收藏总数排序", "Ranked by ending bookmark count"), "total")}
      </details>`
      : "";
    const lookup = t(
      "点开表中的标题，再选“查看收藏趋势”可查单篇历史。要找前十之外的文章，可下载下方数据，在 C 列搜索原帖编号。",
      "Open a title, then select “View trend” to see its bookmark history. To find a post outside the top ten, download the data below and search column C for the original post ID.",
    );
    const body =
      crumbFor(title) +
      hero(t("每日对比 · 北京时间", "Daily comparison · UTC+8"), title, intro) +
      summary(report) +
      `<section class="reading"><h2>${question}</h2>${highlight}${overlap}
      <p>${t("榜单使用最近可比的两个采样日。首日采样和漏采的文章不会按零补齐。", "This table uses the latest comparable pair of days. Newly observed posts and missing values are excluded.")}</p></section>` +
      table(
        report.top,
        report.from +
          " → " +
          report.to +
          " · " +
          t("按净变化排序", "Ranked by net change"),
        "delta",
      ) +
      byTotal +
      (dailyExtract ? `<p class="hint">${lookup}</p>` : "") +
      comparison.html +
      liveResearch +
      `<section class="callout">${sectionLink(researchPath, t("查看固定样本研究 ↗", "Read the fixed sample study ↗"))}<span>${t("本榜每天重新筛选有连续读数的文章。研究页则持续比较同一批 478 篇长文。", "This ranking updates its sample daily. The study tracks the same 478 articles across all three dates.")}</span></section>` +
      notes() +
      `<nav class="jump">${sectionLink(researchPath + "#four-days", t("四天的榜单会重复多少篇？","How often did posts repeat over four days?"))}${ageLink}${rateLink}${sectionLink("", t("查看累计收藏排行", "Browse by total bookmarks"))}
        ${sectionLink(guidePath, t("怎么看单篇文章的收藏趋势？", "How to check one article’s bookmark history"))}</nav>`;
    page(
      "trends/",
      title + " | " + idName,
      intro,
      body,
      {
        "@type": "CollectionPage",
        ...comparison.schema,
        mainEntity: {
          "@type": "ItemList",
          name: title,
          numberOfItems: report.top.length,
          itemListOrder: "https://schema.org/ItemListOrderDescending",
          itemListElement: report.top.map((r, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: displayTitle(r.article),
            url: base + post(r.article),
          })),
        },
      },
      null,
      title,
    );
  } else {
    const explanation = t(
      "最近没有可配对的相邻两日采样，暂不计算收藏增减。下面的固定样本研究说明如何比较两份榜单。",
      "There are no comparable observations on consecutive days in the current window. The fixed study below explains how the two rankings are compared.",
    );
    page(
      "trends/",
      topic + " | " + idName,
      explanation,
      crumbFor(topic) +
        hero(idName, topic, explanation) +
        sectionLink(researchPath, t("查看样本研究", "Read the study")) +
        liveResearch + `<nav class="jump">${ageLink}${rateLink}</nav>` + notes(),
      { "@type": "WebPage" },
      null,
      topic,
    );
  }
  const r = historical;
  const shared = r.top.filter((a) => r.cumulative.slice(0, 10).includes(a));
  const share = ((100 * r.top[0].delta) / r.positiveSum).toFixed(1);
  const title = t(
    "累计收藏和净增前十，为什么只有两篇重合？",
    "Do the most bookmarked X Articles still gain the most saves?",
  );
  const desc = t(
    `X破茧比较了 ${study.from} 和 ${study.to} 的 ${r.total} 篇 X 长文。累计收藏前十和收藏净增前十仅 ${r.intersection} 篇重合，净变化中位数为 ${r.median} 次。`,
    `Among ${r.total} X Articles sampled on ${study.from} and ${study.to}, only ${r.intersection} made the top 10 for both total bookmarks and net gains. Median change was ${r.median}.`,
  );
  const featured = (row) =>
    row.article
      ? sectionLink(post(row.article), "@" + row.article.handle)
      : "CSV #" + row.id;
  const otherLeader = r.cumulative[0];
  const first = r.top[0];
  const comparison = t(
    `${featured(otherLeader)} 的文章在后一天有 ${num(otherLeader.after)} 次收藏，位居累计榜首，但比前一天少了 ${num(-otherLeader.delta)} 次。${featured(first)} 的文章从 ${num(first.before)} 次增至 ${num(first.after)} 次，累计排第三，净增排第一。`,
    `The post by ${featured(otherLeader)} led the sample with ${num(otherLeader.after)} bookmarks, down ${num(-otherLeader.delta)} from the previous sample. The article by ${featured(first)} rose from ${num(first.before)} to ${num(first.after)} bookmarks, ranking third by total and first by net gain.`,
  );
  const takeaway = t(
    `想找已经被许多人保存的长文，可以先看累计榜。想找最近正在获得关注的文章，可以比较相邻两次采样。这两份榜单只有 ${shared.map(featured).join(" 和 ")} 的两篇文章同时入围。一次比较无法判断哪篇更好，也无法预测下次变化。`,
    `Totals highlight widely saved writing. Changes can surface work attracting attention more recently. Only the posts by ${shared.map(featured).join(" and ")} appeared in both lists. One comparison cannot establish quality or predict future gains.`,
  );
  const concentration = t(
    `${r.rising} 篇收藏上升的文章合计净增 ${num(r.positiveSum)} 次。仅排第一的文章就增加了 ${num(first.delta)} 次，占正向变化之和的 ${share}%。这里的分母只包括上升的文章。把持平和下降的文章也算入，全部 ${r.total} 篇的变化中位数为 ${r.median}。`,
    `Among the ${r.rising} articles that gained bookmarks, the gains added up to ${num(r.positiveSum)}. One post gained ${num(first.delta)}, or ${share}% of those positive changes. That percentage excludes declines. Across all ${r.total} posts, including declines and unchanged counts, the median change was ${r.median}.`,
  );
  const csvTitle = t(
    "两日 X 长文收藏和曝光数据",
    "Two-day bookmark and view counts for X Articles",
  );
  const csvDescription = t(
    `在 2026 年 12 月 26 日 23:00（北京时间）的 ${study.publicArticles} 篇公开长文中，${r.total} 篇在两天都有完整读数，另 ${study.publicArticles - r.total} 篇缺少配对数据。CSV 按期末收藏数排序，提供行号及两天的收藏数和曝光量。用 bookmarks_after 减去 bookmarks_before，按差值降序排列，比较前十行编号即可复核。`,
    `Of ${study.publicArticles} public articles at 23:00 UTC+8 on December 26, 2026, ${r.total} had paired counts and ${study.publicArticles - r.total} did not. The CSV lists row numbers, bookmarks and views on both days in descending order of final bookmarks. Subtract bookmarks_before from bookmarks_after, sort the differences from largest to smallest and compare the top ten row numbers with entries 1–10.`,
  );
  const next = panel.later;
  const examples = new Map(r.change.map((row) => [row.id, row.article]));
  const followUpRows = next.top.map((row) => ({
    ...row,
    article: examples.get(row.id),
  }));
  const repeat = next.top[1];
  const repeatRank = next.cumulative.findIndex((x) => x.id === repeat.id) + 1;
  const locale = t("zh", "en");
  const chart = site + "assets/study-20261227-" + locale + ".png";
  const brief = panelPath.replace(/\.csv$/, "." + locale + ".md");
  const panelTitle = t("12 月 27 日复测", "December 27 follow-up");
  const panelText = t(
    `再看这 ${r.total} 篇长文，12 月 26 日累计收藏前十的 ${panel.totalRetained} 篇，第二天全部留在榜上。净增榜只留下了 ${panel.gainRetained} 篇。两份榜单同时入围的文章从 ${r.intersection} 篇减到 ${next.intersection} 篇。`,
    `We tracked the same ${r.total} articles for one more day. All ${panel.totalRetained} of the most bookmarked articles kept their places in the top ten. The top ten by net gains had ${10 - panel.gainRetained} new entries. The two lists shared ${r.intersection} articles on December 26 and just ${next.intersection} on December 27.`,
  );
  const panelMethod = t(
    `12 月 26 日和 27 日的采样间隔略超 24 小时，最长多出 8 分 29 秒。CSV 保留了原表的行号，最后一列给出实际间隔秒数。用后一天的收藏数减去前一天的收藏数，再按差值从大到小排序，即可复算净增榜。`,
    `The December 26 and 27 readings were a little over 24 hours apart, by at most 8 minutes and 29 seconds. The CSV keeps the original row numbers and lists the exact interval in seconds in the last column. To reproduce the ranking, subtract the earlier bookmark count from the later one and sort the differences from largest to smallest.`,
  );
  const panelExample = t(
    `例如 ${featured(r.top[1])} 的长文（第 ${repeat.id} 行），第一次净增 ${num(r.top[1].delta)} 次，第二次净增 ${num(repeat.delta)} 次，连续两次位列净增第 2。它的累计排名从第 ${repeat.id} 升到第 ${repeatRank}，只看累计前十仍然会错过它。`,
    `Entry ${repeat.id} by ${featured(r.top[1])} gained ${num(r.top[1].delta)} bookmarks in the first interval and ${num(repeat.delta)} in the second. It ranked second for net gains both times. Its total moved it from rank ${repeat.id} to ${repeatRank}, well outside the ten most saved articles.`,
  );
  const panelLink = base + researchPath + "#follow-up";
  // The fixed study already publishes both CSVs for verification and citation.
  // Keep the scope of that notice separate from the rights in the linked posts.
  const termsId = "csv-use-2026-12-27";
  const license = base + researchPath + "#" + termsId;
  const termsTitle = t("数据使用与引用", "Data use and citation");
  const terms = t(
    "本页的两份 CSV 供下载、复算和引用。引用时请注明 X破茧、研究页链接、所用表格的采样日期和 478 篇 X 长文的样本范围。引用文章观点时，请直接链接原帖。",
    "You can download both CSV files to check the calculations and cite the results. Credit xdeCocoon, link to this study and give the observation dates for the file you used. Identify the sample as 478 X Articles. For an author’s ideas, link directly to the original post.",
  );
  const termsScope = t(
    "这份说明仅适用于两份 CSV。X 原文和图片的权利归原作者或相应权利人所有。",
    "This notice applies only to the two CSV files. Rights to the original posts and images remain with their authors or other rights holders.",
  );
  const termsLink = `<a href="#${termsId}">${termsTitle}</a>`;
  const ids = panel.newLeaders.map((row) => row.id);
  const chartAlt = t(
    `净增前十中有 ${panel.gainRetained} 篇留榜。新上榜的是 CSV 编号 ${ids.join("、")}。`,
    `${panel.gainRetained} articles stayed in the top ten by bookmark gains. CSV entries ${ids.join(", ")} joined the list.`,
  );
  const scope = t(
    "样本仅限 X破茧收录且前两日都有读数的文章。收藏净增按两次读数之差计算，无法区分新增收藏与取消收藏，也不代表全站趋势。",
    "The sample includes articles selected by xdeCocoon with readings on both initial dates. Differences between counts cannot separate saves from removals or represent all of X.",
  );
  const source = t("原始研究与方法", "Study and methods");
  const period = t("2026 年 12 月 25–27 日，按北京时间采样。", "December 25–27, 2026. All dates use UTC+8.");
  const briefTitle = t(
    "478 篇 X 长文，哪些文章连续两次进入净增前十？",
    "Which X Articles stayed in the top ten for bookmark gains?",
  );
  const markdown = [
    "# " + briefTitle,
    "xdeCocoon · " + period,
    panelText,
    chartAlt,
    scope,
    "## " + t("收藏净增前十", "Top ten by net bookmark gain"),
    t("编号对应 CSV 第一列 entry。", "IDs refer to the entry column in the CSV."),
    [
      t("| 名次 | 25–26 日编号 | 净增 | 26–27 日编号 | 净增 |", "| Rank | Dec 25–26 ID | Gain | Dec 26–27 ID | Gain |"),
      "| ---: | ---: | ---: | ---: | ---: |",
      ...next.top.map(({ id, delta }, i) =>
        `| ${i + 1} | ${r.top[i].id} | ${r.top[i].delta} | ${id} | ${delta} |`,
      ),
    ].join("\n"),
    "## " + t("如何复算", "How to reproduce the results"),
    panelMethod,
    `[${source}](${panelLink}) · [CSV](${site}${panelPath}) · [${t("复测图", "Chart")}](${chart})`,
    `[${termsTitle}](${license})`,
  ];
  emit(brief, markdown.join("\n\n") + "\n");
  const followUpSection = `<section class="reading" id="follow-up">
    <h2>${panelTitle}</h2><p>${panelText}</p>
    <figure class="sample-comparison">
      <a href="${chart}"><img src="${chart}" alt="${e(chartAlt)}" width="1200" height="630" loading="lazy" decoding="async"></a>
      <figcaption>${e(chartAlt)}</figcaption>
    </figure>
    <details class="study-entries">
      <summary>${t("查看净增前十的文章和收藏数", "See the ten articles and their bookmark counts")}</summary>
      ${table(
        followUpRows,
        t("12 月 26 日至 27 日收藏净增前十", "Top ten by net gains, December 26–27"),
        "delta",
        true,
      )}
    </details>
    <p>${panelExample}</p>
    <p class="hint">${scope}</p>
    <div class="buttons study-downloads"><a class="cta" download href="${site}${panelPath}">${t("下载三日数据 · CSV", "Download three-day CSV")}</a><a href="${chart}" download>${t("复测图 · PNG", "Chart · PNG")}</a><a href="${site}${brief}" download>${t("研究简报 · Markdown", "Research brief · Markdown")}</a></div>
    <p class="hint">${panelMethod} ${termsLink}</p></section>`;
  const body =
    crumbFor(t("样本研究", "Research")) +
    hero("xdeCocoon · 2026-12-26", title, desc) +
    summary(r) +
    `<section class="reading"><h2>${t("两种排名回答了不同的问题", "What the two rankings tell us")}</h2><p>${comparison}</p><p>${takeaway}</p>
    <h2>${t("为什么要看中位数？", "Why look at the median?")}</h2><p>${concentration}</p></section>
    ${liveResearch}
    <nav class="jump">${ageLink}${rateLink}<a href="#follow-up">${t("12 月 27 日复测", "December 27 follow-up")}</a><a href="#four-days">${t("四天能看到几篇不同长文？", "Four days of top tens")}</a>${report ? sectionLink("trends/", t("查看最新变化", "Latest comparison")) : ""}<a href="#data">${t("获取对比数据", "Get the data")}</a><a href="#method">${t("研究方法", "Method")}</a></nav>` +
    followUpSection +
    readingLists({rows:cohort,t,base,site}) +
    table(
      r.top,
      t(
        "12 月 25 日至 26 日收藏净增前十",
        "Top ten by net gains, December 25–26",
      ),
      "delta",
      true,
    ) +
    table(
      r.cumulative.slice(0, 10),
      t("12 月 26 日累计收藏前十", "Top ten by total bookmarks on December 26"),
      "total",
      true,
    ) +
    `<section id="data" class="reading"><h2>${csvTitle}</h2><p>${csvDescription}</p>
      <div class="buttons"><a class="cta" download href="${site}${csvPath}">${t("下载 25、26 日数据 · CSV", "Download December 25–26 CSV")}</a><a href="${studyImage}" download>${t("下载榜单对比图 · PNG", "Download comparison chart · PNG")}</a></div>
      <p class="hint">${t("表格使用当时的读数，文章页上的最新读数可能已变化。", "Counts here are fixed. Linked article summaries may show newer readings.")} ${termsLink}</p></section>
    <section id="${termsId}" class="reading"><h2>${termsTitle}</h2><p>${terms}</p><p class="hint">${termsScope} · ${t("版本", "Version")} 2026-12-27</p></section>` +
    notes(true);
  page(
    researchPath,
    t(
      "478 篇 X 长文的累计收藏与净增对比 | X破茧",
      "Total vs. Net Bookmark Gains on 478 X Articles | xdeCocoon",
    ),
    desc,
    body,
    {
      "@type": "WebPage",
      citation: { "@type":"Dataset", "@id":base + agePath + "#sample", url:base + agePath },
      hasPart: {
        "@type": "Dataset",
        "@id": panelLink,
        url: panelLink,
        image: chart,
        name: t(
          "478 篇 X 长文的三日收藏与曝光数据",
          "Three days of bookmarks and views for 478 X Articles",
        ),
        description: panelText,
        temporalCoverage: study.from + "/2026-12-27",
        creator: publisher,
        license,
        isAccessibleForFree: true,
        measurementTechnique: panelMethod,
        variableMeasured: panel.columns.slice(1),
        distribution: {
          "@type": "DataDownload",
          contentUrl: site + panelPath,
          license,
          encodingFormat: "text/csv",
        },
      },
      mainEntity: {
        "@type": "Dataset",
        "@id": base + researchPath + "#data",
        url: base + researchPath + "#data",
        image: studyImage,
        name: csvTitle,
        description: csvDescription,
        temporalCoverage: study.from + "/" + study.to,
        creator: publisher,
        license,
        isAccessibleForFree: true,
        measurementTechnique: methodology,
        variableMeasured: study.columns,
        distribution: {
          "@type": "DataDownload",
          contentUrl: site + csvPath,
          license,
          encodingFormat: "text/csv",
        },
      },
    },
    null,
    topic,
  );
}
