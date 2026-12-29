import { cutoffs, sizes, snapshot, compareRanks } from "./rank-compare.mjs";
import { encodeIndex } from "./finder.mjs";
export const rankingCSV = "data/2026-12-29-ranking.csv";
export function rankingImage(site, t) {
  return {
    url: site + "assets/bookmark-overlap-2026-12-29-" + t("zh", "en") + ".png",
    alt: t(
      "在固定的 935 篇长文中，按累计收藏和每千次曝光收藏数排名，各取前 50 名。最低曝光量不限、20 万、50 万、100 万、200 万时分别重合 0、1、7、17、27 篇。",
      "Across 935 X Articles, the top 50 by bookmarks and by bookmarks per 1,000 views shared 0, 1, 7, 17 and 27 posts at view cutoffs of zero, 200k, 500k, 1M and 2M.",
    ),
    caption: t(
      "累计收藏与收藏率前 50 的重合情况，2026 年 12 月 29 日固定样本。",
      "Overlap between the top 50 by total bookmarks and by rate, December 29, 2026.",
    ),
  };
}
export function rankPanel({
  sample,
  live,
  site,
  base,
  displayTitle,
  t,
  e,
  num,
  rankingTable,
}) {
  const fixed = snapshot(rankingTable);
  const plot = rankingImage(site, t);
  const data = { fixed: { date: "2026-12-29", rows: fixed } };
  if (sample)
    data.live = {
      date: sample.date,
      rows: sample.rows.map(({ index, article, bookmarks, views }) => ({
        index,
        bookmarks,
        views,
        id: article.id,
        title: displayTitle(article),
      })),
    };
  const print = (value) => (value ? num(value) : t("不限", "Any"));
  const options = (items, label) =>
    items.map((v) => `<option value="${v}">${e(label(v))}</option>`).join("");
  const comparisons = cutoffs.map((min) => ({
    min,
    ...compareRanks(fixed, 50, min),
  }));
  const full = comparisons[0],
    million = comparisons.find((r) => r.min === 1000000);
  const first = full.byRate[0],
    biggest = full.byTotal[0];
  const sentence = t(
    `在 2026 年 12 月 29 日固定的 ${full.size} 篇 X 长文中，累计收藏前 50 和每千次曝光收藏数前 50 有 ${full.shared.length} 篇重合。只看曝光至少 100 万的 ${million.size} 篇，重合数变成 ${million.shared.length}。`,
    `In a fixed sample of ${full.size} X Articles on December 29, 2026, ${full.shared.length} posts made both top 50 lists by total bookmarks and bookmarks per 1,000 views. Among the ${million.size} posts with at least one million views, ${million.shared.length} made both lists.`,
  );
  const bar = (key) =>
    `<div id="rank-${key}"><span></span><div aria-hidden="true"><i></i></div><b></b></div>`;
  return `<section class="reading rank-panel" id="compare" data-base="${base}" data-app="${live}">
    <h2>${t("换个指标，会读到哪些不同的文章？", "Which articles would a different ranking surface?")}</h2>
    <p>${t("先选样本和最低曝光量，再从同一批文章里分别挑出收藏总数最多和每千次曝光收藏数最高的长文。", "Choose a sample and minimum view count. The two rankings use the same eligible posts, ordered by either total bookmarks or bookmarks per 1,000 views.")}</p>
    <div id="rank-interactive" hidden>
      <div class="rank-options">
        <label>${t("数据来源", "Sample")}<select id="rank-source">
          ${sample ? `<option value="live">${t("最新公开数据", "Latest public data")}</option>` : ""}
          <option value="fixed">${t("12 月 29 日 · 固定 935 篇", "Dec 29 · Fixed 935")}</option>
        </select></label>
        <label>${t("每份榜单", "List size")}<select id="rank-limit">${options(sizes.slice().reverse(), (k) => t("前 " + k, "Top " + k))}</select></label>
        <label>${t("最低曝光量", "Minimum views")}<select id="rank-min">${options(cutoffs, print)}</select></label>
      </div>
      <div class="rank-summary" role="status"><small id="rank-origin"></small><strong id="rank-score"></strong></div>
      <div id="rank-graph">${bar("total")}${bar("shared")}${bar("rate")}</div>
      <div id="rank-controls">
        <label>${t("查看文章", "Show entries")}<select id="rank-format">
          <option value="rate">${t("收藏率榜", "Highest bookmark rates")}</option>
          <option value="total">${t("累计收藏榜", "Most bookmarks")}</option>
          <option value="only">${t("仅收藏率榜有", "Only in the rate list")}</option>
          <option value="both">${t("两榜都有", "In both lists")}</option>
        </select></label>
        <button id="rank-share" type="button">${t("复制对照链接", "Copy comparison link")}</button>
      </div>
      <small id="rank-feedback" role="status"></small>
      <input hidden readonly id="rank-url" aria-label="${t("对照网址", "Comparison URL")}">
      <ul id="rank-list"></ul>
      <nav><button type="button" id="rank-more" hidden>${t("显示更多", "Show more")}</button>
        <a id="rank-build" class="cta" hidden></a></nav>
      <p class="hint">${t("收藏率按每千次曝光计算。使用最新数据可打开文章和制作书单，固定样本只保留行号与读数。复制的链接会保留筛选条件。", "Rates are per 1,000 views. Use the latest data for article links and reading lists. The fixed sample keeps row numbers and counts only. A copied link preserves the filters.")}</p>
    </div>
    <noscript><p>${t("开启 JavaScript 可调整筛选。下方固定样本表可直接阅读。", "Enable JavaScript for filters or use the fixed results below.")}</p></noscript>
    <script id="rank-data" type="application/json">${encodeIndex(data)}</script>
    <script type="module" src="${site}assets/rank-compare.js"></script>
  </section>
  <section class="reading practice" id="dec29">
    <div class="eyebrow">2026-12-29 · UTC+8</div>
    <h2>${t("提高最低曝光量，前 50 名的重合数怎样变化？", "How does a view threshold change the top 50?")}</h2>
    <p>${e(sentence)}</p>
    <figure class="study-plot" id="overlap-chart">
      <a class="zoom-study" href="${plot.url}"><img class="study-image" src="${plot.url}" alt="${e(plot.alt)}" width="1600" height="900" loading="lazy" decoding="async"></a>
      <figcaption>${e(plot.caption)} <a href="${plot.url}" download>${t("下载对照图", "Download comparison")} · PNG</a></figcaption>
    </figure>
    <div class="scroll-table" role="region" tabindex="0" aria-label="${t("前 50 名重合情况", "Top 50 overlap")}"><table>
       <caption>${t("两种指标各取前 50 名，固定样本", "Two lists of 50 from the same fixed sample")}</caption>
       <thead><tr><th>${t("最低曝光量", "Min. views")}</th><th>${t("符合条件", "Eligible")}</th><th>${t("重合篇数", "In both")}</th></tr></thead>
       <tbody>${comparisons.map((d) => `<tr><th scope="row">${print(d.min)}</th><td>${d.size}</td><td>${d.shared.length} / 50</td></tr>`).join("")}</tbody>
    </table></div>
    <p>${t(
      `累计榜第一名有 ${num(biggest.bookmarks)} 次收藏，按收藏率排第 ${biggest.rateRank}。收藏率第一名有 ${num(first.bookmarks)} 次收藏、${num(first.views)} 次曝光，按累计收藏排第 ${first.totalRank}。`,
      `The most bookmarked article had ${num(biggest.bookmarks)} bookmarks and ranked #${biggest.rateRank} by rate. The rate leader had ${num(first.bookmarks)} bookmarks on ${num(first.views)} views and ranked #${first.totalRank} by total bookmarks.`,
    )}</p>
    <p>${t("提高门槛会同时缩小样本。两份榜单各取 50 篇，占剩余文章的比例也随之变大。不能由此推断曝光导致收藏增加，或把某一种排行当成文章质量评判。", "Raising the threshold shrinks the pool, so a list of 50 covers a larger share of the remaining posts. The overlap cannot tell us whether exposure caused saves or which articles were better.")}</p>
    <p>${t("复算时先过滤 views 列，再分别按 bookmarks 和 bookmarks ÷ views 降序排列。不要先四舍五入。并列时按 row 升序，用两份前 50 的行号取交集。", "To reproduce, filter views first. Sort once by bookmarks and again by bookmarks divided by views. Use unrounded ratios and break ties by ascending row number. Count row IDs that occur in both top 50 lists.")}</p>
    <nav class="buttons"><a class="cta" download href="${site + rankingCSV}">${t("下载 935 行匿名数据", "Download 935 anonymous rows")}</a>
      <a href="#compare">${t("自己试一试", "Try the comparison")}</a>
      <a href="${live}tools/engagement-rate-calculator/">${t("计算一篇文章的收藏率", "Calculate one post’s rate")}</a></nav>
  </section>`;
}
