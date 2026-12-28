// A rolling public extract. The two-day and three-day lists intentionally
// have separate denominators. Only the latter can measure repeat appearances.
import { compare, previousDay, samples } from "./analysis.mjs";
import { createHash } from "node:crypto";

export const dailyCSV = "data/daily-x-article-bookmarks.csv";
const columns = [
  "from_utc8", "to_utc8", "x_post", "bookmarks_before", "bookmarks_after",
  "views_before", "views_after", "net_bookmarks", "position_by_net", "position_by_total",
  "prior_utc8", "bookmarks_prior", "views_prior", "previous_net",
  "previous_position_matched", "latest_position_matched",
];
const positions = rows => new Map(rows.map((v,i) => [v.id,i+1]));

export function dailyDownload(report) {
  if (!report?.complete) return null;
  const prior = previousDay(report.from);
  const closed = [];
  const totals = positions(report.cumulative);
  for (const row of report.change) {
    const sample = samples(row.article).find(([d]) => d === prior);
    if (sample) closed.push({id: row.id, earlier: [sample[1], row.before, sample[2], row.viewsBefore],
      later: [row.before, row.after, row.viewsBefore, row.viewsAfter]});
  }
  const rank = key => compare(closed.map(r => ({id:r.id,values:r[key]})))?.change || [];
  const previous = rank("earlier"), latest = rank("later");
  const before = positions(previous), after = positions(latest);
  const subset = new Map(previous.map(p => [p.id,p]));
  const repeated = report.change.filter(({id}) => before.get(id) <= 10 && after.get(id) <= 10);
  const rankings = new Map();
  const rows = report.change.map((row,i) => {
    const {id,article} = row;
    if (!/^[1-9]\d{0,23}$/.test(id) || !/^\w{1,15}$/.test(article.handle))
      throw Error("Invalid public post");
    const earlier = subset.get(id);
    rankings.set(id, {net: i + 1, total: totals.get(id)});
    return [report.from, report.to, `https://x.com/${article.handle}/status/${id}`,
      row.before,row.after,row.viewsBefore,row.viewsAfter,row.delta,i+1,totals.get(id),
      ...(earlier
        ? [prior,earlier.before,earlier.viewsBefore,earlier.delta,before.get(id),after.get(id)]
        : Array(6).fill(""))];
  });
  const csv = [columns,...rows].map(row=>row.join(",")).join("\r\n")+"\r\n";
  const version = createHash("sha256").update(csv).digest("hex");
  const example = closed.length >= 10 ? repeated[0] : null;
  return {
    csv, version, rankings,
    coverage: (closed.length ? prior : report.from) + "/" + report.to,
    prior, matched: closed.length, stayed: closed.length >= 10 ? repeated.length : null,
    example: example ? { ...example, prior: subset.get(example.id).before } : null,
  };
}

export function dailyEvidence({
  data, report, site, base, publisher, t, e, num, displayTitle, post, sectionLink,
}) {
  if (!data) return {html:"",schema:{}};
  const {prior,matched,stayed,example,coverage,version} = data;
  const {from,to} = report;
  const intro = t(
    `从 ${from} 到 ${to}，这份数据包含 ${num(report.total)} 篇 X 长文的两次收藏与曝光读数、收藏净变化，以及按收藏总数和净变化排列的名次。`,
    `Two readings of bookmarks and views, net bookmark changes and both rankings for ${num(report.total)} X Articles from ${from} to ${to}.`,
  );
  const matchedText = stayed === null ? "" : t(
    `${prior} 至 ${to} 有 ${num(matched)} 篇长文连续三天取到读数。只用这批文章重排两次净增榜，${from} 的前十中有 ${stayed} 篇在 ${to} 仍排前十。`,
    `We tracked ${num(matched)} articles on all three days from ${prior} to ${to}. Using only these articles, ${stayed} of the previous top 10 by net change on ${from} also reached the top 10 on ${to}.`,
  );
  const values = example ? [example.prior,example.before,example.after].map(num).join(" → ") : "";
  const detail = example
    ? `<p>${t("连续上榜的例子", "An article on both lists")} · ${sectionLink(post(example.article),displayTitle(example.article))}<br>${t("三次收藏读数", "Bookmark counts")} · ${values}</p>`
    : "";
  const examplePanel = matchedText
    ? `<section class="reading" id="retention"><h2>${t("连续两次收藏净增前十，有多少长文留榜？","Do the same X Articles lead bookmark growth two days in a row?")}</h2>
      <p>${matchedText}</p>${detail}
      <p class="hint">${t("上表只需两天读数。这里还要求前一天有记录，两份榜单的入选范围可能不同。","The table above needs two days of data. Requiring one more day can change both the sample and the rankings.")}</p></section>`
    : "";
  const url=base+"trends/", file=site+dailyCSV;
  const name=t("X 长文每日收藏与曝光数据","Daily bookmarks and views for X Articles");
  const terms=url+"#citation";
  const html=examplePanel+`<section class="reading" id="data">
    <h2>${name}</h2>
    <p>${intro}</p>
    <a class="cta" download href="${file}">${t("下载当期数据","Download current data")} · CSV</a>
    <details class="csv-instructions"><summary>${t("如何用表格复算？","How can I reproduce the rankings?")}</summary>
      <p>${t("每行对应一篇原帖。按 I 列和 J 列分别筛出名次 1 到 10，数一数同时入选的行，就能复算净增榜和累计榜的重合篇数。","Each row is one post. Count rows with positions 1–10 in both columns I and J to check the overlap between the net change and total bookmark lists.")}</p>
      <p>${t("有第三天记录时，K 至 P 列给出更早的读数和重排名次。先排除空白，再数 O、P 两列都在前十的行。空白表示缺少读数，不能填成零。","For three-day comparisons use columns K–P. Exclude blank cells, then count rows with positions 1–10 in both O and P. Blanks mean missing readings.")}</p>
    </details>
    <p id="citation" class="hint">${t("文件随采样更新。复算或引用请保存文件并标注 X破茧、本页网址、样本数、采样日期和版本。原帖权利归原作者。","The file changes with each sample. Save a copy and cite xdeCocoon, this page, sample size, dates and version. Original authors retain their rights.")}<br>${e(coverage)} · UTC+8 · SHA-256 <code>${version.slice(0,12)}</code></p>
  </section>`;
  const dataset={
    "@type":"Dataset", "@id":url+"#data",name,url:url+"#data",creator:publisher,
    description:intro, temporalCoverage:coverage, version, isAccessibleForFree:true,
    measurementTechnique:t("在相邻的北京时间自然日读取经 FxEmbed 提供的 X 公开计数。","Public X counters via FxEmbed on adjacent calendar dates in UTC+8."),
    variableMeasured:["bookmarks","views","net_bookmarks","position_by_net","position_by_total"],
    license:terms, distribution:{"@type":"DataDownload",contentUrl:file,encodingFormat:"text/csv",license:terms},
  };
  return {html,schema:{hasPart:dataset}};
}
