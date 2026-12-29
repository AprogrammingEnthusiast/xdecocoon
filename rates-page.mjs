import {rankPanel,rankingCSV,rankingImage} from "./rank-page.mjs";
import { toolPath } from "./tool-study.mjs";
import { ratesPath, ratesCSV, fixedCSV, fixedDate } from "./rates.mjs";

export function publishRates({
  sample, baseline, table, publisher, live, rankingTable, base, site, t, e, page, hero, sectionLink,
  crumbFor, idName, topic, topicName, post, xurl, displayTitle, researchPath,
  num, digest, rules, figure,
}) {
  const url = base + ratesPath;
  const license = url + "#citation";
  const number = value => value.toFixed(2);
  const q = value => number(100 * value) + "%";
  const active = sample || baseline;
  const name = t("X 长文收藏率", "X Article bookmark rates");
  const title = t("X 长文每千次曝光有多少次收藏？", "How many bookmarks do X Articles get per 1,000 views?");
  const intro = t(
    `${active.date}，X破茧收录的 ${num(active.total)} 篇样本长文中，每千次曝光的收藏次数中位数为 ${number(active.middle)}。合并全部曝光和收藏后，每千次曝光对应 ${number(active.pooled)} 次收藏。${sample ? "样本偏向高收藏长文。" : ""}`,
    `On ${active.date}, ${num(active.total)} selected X Articles had a median of ${number(active.middle)} bookmarks per 1,000 views, or ${number(active.pooled)} pooled. The archive favors highly saved posts.`
  );
  const link = (file, label) => `<a class="cta" download href="${site + file}">${e(label)}</a>`;
  const heading = t("每千次曝光收藏数", "Bookmarks per 1,000 views");
  const labelPerPost = t("逐篇中位数", "Median across posts");
  const pooledLabel = t("合并全部曝光", "Pooled across views");
  const scale = Math.max(active.middle, active.pooled, 0.01);
  const line = (label, value) =>
    `<div class="rate-line"><span>${e(label)}</span><b>${number(value)}</b><span aria-hidden="true"><i style="width:${q(value/scale)}"></i></span></div>`;
  const top = crumbFor(name) + hero(idName + " · " + t("数据研究", "Data study"), title, intro) +
    `<figure class="reading rate-compare"><figcaption>${heading} · ${active.date} UTC+8</figcaption>
      ${line(labelPerPost, active.middle)}${line(pooledLabel, active.pooled)}
      <p>${t(`中间一半的文章在 ${number(active.low)} 到 ${number(active.high)} 次之间。共计 ${num(active.authors)} 位作者、${num(active.bookmarks)} 次收藏和 ${num(active.views)} 次曝光。`,
        `The middle half of articles ranged from ${number(active.low)} to ${number(active.high)} per 1,000. The sample covers ${num(active.authors)} authors, ${num(active.bookmarks)} bookmarks and ${num(active.views)} views.`)}</p>
    </figure>
    <nav class="jump">${sample ? link(ratesCSV,t("下载当期数据 · CSV", "Download current CSV")) : ""}
      <a href="#compare">${t("对照榜单","Compare rankings")}</a>
      <a href="#dec29">${t("935 篇固定样本","935-article study")}</a>
      ${sample?.groups.length ? `<a href="#topics">${t("查看行业数据", "Topics")}</a>` : ""}
      <a href="#fixed">${t("884 篇固定样本", "884-article study")}</a>
      <a href="#method">${t("计算与局限", "Method and limits")}</a>
      <a href="#citation">${t("引用本页", "Cite this page")}</a>
    </nav>`;
  const how = t(
    "每篇长文的收藏次数除以同次采样的曝光次数，再乘 1,000。将各篇结果从小到大排列，取中间一项，篇数为偶数时取中间两项的平均。合并值用收藏总数除以曝光总数再乘 1,000，高曝光文章的影响更大。",
    "For each article, divide bookmarks by views from the same observation and multiply by 1,000. Sort the ratios and take the middle one, averaging the middle two for an even sample. For the pooled rate, divide total bookmarks by total views and multiply by 1,000. Posts with more views have more influence there.",
  );
  const fixed = baseline;
  const fixedName = t("884 篇 X 长文的收藏与曝光", "Bookmarks and views for 884 X Articles");
  const finding = t(
    `在 ${fixed.date} 的 ${fixed.total} 篇固定样本里，累计收藏前十和每千次曝光收藏数前十有 ${fixed.intersection} 篇重合。曝光最高的十篇占全部曝光的 ${q(fixed.topViewShare)}。去掉这十篇重新计算，合并值从 ${number(fixed.pooled)} 变为 ${number(fixed.pooledAfterTop)}。`,
    `In the fixed sample of ${fixed.total} articles on ${fixed.date}, ${fixed.intersection} posts appeared in both top tens by total bookmarks and bookmarks per 1,000 views. The ten most viewed posts accounted for ${q(fixed.topViewShare)} of views. Excluding those ten changed the pooled rate from ${number(fixed.pooled)} to ${number(fixed.pooledAfterTop)}.`
  );
  const howToRead = t(
    "要找被保存次数最多的文章，看累计收藏。要比较曝光差距很大的文章，可以同时看每千次曝光收藏数。后者受收录条件和文章年龄影响，无法据此判断哪篇内容质量更高。",
    "Use total bookmarks to find the most saved posts. When two posts have very different reach, look at bookmarks per 1,000 views alongside their totals. Article age and selection criteria affect the ratio. It cannot establish which article is better.",
  );
  const study = `<section class="reading" id="fixed">
    <div class="eyebrow">${fixed.date} · ${t("固定样本", "Fixed sample")}</div>
    <h2>${t("两份前十榜单没有一篇重合", "No overlap between the two top tens")}</h2>
    <p>${finding}</p><p>${howToRead}</p>
    ${figure.html}
    <p>${t(`这份表保留 ${fixed.total} 篇文章、${fixed.authors} 个作者编号和当日累计读数。逐篇中位数为 ${number(fixed.middle)}。按两种指标分别降序取前十，比较 row 列的编号。相同数值按行号从小到大排序。研究表不会随新采样改写。`,
    `The table preserves ${fixed.total} rows, ${fixed.authors} author groups and the counts on that day. The median was ${number(fixed.middle)}. Sort by each metric in descending order and compare the first ten row numbers. Break ties by ascending row number. This file stays fixed as new readings arrive.`)}</p>
    <div class="buttons">${link(fixedCSV, t("884 篇固定样本 · CSV", "Download fixed CSV"))}${sectionLink(researchPath, t("另读 478 篇长文的净增研究", "Read the separate 478-article growth study"))}</div>
    </section>`;
  let example = "";
  if (sample) {
    const row = sample.rows.reduce((best, r) =>
      Math.abs(r.rate - active.middle) < Math.abs(best.rate - active.middle) ? r : best);
    const a = row.article;
    example = `<h3>${t("拿一篇长文复算", "Check one post")}</h3>
      <p>${sectionLink(post(a), displayTitle(a))} · <a href="${e(xurl(a))}">@${e(a.handle)} ↗</a></p>
      <p>${t(`在 ${active.date} 的 CSV 中，编号 ${row.index} 的原帖有 ${num(row.bookmarks)} 次收藏和 ${num(row.views)} 次曝光。`,
        `On ${active.date}, row ${row.index} in the current CSV recorded ${num(row.bookmarks)} bookmarks and ${num(row.views)} views for this post.`)}
        ${num(row.bookmarks)} ÷ ${num(row.views)} × 1,000 ≈ <b>${number(row.rate)}</b>${t("。文章页和 X 的实时数字可能已变化。", ". The article page and X may now show different totals.")}</p>`;
  }
  const explanation = `<section class="reading"><h2>${t("为什么同一组数据会有两个结果？", "Why do the two rates differ?")}</h2><p>${how}</p>${example}</section>`;
  let topics = "";
  if (sample?.groups.length) {
    const label = t("各行业的每千次曝光收藏数", "Bookmarks per 1,000 views by topic");
    const heads = [t("行业", "Topic"), t("长文", "Posts"), t("作者", "Authors"),
      t("中位数", "Median"), t("中间 50%", "Middle 50%"), t("合并值", "Pooled")];
    const rows = sample.groups.map(g =>
      `<tr><th scope="row">${sectionLink(topic(g.topic), topicName(g.topic))}</th><td data-label="${e(heads[1])}">${num(g.total)}</td><td data-label="${e(heads[2])}">${num(g.authors)}</td><td data-label="${e(heads[3])}"><b>${number(g.middle)}</b></td><td data-label="${e(heads[4])}">${number(g.low)} – ${number(g.high)}</td><td data-label="${e(heads[5])}">${number(g.pooled)}</td></tr>`).join("");
    topics = `<section id="topics" class="rates-topics"><h2>${label}</h2>
      <p>${t("列出至少 10 篇长文、3 位作者的行业，按样本量排列。每个行业内同一原帖只计一次。一篇文章可属于多个行业，各行不能相加。", "Topics need at least 10 posts and three authors, ordered by sample size. A post counts once per topic. Topics can overlap, so the rows do not add up to a total.")}</p>
      <div class="scroll-table" tabindex="0" role="region" aria-label="${label}"><table><caption>${sample.date} UTC+8 · ${t(`${sample.groups.length} 个行业`, `${sample.groups.length} topics`)}</caption>
      <thead><tr>${heads.map(h => `<th scope="col">${e(h)}</th>`).join("")}</tr></thead>
      <tbody>${rows}</tbody></table></div></section>`;
  }
  const selection = t(
    `样本为 X破茧公开收录的 X 原生长文。当前自动收录门槛为 ${num(rules.bookmarks)} 次收藏和 ${num(rules.views)} 次曝光，另有人工收录。筛选会排除许多低收藏的文章。例如，恰有 10 万次曝光的文章要达到 1,000 次收藏，比例至少为每千次 10 次。有 100 万次曝光时，同样的门槛只需要每千次 1 次。`,
    `This selection covers native X Articles in xdeCocoon. Current automatic entry requires ${num(rules.bookmarks)} bookmarks and ${num(rules.views)} views. Manual entries are also possible. The filter leaves out many less-saved posts. For example, a threshold of 1,000 bookmarks implies at least 10 per 1,000 at 100,000 views, but only 1 per 1,000 at a million views.`
  );
  const method = `<section class="reading" id="method">
    <h2>${t("样本如何筛选，能说明什么？", "What does this sample tell us?")}</h2><p>${selection}</p>
    <p>${t("结果只描述本站样本，不能推广到整个 X。曝光次数可能来自同一个人多次浏览，收藏与曝光均为采样时累计读数。这个比值无法告诉我们有多少独立读者完成了阅读或最终收藏。", "These numbers describe this archive only. They do not estimate a platform-wide norm. Views can include repeated visits. Both counters are cumulative readings at observation time. Their ratio cannot tell us how many unique people read or saved a post.")} <a href="https://help.x.com/en/using-x/view-counts">${t("X 的曝光统计说明", "How X counts views")} ↗</a></p>
    ${sample ? `<p>${t(`公开读数来自 FxEmbed。取最近一次成功全量刷新对应的北京时间自然日 ${sample.date}，每个原帖编号保留该日一组有效读数。${num(sample.omitted)} 篇因缺少同日有效数据或曝光为零而排除。各篇采样时刻不一。新收录、更正或撤下会改变当期样本。`,
      `Public counts come via FxEmbed. We use the calendar day of the last successful full refresh, ${sample.date} in UTC+8. Keep one pair of valid counters per original post that day. We excluded ${num(sample.omitted)} entries missing a valid pair or a positive view count. Reading times differ. Additions, corrections and removals can change this sample.`)}</p>` : ""}
    <p>${t("四分位数使用含端点的线性插值。用 CSV 中未舍入的收藏和曝光列计算。按原帖链接中的账号合并作者，忽略大小写。行业列用竖线分隔行业网址，点开网址可以查看对应分类。", "Quartiles use inclusive linear interpolation. Recompute from the unrounded bookmark and view counts. Author groups use the handle in each post URL, ignoring case. Topic URLs in the current CSV are separated by a vertical bar.")} ${sectionLink("method/", t("全部收录规则", "Full selection rules"))}</p>
    </section>`;
  const version = sample ? digest(table) : "";
  const citation = `<section class="reading" id="citation"><h2>${t("数据使用与引用", "How to cite the data")}</h2>
    <p>${t("CSV 供复算与引用。请注明 X破茧、本页网址、采样日、篇数和采用的指标。引用当期数据时请保存下载文件，注明版本。固定样本只含行号、作者组编号和计数。本文的例子和计算由本站整理，原文与图片的权利归各自权利人。", "Download the CSVs to check and cite the calculations. Credit xdeCocoon, link to this page and include the observation date, sample size and metric. Keep the dated file and version for a rolling sample. The fixed file contains only row numbers, author groups and counts. Rights in original articles and images remain with their owners.")}</p>
    ` + (sample ? `<p class="hint">${t("当期数据版本", "Current data version")} · ${active.date} · SHA-256 <code>${version}</code></p>` : "") +
    `<nav class="buttons">${sectionLink(toolPath,t("换个指标，Claude Code 和 Codex 的文章排名如何变化？","How the metric changes the ranking of Claude Code and Codex articles"))}${sample ? link(ratesCSV,t("当期 CSV", "Current CSV")) : ""}${sectionLink("trends/",t("每日收藏变化", "Daily bookmark changes"))}${sectionLink("industries/",t("行业索引", "Topics"))}</nav></section>`;
  function dataset(label, description, when, path, current = false) {
    return {
      "@type": "Dataset", "@id": url + (current ? "#rates" : "#fixed"),
      name: label, description,
      url: current ? url : url + "#fixed",
      creator: publisher, license, temporalCoverage: when, isAccessibleForFree: true,
      inLanguage: t("zh-CN", "en"), measurementTechnique: how,
      variableMeasured: current ? ["bookmarks", "views", "bookmarks_per_1000_views"] : ["bookmarks", "views"],
      ...(current ? { version } : {image:figure.url}),
      distribution: {
        "@type": "DataDownload", contentUrl: site + path, encodingFormat: "text/csv", license,
      },
    };
  }
  const overlap=rankingImage(site,t);
  const comparisonData={
    ...dataset(t("935 篇 X 长文的收藏与曝光门槛","Comparing bookmark rankings across view thresholds for 935 X Articles"),overlap.alt,"2026-12-29",rankingCSV),
    "@id":url+"#dec29",url:url+"#dec29",image:overlap.url,version:digest(rankingTable),
  };
  const fixedData = dataset(fixedName, finding, fixedDate, fixedCSV);
  page(ratesPath, t("X 长文收藏率与行业对比 · 每千次曝光收藏数", "X Article bookmark rates per 1,000 views by topic") + " | " + idName,
    intro, top + rankPanel({sample,live,site,base,displayTitle,t,e,num,rankingTable}) + explanation + study + topics + method + citation,
    {
      "@type": "WebPage",
      ...(sample ? {
        mainEntity: dataset(title, intro, sample.date, ratesCSV, true),
        hasPart: [fixedData,comparisonData],
      } : { mainEntity: fixedData,hasPart:[comparisonData] }),
    }, null, name);
}
