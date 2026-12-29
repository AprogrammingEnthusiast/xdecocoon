import { ageCSV, agePath } from "./age-study.mjs";
import { ratesPath } from "./rates.mjs";

export function publishAge({
  data, links, publisher, base, site, t, e, page, hero, sectionLink, crumbFor, idName,
  post, displayTitle, researchPath, num, version, figure,
}) {
  const { all, older: old, younger, intervals, cutoffs, withoutWriters } = data;
  const url = base + agePath;
  const usage = url + "#citation";
  const pct = (n, total) => (100*n/total).toFixed(1) + "%";
  const signed = x => (x>0 ? "+" : "") + num(x);
  const ageTitle = t("老文章的收藏变化","Bookmarks on older articles");
  const title = t("发布 90 天后，X 长文的收藏还会增长吗？","Do X Articles still gain bookmarks after 90 days?");
  const intro = t(
    `2026 年 12 月 25 日至 29 日，${old.n} 篇截至期末已发布至少 90 天的 X 长文里，有 ${old.up} 篇收藏净增。其中两篇贡献了这 ${old.up} 篇增量的 ${old.share.toFixed(1)}%。`,
    `From Dec 25 to 29, 2026, ${old.up} of ${old.n} X Articles aged 90+ days at the end gained bookmarks. Two posts accounted for ${old.share.toFixed(1)}% of those gains.`,
  );
  const band = (label, r) => {
    const ratio = pct(r.up,r.n);
    return `<div class="rate-line"><span>${e(label)} · ${r.up} / ${r.n}</span><b>${ratio}</b><span aria-hidden="true"><i style="width:${ratio}"></i></span></div>`;
  };
  const table = (caption,heads,rows) =>
    `<div class="scroll-table" role="region" tabindex="0" aria-label="${e(caption)}"><table>
    <caption>${e(caption)}</caption><thead><tr>${heads.map(text=>`<th scope="col">${e(text)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([key,...v])=>`<tr><th scope="row">${e(String(key))}</th>${v.map((x,i)=>`<td data-label="${e(heads[i+1])}">${e(String(x))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const begin = crumbFor(ageTitle) + hero(idName+" · "+t("固定样本研究","Fixed sample study"),title,intro) +
    `<p class="guide-credit">${t("X破茧研究","Research by xdeCocoon")} · <time datetime="2026-12-29">2026-12-29</time> · UTC+8</p>
     <figure class="reading rate-compare"><figcaption>${t("有多少篇文章的期末收藏高于期初？","What share ended with more bookmarks?")}</figcaption>
     ${band(t("发布不足 90 天","Under 90 days"),younger)}
     ${band(t("已发布至少 90 天","90 days or older"),old)}
     <p>${t(`连续五天都有读数的 ${all.n} 篇文章，来自 ${all.authors} 位作者。按 12 月 29 日与原帖发布日期的日历日差分组。本站偏向收录高收藏文章，结果仅描述这个样本。`,
       `All ${all.n} articles from ${all.authors} authors have five readings. Age is the difference between the original publication date and December 29. This archive favors highly bookmarked posts. The results describe this sample only.`)}</p></figure>
     <nav class="jump"><a class="cta" download href="${site + ageCSV}">${t("下载 478 行数据 · CSV","Download all 478 rows · CSV")}</a>
     ${sectionLink(researchPath+"#four-days",t("用这份数据对照四天的榜单","Compare four daily lists using this file"))}<a href="#examples">${t("哪两篇？","Which two?")}</a><a href="#sensitivity">${t("换个天数看","Other cutoffs")}</a><a href="#method">${t("如何复算","Reproduce")}</a></nav>`;

  const split = table(t("按首尾两次读数比较 · 12 月 25 日至 29 日","Endpoint comparison · Dec 25–29"),
    [t("文章年龄","Post age"),t("增加","Up"),t("持平","Flat"),t("减少","Down"),t("变化中位数","Median change")],
    [younger,old,all].map((r,i)=>[
      [t("不足 90 天","Under 90 days"),t("至少 90 天","90+ days"),t("全部","All posts")][i],r.up,r.flat,r.down,signed(r.median),
    ]));
  const leaders = old.leaders.map(r => {
    const a = links.get(r.id);
    const label = t(`第 ${r.id} 行，${r.age} 天`,`Entry ${r.id}, ${r.age} days`);
    const name = a ? sectionLink(post(a),displayTitle(a)) + " · @" + e(a.handle) : "";
    return `<li><div class="source-by">${e(label)} · ${signed(r.net)}</div>
      ${name ? `<h3>${name}</h3>` : ""}
      <p>${t("12 月 25 日至 29 日","Dec 25–29")} · ${r.counts.map(num).join(" → ")}</p></li>`;
  }).join("");
  const examples = `<section class="guide-sources" id="examples"><h2>${t("两篇长文怎样改变了合计数？","How did two articles change the total?")}</h2>
    <p>${t(`在 ${old.n} 篇旧文中，${old.n-old.up} 篇收藏持平或减少，变化中位数为 ${num(old.median)}。把所有涨跌都算进去，全组仍然净增 ${num(old.net)} 次。下面是净增最多的两篇。`,
      `Of ${old.n} older articles, ${old.n-old.up} finished flat or lower. The median change was ${num(old.median)}. Including all gains and losses, the group still gained ${num(old.net)} bookmarks. These two posts gained the most.`)}</p>
    ${figure.html}
    <ol>${leaders}</ol>
    <p>${t(`只看收藏增加的 ${old.up} 篇，两篇合计增加 ${num(old.top)} 次，占正增长合计 ${num(old.positive)} 次的 ${old.share.toFixed(1)}%。再把这两篇从旧文组拿掉，其余 ${old.n-2} 篇的涨跌相抵，合计为 ${num(old.net-old.top)} 次。`,
      `Across the ${old.up} posts that rose, the two leaders contributed ${num(old.top)} of ${num(old.positive)} positive net gains (${old.share.toFixed(1)}%). Remove them from the older group and the other ${old.n-2} posts had a combined change of ${num(old.net-old.top)} bookmarks.`)}</p></section>
    ${split}`;
  const tests = table(t("改动分组门槛 · 各行存在重叠，不能相加","Alternative cutoffs · Groups overlap"),
    [t("至少","Minimum age"),t("文章数","Articles"),t("增加篇数","Gainers"),t("前两篇占增量","Top two share of gains")],
    cutoffs.map(r=>[r.days+t(" 天"," days"),r.n,r.up,r.share.toFixed(1)+"%"]));
  const daily = table(t("同一组 223 篇旧文，按相邻采样日比较","The same 223 older posts on successive days"),
    [t("日期","Dates"),t("增加篇数","Gainers"),t("持平篇数","Unchanged"),t("减少篇数","Decliners"),t("正增长合计","Sum of gains")],
    intervals.map((r,i)=>[t(`12 月 ${25+i}–${26+i} 日`,`Dec ${25+i}–${26+i}`),r.up,r.flat,r.down,num(r.positive)]));
  const limits = `<section id="sensitivity" class="rates-topics">
    <h2>${t("换成 60 天或 120 天，结论会变吗？","Does the result hold at 60 or 120 days?")}</h2>
    <p>${t("换门槛后，同两篇文章在三组里都领先，占比随分组而变。90 天是本次分析的分界，无法由此推断文章的有效期。","The same two entries lead at all three cutoffs. Their share changes with the group. The 90-day split is an analytical choice and tells us little about the lifespan of any individual article.")}</p>
    ${tests}
    <details class="adjacent tool-data"><summary>${t("若排除两位作者的全部旧文呢？","What if we remove both writers entirely?")}</summary>
    <p>${t(`这 ${old.n} 篇来自 ${old.authors} 位作者。两位领先作者合计写了 ${old.n-withoutWriters.n} 篇。全部排除后，剩下 ${withoutWriters.n} 篇里有 ${withoutWriters.up} 篇增加，合计净变化为 ${signed(withoutWriters.net)} 次。只排除两篇文章和排除两位作者，会得到不同答案。`,
      `The ${old.n} older posts represent ${old.authors} authors. The two leading writers contributed ${old.n-withoutWriters.n} of those posts. Removing all of their work leaves ${withoutWriters.n} posts. Of these, ${withoutWriters.up} gained bookmarks and the combined change was ${signed(withoutWriters.net)}. Removing two authors gives a different result from removing two posts.`)}</p></details>
    <details class="adjacent tool-data"><summary>${t("把五次读数拆成四个相邻区间","Inspect all four intervals")}</summary>
    <p>${t("每个区间重新判断增减。某篇先减后增时，每天只加正数会忽略跌幅，不能用这些行相加重算首尾增量。","An article can fall one day and recover the next. Summing only positive daily changes ignores those falls. Use the endpoints for the full period.")}</p>
    ${daily}</details></section>`;

  const technique = t(
    "原帖公开计数由 FxEmbed 读取，按北京时间自然日记录。每篇取 12 月 29 日的收藏数减去 25 日的收藏数。不同文章的采样时刻不同，跨度未必恰好是 96 小时。",
    "Public X post counts were read via FxEmbed on UTC+8 dates. Subtract December 25 bookmarks from December 29 for each post. Samples were collected at different times and may span more or less than 96 hours.",
  );
  const method = `<section class="reading" id="method"><h2>${t("如何复算这组数字","How to reproduce this study")}</h2>
    <p>${e(technique)}</p><ol>
      <li>${t("沿用首份研究的 478 个行号，逐行核对前三日的收藏和曝光。原文日期按 UTC+8 计算。同一账号忽略大小写后共用一个作者组编号。","Keep all 478 entry numbers from the earlier study. Check the first three days of bookmarks and views against those rows. Original publication dates use UTC+8. Author groups combine handles regardless of case.")} ${sectionLink(researchPath,t("首份研究与三天数据","Earlier study and three-day data"))}</li>
      <li>${t("筛选年龄列 C 大于等于 90 的记录。N 列等于 H 列减 D 列。正数相加得到 13,444，前两大正数之和除以它得到 93.4%。","Filter column C for ages of at least 90 days. Column N is H minus D. Sum the positive values to get 13,444, then divide the two largest gains by that sum to obtain 93.4%.")}</li>
      <li>${t("计算中位数和整组净变动时保留零与负数。逐日变化反映两次累计数的差，无法区分新增收藏、取消收藏和计数修正。","Retain zeroes and declines for the median and group total. Counter differences cannot separate new saves, removals and count revisions.")}</li>
    </ol>
    <p>${t("样本来自本站收录的 X 原生长文，同一作者可能有多篇。选题、作者、既有曝光和发布时间都有差异。这五次观测无法解释增长原因，也不能预测一篇新文在 90 天后的表现。","This is a selected sample of native X Articles. Writers recur. Topics, existing exposure and publication dates vary. Five observations cannot identify why counts changed or predict how a new article will perform in 90 days.")} ${sectionLink("method/",t("收录规则","Selection rules"))}</p>
    </section>
    <section id="citation" class="reading"><h2>${t("数据与引用","Data and citation")}</h2>
    <p>${t("引用时请注明 X破茧、本页链接、2026 年 12 月 25 日至 29 日和所用分组。CSV 可用于复算和引用，保留行号、作者组、发布时间距期末的天数及公开计数。原文和图片权利归各自权利人。","Credit xdeCocoon, link here and specify the Dec 25–29, 2026 window and cohort. The CSV supports verification and citation. It contains row and writer group numbers, ages in days and public counts. Original texts and images belong to their respective owners.")}</p>
    <p>${t("数据版本","Data version")} · ${version.slice(0,16)}</p>
    <p>${sectionLink("guides/how-to-use-github/#checks",t("在 GitHub 下载这份表格，核对第 1 和第 4 条数据","Download this table from GitHub and check entries 1 and 4"))}</p></section>
    <nav class="jump">${sectionLink("trends/",t("当日收藏变化","Daily changes"))}${sectionLink(ratesPath,t("每千次曝光收藏数","Bookmarks per 1,000 views"))}</nav>`;
  page(agePath, title + " | " + idName, intro, begin + examples + limits + method, {
    "@type":"WebPage",
    mainEntity: {
      "@type":"Dataset","@id":url+"#sample", name:title, description:intro,
      image:figure.url,
      url, license:usage, creator:publisher, temporalCoverage:"2026-12-25/2026-12-29",
      datePublished:"2026-12-29",isAccessibleForFree:true, inLanguage:t("zh-CN","en"),
      measurementTechnique:technique, variableMeasured:["age_days_20261229","bookmarks","views","net_bookmarks"],
      version, isBasedOn: base + researchPath,
      distribution:{"@type":"DataDownload",contentUrl:site+ageCSV,encodingFormat:"text/csv",license:usage},
    },
  },null,ageTitle);
}
