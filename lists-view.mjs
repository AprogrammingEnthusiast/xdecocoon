import { ageCSV, agePath } from "./age-study.mjs";
import { dailyLists } from "./lists.mjs";

export function readingLists({ rows, t, site, base }) {
  const stats = dailyLists(rows);
  const names = {
    total:t("累计榜", "Total"),
    mix:t("各取五篇", "Five each"),
    gain:t("净增榜", "Net gain"),
  };
  const steps = {
    total:t("每天取累计收藏最多的十篇。", "Take the ten highest bookmark totals each day."),
    mix:t("先取累计前五，再从净增榜顺次补足十篇，跳过当天已选的文章。", "Take the top five by total, then add five from the net gain ranking. Skip posts already picked that day."),
    gain:t("每天取收藏数比前一天增加最多的十篇。", "Take the ten largest bookmark increases since the previous day."),
  };
  const keys = Object.keys(names);
  const figure = key => {
    const {days,entries,authors,stayed} = stats[key];
    const label = t(`${entries} 篇不同文章，来自 ${authors} 位作者`,`${entries} distinct articles by ${authors} authors`);
    const answer = t(`有 ${stayed} 篇连续四天都在榜上。`,`${stayed} articles appear on all four lists.`);
    const grid = days.map((list, i) => {
      const date = "12-" + (26+i);
      const count = list.filter(r=>r.first).length;
      const items = list.map(({id,first})=>{
        const tip = first ? t("首次出现","first appearance") : t("曾经出现","repeat");
        return `<li class="${first ? "fresh" : "seen"}" aria-label="${id}, ${tip}" title="${id} · ${tip}">${id}</li>`;
      }).join("");
      return `<div class="list-row"><time datetime="2026-${date}">${date}</time><ol aria-label="${date}">${items}</ol><span>${t(`首次 ${count} 篇`,`${count} new`)}</span></div>`;
    }).join("");
    return `<figure id="list-${key}" aria-labelledby="tab-${key}">
      <figcaption><strong>${label}</strong> ${steps[key]}</figcaption>
      <div class="list-mesh">${grid}</div>
      <p class="hint">${answer}</p>
    </figure>`;
  };
  const total=stats.total.entries;
  const net=stats.gain.entries;
  const title=t("每天看榜单前十，四天能读到多少篇不同的长文？","How many different X Articles make the top ten over four days?");
  const intro=t(
    `2026 年 12 月 26 日至 29 日，固定这 ${rows.length} 篇 X 长文。每天看十篇，四天共 40 个位置。累计收藏榜出现了 ${total} 篇不同的文章，收藏净增榜有 ${net} 篇。后者有 ${stats.gainOnly} 篇从未进过这四天的累计前十。`,
    `From December 26 to 29, 2026, we ranked the same ${rows.length} X Articles each day. Across 40 top-ten slots, ${total} distinct posts appeared by total bookmarks and ${net} by net gain. Of those ${net}, ${stats.gainOnly} never made the top ten by total.`,
  );
  const controls = keys.map(key=>
    `<input id="mode-${key}" type="radio" name="reading-list" value="${key}" aria-controls="list-${key}"${key==="gain"?" checked":""}><label id="tab-${key}" for="mode-${key}">${names[key]}</label>`
  ).join("");
  return `<section class="reading reading-lists" id="four-days">
    <h2>${title}</h2><p>${intro}</p>
    <fieldset><legend>${t("选择一种读法","Choose a reading list")}</legend>
    ${controls}
    <p class="list-note">${t("每个数字代表 CSV 中一篇文章的编号。实心格表示这篇文章在所选榜单首次出现，空心格表示之前已出现。","Each number is a CSV entry. A solid tile marks the first appearance in this list. An outline marks a repeat.")}</p>
    ${keys.map(figure).join("")}</fieldset>
    <p>${t(
      `先看累计前五，再从净增榜补五篇，四天能看到 ${stats.mix.entries} 篇不同文章，来自 ${stats.mix.authors} 位作者。两份完整前十榜单每天重合的篇数依次为 ${stats.overlap.join("、")}。`,
      `Reading five posts from each ranking yields ${stats.mix.entries} distinct articles by ${stats.mix.authors} authors over four days. The two full top tens shared ${stats.overlap.slice(0,3).join(", ")} and ${stats.overlap[3]} posts on successive days.`
    )}</p>
    <details><summary>${t("如何用五日数据复算？","How to reproduce the lists from five readings")}</summary>
    <ol>
      <li>${t("下载五日数据，保留全部 478 行。A 列是文章编号，B 列按作者账号分组。D 至 H 列为北京时间 12 月 25 日至 29 日的累计收藏。","Keep all 478 rows. Column A is the entry number, B is the author account group, and D through H give total bookmarks on December 25–29, UTC+8.")}</li>
      <li>${t("分别用 E 到 H 列排出四天的累计榜，用 E−D、F−E、G−F、H−G 排出净增榜。都从大到小排序，同分时编号小的在前。","Rank columns E through H separately for totals. For net gains, rank E−D, F−E, G−F and H−G. Sort from largest to smallest, breaking ties by smaller entry number.")}</li>
      <li>${t("每种读法单独计算。把四天的入选行合起来，分别对 A、B 两列去重计数。隔天再次出现也算重复。例如 7 号在净增榜第二天落选，第三天回榜，仍只算一篇。","For each approach, combine its four daily lists. Count distinct values in A and in B separately. Entry 7 dropped out of the net gain list on day two and returned on day three. It still counts once.")}</li>
    </ol></details>
    <p class="hint">${t("只比较本站固定样本的榜单位置，不代表实际阅读人数或内容质量。每日采样间隔不一定刚好 24 小时，同一账号可能发布多篇长文。","These are list positions in a selected sample. They measure neither readership nor quality. Readings can be more or less than 24 hours apart. One account may publish several articles.")}</p>
    <div class="buttons"><a download class="cta" href="${site + ageCSV}">${t("下载五日数据 · CSV","Five-day CSV")}</a>
    <a href="${base + agePath}#citation">${t("样本出处与引用方式","Source and citation")}</a>
    <a href="${base}trends/">${t("看今天的净增榜","Latest net gains")}</a></div>
  </section>`;
}
