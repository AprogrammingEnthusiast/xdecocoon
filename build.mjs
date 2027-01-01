import { homeScript } from "./archive-language.mjs";
import {workshop, renderWorkshop, promptSheet} from "./source-workshop.mjs";
import { rankingCSV, rankingImage } from "./rank-page.mjs";
import { publishLessons, lessonCSV, startingFile } from "./hands-on.mjs";
import { auditFile, auditSkill } from "./agent-examples.mjs";
import { finderPath, publishFinder } from "./finder-page.mjs";
import { citeArticle, citePath, publishCitation } from "./cite-page.mjs";
import { studyFigures } from "./study-figures.mjs";
import { dailyCSV, dailyDownload } from "./daily-data.mjs";
import { toolStudy, toolCSV, toolPath } from "./tool-study.mjs";
import { guidePath, guideIndex, publishGuide, readingGuides, publishReadingGuides } from "./guide.mjs";
import { authorReading } from "./author-reading.mjs";
import { articleFeed } from "./feed.mjs";
import {
  bookmarkRates, fixedRates, rateTable, ratesPath, ratesCSV, fixedCSV,
} from "./rates.mjs";
import { agePath, ageCSV, ageStudy } from "./age-study.mjs";
import { publishAge } from "./age-page.mjs";
import { publishRates } from "./rates-page.mjs";
import { publishReports } from "./reports.mjs";
import { readingPair } from "./readings.mjs";
import {
  bookmarkRanges,
  readerCopy,
  articleName,
  otherEdition,
  digest,
  readPrevious,
  pageRecord,
  coverThumbnail,
  editorialContent,
  topicNames,
  timestamp,
  excerpt,
} from "./publishing.mjs";
import {
  compare,
  daily,
  topicChanges,
  followUp,
  groupStats,
  ranks,
  relatedIndex,
  samples,
  dayAt,
  previousDay,
} from "./analysis.mjs";
import {
  appendFileSync,
  readFileSync,
  mkdirSync,
  existsSync,
  writeFileSync,
  cpSync,
  rmSync,
} from "node:fs";
const site = (
  process.env.SITE_URL || "https://articles.xdecocoon.com/"
).replace(/\/*$/, "/");
const icon = site + "assets/xdecocoon-512.png";
const app = (process.env.APP_URL || "https://xdecocoon.com").replace(
  /\/+$/,
  "",
);
const publisher = {
  "@type": "Organization",
  "@id": app + "/#publisher",
  name: "xdeCocoon",
  alternateName: "X破茧",
  url: app + "/",
  logo: icon,
};
if (
  !/^https:\/\/[a-zA-Z0-9.-]+\/[a-zA-Z0-9./_-]*$/.test(site) ||
  !/^https:\/\/[a-zA-Z0-9.-]+$/.test(app)
)
  throw Error("Invalid site URL");
async function load() {
  if (process.env.ARCHIVE_FEED && !process.env.GITHUB_ACTIONS)
    return JSON.parse(readFileSync(process.env.ARCHIVE_FEED, "utf8"));
  const res = await fetch(app + "/api/articles", {
    signal: AbortSignal.timeout(30000),
    redirect: "error",
  });
  if (!res.ok) throw Error("Article feed returned " + res.status);
  return res.json();
}
const { items, industryNames = {}, rules, full, partial } = await load();
const study = JSON.parse(
  readFileSync(new URL("./research/2026-12-26.json", import.meta.url), "utf8"),
);
const panelCsv = readFileSync(
  new URL("./research/2026-12-27.csv", import.meta.url),
  "utf8",
);
const panel = followUp(panelCsv, study);
const ageTable = readFileSync(new URL("./research/2026-12-29-age.csv", import.meta.url), "utf8")
  .trim().replace(/\r?\n/g, "\r\n") + "\r\n";
const age = ageStudy(ageTable, panelCsv);
const fixedTable = readFileSync(new URL("./research/2026-12-28-rates.csv", import.meta.url), "utf8");
const baseline = fixedRates(fixedTable);
const rankingTable=readFileSync(new URL("./research/2026-12-29-ranking.csv",import.meta.url),"utf8").replaceAll("\r","");
const toolLabels = readFileSync(new URL("./research/2026-12-28-tools.csv", import.meta.url), "utf8");
const toolReport = toolStudy(toolLabels, baseline);
const panelPath = "data/2026-12-25-to-27.csv";
if (
  !Array.isArray(items) ||
  !items.length ||
  !Number.isSafeInteger(rules?.bookmarks) ||
  !Number.isSafeInteger(rules?.views) ||
  items.some(
    (a) =>
      !/^\d{1,24}$/.test(a.id) ||
      !a.title ||
      !a.summary ||
      !/^\w{1,15}$/.test(a.handle) ||
      !Array.isArray(a.tags) ||
      a.tags.some(
        (t) =>
          typeof t !== "string" ||
          !t.trim() ||
          /[\/\\\x00-\x1f]/.test(t) ||
          /^\.{1,2}$/.test(t),
      ) ||
      ![a.sampled, a.created, a.bookmarks, a.views].every(
        (n) => Number.isSafeInteger(n) && n >= 0,
      ),
  )
)
  throw Error("Invalid article feed");
if (new Set(items.map((a) => a.id)).size !== items.length)
  throw Error("Duplicate post");
items.sort(
  (a, b) =>
    b.bookmarks - a.bookmarks ||
    b.added - a.added ||
    Number(BigInt(b.id) - BigInt(a.id)),
);
// Only hash source data. Link availability is published by this archive itself.
const revision = digest(
  JSON.stringify({
    site,
    app,
    generator: process.env.GITHUB_SHA,
    items: items.map(({ archived, ...a }) => a),
    industryNames,
    rules,
    full,
    partial,
    study,
    panelCsv,
    fixedTable,
    rankingTable,
    toolLabels,
  }),
);
const previous = await readPrevious(site);
if (
  process.env.GITHUB_EVENT_NAME === "schedule" &&
  process.env.GITHUB_OUTPUT &&
  previous.revision === revision
) {
  console.log("Archive is up to date.");
  process.exit(0);
}
const pages = {},
  publishedAt = timestamp(new Date());
const report = daily(items, full);
const changes = topicChanges(report);
const sectionsAvailable = [
  "industries",
  "authors",
  "trends",
  "guide",
  "reading-guides",
  "advanced-search",
  "cite",
  "bookmark-rates",
  "study-article-age",
  "study-2026-12-26",
  "atom",
];
const archiveStats = groupStats(items);
const researchPath = "research/2026-12-26/";
const csvPath = "data/2026-12-26.csv";
const byId = new Map(items.map((a) => [a.id, a]));
const ageLinks = new Map();
for (const row of age.older.leaders) {
  const article = byId.get(study.examples[row.id]);
  if (article) ageLinks.set(row.id, article);
}
const historical = compare(
  study.pairs.map((values, i) => ({
    id: String(i + 1),
    values,
    article: byId.get(study.examples[i + 1]),
  })),
);
const out = "_dist/";
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
cpSync("assets", out + "assets", { recursive: true });
emit("assets/find-articles.js",readFileSync(new URL("./finder.mjs",import.meta.url),"utf8").replace('"./cite.mjs"','"./cite.js"'));
emit("assets/cite.js",readFileSync(new URL("./cite.mjs",import.meta.url),"utf8"));
// Keep the stable path for older HTML while updating the browser cache key
// whenever the actual style rules change, independent of sitemap dates.
const stylesheet = site + "assets/site.css?v=" + digest(readFileSync(out + "assets/site.css")).slice(0, 16);
const e = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const iso = (n) => new Date(n * 1000).toISOString();
const stamp = (n) =>
  new Date((n + 28800) * 1000).toISOString().slice(0, 16).replace("T", " ");
const num = (n) => (n == null ? "—" : n.toLocaleString("en-US"));
const pageSize = 24;
const post = (a) => "articles/" + a.id + "/";
const topicKey = (tag) => encodeURIComponent(tag).replaceAll("'", "%27");
const topic = (tag) => "industries/" + topicKey(tag) + "/";
const xurl = (a) => "https://x.com/" + a.handle + "/status/" + a.id;
const groups = [...new Set(items.flatMap((a) => a.tags))]
  .map((t) => [t, items.filter((a) => a.tags.includes(t))])
  .sort((a, b) => b[1].length - a[1].length);
const byAuthor = new Map();
for (const a of items) {
  const key = a.handle.toLowerCase();
  if (!byAuthor.has(key)) byAuthor.set(key, []);
  byAuthor.get(key).push(a);
}
const author = (a) => "authors/" + a.handle.toLowerCase() + "/";
const links = [];
const globalRanks = ranks(items);
// Only these public topic paths exist on the main site. Other classifications
// still have a real next step in the main site's daily results.
const liveTopics = new Map([
  ["人工智能","ai"],["软件开发","software-development"],["效率工具","productivity"],
  ["个人成长","personal-growth"],["内容创作","content-creation"],["增长营销","marketing"],
  ["独立创业","entrepreneurship"],["心理学","psychology"],["学习方法","learning"],["自动化工具","automation"],
]);
const relatedTo = relatedIndex(items, groups, a =>
  readerCopy(a, true).heading + " " + readerCopy(a, false).heading);
const groupInfo = new Map(
  groups.map(([key, rows]) => [
    key,
    { ...groupStats(rows), ranks: ranks(rows) },
  ]),
);
const profiles = [...byAuthor.values()].sort(
  (a, b) => b.length - a.length || b[0].bookmarks - a[0].bookmarks,
);
const profileCount = profiles.filter((g) => g.length > 1).length;
const brand =
  '<img src="' +
  site +
  'assets/xdeCocoon.svg" alt="" width="36" height="29"><span><svg aria-hidden="true" viewBox="1.254 2.25 21.573 19.5" fill="currentColor"><path fill-rule="evenodd" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817-5.966 6.817H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zM17.083 19.77h1.833L7.084 4.126H5.117z"/></svg>deCocoon</span>';
const cover = (a) =>
  a.cover === "/covers/" + a.id + ".svg"
    ? app + a.cover
    : /^media\/[a-zA-Z0-9._-]+$/.test(a.cover)
      ? (existsSync(a.cover) ? site : app + "/") + a.cover
      : /^https:\/\/pbs\.twimg\.com\//.test(a.cover)
        ? a.cover
        : null;
cpSync("media", out + "media", { recursive: true });
function emit(file, data) {
  mkdirSync(out + file.slice(0, file.lastIndexOf("/") + 1), {
    recursive: true,
  });
  writeFileSync(out + file, data);
}
const proof = process.env.XDE_INDEXNOW_KEY;
if (proof) {
  if (!/^[a-f0-9]{32}$/.test(proof))
    throw Error("Invalid IndexNow configuration");
  emit(proof + ".txt", proof);
}
const dailyExtract = dailyDownload(report);
if (dailyExtract) emit(dailyCSV, dailyExtract.csv);
const rateSample = bookmarkRates(items, full);
const table = rateSample ? rateTable(rateSample, site, topic, xurl) : null;
if (table) emit(ratesCSV, table);
emit(ageCSV, ageTable);
emit(fixedCSV, fixedTable);
emit(rankingCSV,rankingTable);
emit("assets/rank-compare.js",readFileSync(new URL("./rank-compare.mjs",import.meta.url),"utf8"));
emit(lessonCSV,startingFile(age.rows));
emit(toolCSV, toolReport.csv);
emit(panelPath, panelCsv.trim().replace(/\r?\n/g, "\r\n") + "\r\n");
emit(
  csvPath,
  [
    "entry," + study.columns.join(","),
    ...study.pairs.map((row, i) => [i + 1, ...row].join(",")),
  ].join("\r\n") + "\r\n",
);
for (const en of [false, true]) {
  const t = (zh, eng) => (en ? eng : zh),
    lang = t("zh-CN", "en"),
    base = site + t("", "en/"),
    other = site + t("en/", ""),
    home = site + t("zh/", ""),
    otherHome = site + t("", "zh/");
  // Only home URLs change. Keep every published article, tool and guide URL.
  const localized = path => path ? base + path : home;
  const liveHome = app + t("/zh/", "/");
  const industry = (k) => (en ? industryNames[k] || k : k);
  const summary = (a) => (en && a.summaryEn ? a.summaryEn : a.summary);
  const idName = t("X破茧", "xdeCocoon"),
    archive = t("长文索引", "Article archive");
  const live = app + t("/", "/en/");
  const figures=new Map(studyFigures({baseline,age,toolReport},en).map(plot=>{
    const url=site+plot.file;
    const html=`<figure class="study-plot" id="data-figure">
      <a class="zoom-study" href="${url}" aria-label="${t("查看原尺寸图表","View full-size chart")}">
        <img class="study-image" src="${url}" alt="${e(plot.alt)}" width="1600" height="900" loading="lazy" decoding="async">
      </a>
      <figcaption>${e(plot.caption)}
        <a href="${url}" download>${t("下载图表","Download chart")} · PNG</a>
      </figcaption>
    </figure>`;
    return [plot.path,{url,alt:plot.alt,caption:plot.caption,html}];
  }));
  const method = t(
    "文章收录与作者晋级",
    "Article selection and author tracking",
  );
  const appLink =
    '<a class="cta" href="' +
    liveHome +
    '">' +
    t("探索首页 ↗", "Explore ↗") +
    "</a>";
  const logo =
    '<a class="brand" href="' +
    home +
    '" aria-label="xdeCocoon">' +
    brand +
    "</a>";
  const top = '<a href="' + home + '">' + archive + "</a>";
  const badges = (a) =>
    '<div class="tags">' +
    a.tags
      .map(
        (k) => '<a href="' + base + topic(k) + '">' + e(topicName(k)) + "</a>",
      )
      .join("") +
    "</div>";
  const meta = (a) => {
    const href =
      byAuthor.get(a.handle.toLowerCase()).length > 1
        ? base + author(a)
        : "https://x.com/" + a.handle;
    return (
      '<div class="by"><a rel="author" href="' +
      href +
      '">' +
      e(a.name) +
      " · @" +
      e(a.handle) +
      '</a><time datetime="' +
      e(a.date) +
      '">' +
      e(a.date) +
      "</time></div>"
    );
  };
  // List readers can follow the number directly to the dated observations
  // for this exact post. The article title still opens the archive summary.
  const stats = (a, listing) => {
    const label = t("收藏 ", "Bookmarks ") + num(a.bookmarks);
    const title = t("在 X破茧查看收藏与曝光记录", "See bookmark and view history on xdeCocoon");
    const count = listing
      ? `<a data-main-history="" href="${liveHome}trends/${a.id}/" aria-label="${e(label + " · " + title + " · " + displayTitle(a))}">${e(label)} <span aria-hidden="true">↗</span></a>`
      : `<b>${e(label)}</b>`;
    return `<div class="stats">${count}<span>${t("曝光 ", "Views ")}${num(a.views)}</span></div>`;
  };
  const dailyLabel = t("每日收藏变化", "Daily changes");
  const authorsLabel = t("作者索引", "Authors"),
    topicLabel = t("行业索引", "Industries");
  const researchLabel = t("收藏榜研究", "Research");
  const homeImage = site + "assets/share-" + t("zh", "en") + ".png";
  const sectionLink = (path, text) => `<a href="${localized(path)}">${e(text)}</a>`;
  const studyImage = site + "assets/study-20261226-" + t("zh", "en") + ".png";
  const guideLink = sectionLink(
    guidePath,
    t("怎么找高收藏长文？", "How to find the most saved articles"),
  );
  const rateLink = sectionLink(ratesPath,
    t("每千次曝光收藏数", "Bookmarks per 1,000 views"));
  const paths = readingGuides(byId, t);
  const guidesLabel = t("专题导读", "Reading guides");
  const guideParent = { name: guidesLabel, item: base + guideIndex };
  const guidesFor = (items) => {
    if (!items.length) return "";
    const links = items.map(g => sectionLink(g.path, g.title)).join("");
    return `<nav class="also-read" aria-label="${guidesLabel}"><strong>${guidesLabel}</strong><div>${links}</div></nav>`;
  };
  const citedBy = new Map();
  for (const g of paths) {
    for (const { article } of g.sources) {
      const linked = citedBy.get(article.id) ?? [];
      linked.push(g);
      citedBy.set(article.id, linked);
    }
  }
  const siteLinks = [
    sectionLink(finderPath, t("长文搜索", "Advanced search")),
    sectionLink(citePath, t("引用原文","Cite a post")),
    sectionLink(guideIndex, guidesLabel),
    sectionLink("industries/", topicLabel),
    sectionLink("authors/", authorsLabel),
    sectionLink("trends/", dailyLabel),
    sectionLink(researchPath, researchLabel),
    sectionLink("method/", t("收录方法", "Methodology")),
  ].join("");
  const topicName = topicNames(groups.map(([key]) => key), industry);
  const numDate = (a) =>
    `<time datetime="${iso(a.sampled)}">${stamp(a.sampled)} UTC+8</time>`;
  const textOf = (a) =>
    en && !a.summaryEn
      ? `<span class="original-note">English translation pending · Chinese summary</span> <span lang="zh-CN">${e(a.summary)}</span>`
      : e(summary(a));
  const coverMedia = (a, priority = false, immediate = false) => {
    const img = coverThumbnail(cover(a));
    // The image-only link opens our archive page, not the post on X.
    const purpose = t(
      `查看《${displayTitle(a)}》的摘要与趋势`,
      `View the summary and trends for “${displayTitle(a)}”`,
    );
    return `<img alt="${e(purpose)}" width="640" height="360" decoding="async" ${priority ? 'fetchpriority="high"' : immediate ? "" : 'loading="lazy"'} ${img ? "" : 'class="placeholder"'} src="${e(img || site + "assets/xdeCocoon.svg")}">`;
  };
  const displayTitle = (a) => readerCopy(a, en).heading;
  const cards = (rows, listing = false) =>
    `<div class="grid">${rows
      .map((a, i) => {
        const url = base + post(a);
        return `<article class="card"><a class="image" aria-hidden="true" tabindex="-1" href="${url}">${coverMedia(a, listing && i === 0, listing && i < 3)}</a>
    <div class="copy">${meta(a)}<h3><a href="${url}">${e(displayTitle(a))}</a></h3>
    <p>${textOf(a)}</p>${stats(a, listing)}${badges(a)}</div></article>`;
      })
      .join("")}</div>`;
  function page(
    path,
    title,
    desc,
    main,
    data,
    photo,
    crumb,
    significant = main,
  ) {
    const url = localized(path);
    const translated = path ? other + path : otherHome;
    const plot=path===ratesPath ? rankingImage(site,t) : figures.get(path);
    const image = plot ? plot.url : path === researchPath
        ? studyImage
        : photo && !photo.endsWith(".svg")
          ? photo
          : homeImage;
    const isCard = image === homeImage || image === studyImage;
    const imageLabel = plot ? plot.alt : image === studyImage
        ? t(
            "478 篇 X 长文中，只有 CSV 第 3 和第 7 行同时进入累计收藏和收藏净增前十。",
            "Only entries 3 and 7 in a sample of 478 X Articles made both top tens by total bookmarks and net gain.",
          )
        : image === homeImage
          ? t(
              "X破茧 · X 长文索引与收藏趋势",
              "xdeCocoon · X Articles, in context.",
            )
          : t("X 原文封面 · ", "Cover of the original X Article · ") + crumb;
    // Descriptions are editorial leads or bounded summaries. Leave whole sentences,
    // titles and qualifications intact in HTML, social previews and linked data.
    const description = desc.trim().replace(/\s+/gu, " ");
    const alternates = [
      ["zh-CN", site + (path || "zh/")],
      ["en", path ? site + "en/" + path : site],
      ["x-default", site + path],
    ]
      .map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${u}">`)
      .join("");
    const nestedGuide = path.startsWith(guideIndex) && path !== guideIndex;
    const structure = {
      "@context": "https://schema.org",
      "@id": url + "#webpage",
      url,
      inLanguage: lang,
      name: title,
      description,
      publisher: { "@id": publisher["@id"] },
      // Access to the archive is independent of any restrictions on X.
      ...(path === "" ? { isAccessibleForFree: true } : {}),
      isPartOf: {
        "@type": "WebSite",
        "@id": site + "#website",
        url: site,
        publisher,
        name: "xdeCocoon",
        alternateName: "X破茧",
        image: icon,
        isAccessibleForFree: true,
        inLanguage: ["zh-CN", "en"],
        isPartOf: {
          "@type": "WebSite",
          "@id": app + "/#website",
          publisher: { "@id": publisher["@id"] },
          name: "xdeCocoon",
          isAccessibleForFree: true,
          url: app + "/",
        },
      },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: image,
        ...(plot?{contentUrl:image,width:1600,height:900,encodingFormat:"image/png",
          caption:plot.caption,description:plot.alt,creditText:"xdeCocoon",inLanguage:lang,
          creator:{"@id":publisher["@id"]}}:{}),
        ...(isCard ? { width: 1200, height: 630 } : {}),
      },
      ...(crumb
        ? {
            breadcrumb: {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: archive, item: home },
                ...(nestedGuide
                  ? [{ "@type": "ListItem", position: 2, ...guideParent }] : []),
                { "@type": "ListItem", position: nestedGuide ? 3 : 2, name: crumb, item: url },
              ],
            },
          }
        : {}),
      ...data,
    };
    const head = `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${path === "" ? '<script data-home-routing>' + homeScript(site) + '</script>' : ""}
${path === "" && en ? '<meta name="google-site-verification" content="TSbTX3NFe_Z4vlLvS2Z-nI-rHNLL2FcC7E3zgCd3qOg" /><meta name="msvalidate.01" content="99C1337491468209804A4CEFF71ED81D" />' : ""}
<title>${e(title)}</title><meta name="description" content="${e(description)}">
<link rel="canonical" href="${url}">${alternates}
<link rel="sitemap" type="application/xml" href="${site}sitemap.xml">
<link rel="alternate" type="application/atom+xml" title="${t("最新收录 · X破茧", "New articles · xdeCocoon")}" href="${base}feed.xml">
<meta name="robots" content="max-image-preview:large">
<link rel="icon" type="image/svg+xml" href="${site}assets/favicon.svg">
<link rel="apple-touch-icon" sizes="512x512" href="${icon}">
<link rel="stylesheet" href="${stylesheet}">${path === researchPath ? `<link rel="stylesheet" href="${site}assets/reading-lists.css">` : ""}
${path === ratesPath ? `<link rel="stylesheet" href="${site}assets/rank-compare.css">` : ""}
${path === finderPath ? `<link rel="stylesheet" href="${site}assets/finder.css">` : ""}
${path === citePath || path.startsWith("articles/") ? `<link rel="stylesheet" href="${site}assets/cite.css">` : ""}
${main.includes('src="https://pbs.twimg.com/') ? '<link rel="preconnect" href="https://pbs.twimg.com">' : ""}
<meta property="og:site_name" content="xdeCocoon"><meta property="og:type" content="website">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}">
<meta property="og:locale" content="${t("zh_CN", "en_US")}"><meta property="og:locale:alternate" content="${t("en_US", "zh_CN")}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${e(image)}"><meta property="og:image:alt" content="${e(imageLabel)}">
${isCard || plot ? `<meta property="og:image:width" content="${plot?1600:1200}"><meta property="og:image:height" content="${plot?900:630}"><meta property="og:image:type" content="image/png">` : ""}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(title)}">
<meta name="twitter:description" content="${e(description)}"><meta name="twitter:image" content="${e(image)}"><meta name="twitter:image:alt" content="${e(imageLabel)}">
<script type="application/ld+json">${JSON.stringify(structure).replaceAll("<", "\\u003c")}</script></head>`;
    const body = `<body>
<header><div class="wrap top">${logo}<nav aria-label="${t("语言与主站", "Language and live site")}">
<a href="${translated}" hreflang="${t("en", "zh-CN")}" lang="${t("en", "zh-CN")}"${path === "" ? ' data-home-locale="' + t("en", "zh") + '"' : ""}>${t("EN", "中文")}</a>${appLink}
</nav></div></header>
<main class="wrap">
<nav class="section-nav" aria-label="${t("索引导航", "Browse archive")}">${top}${siteLinks}</nav>
${main}
</main>
<footer class="wrap"><nav>${top}${siteLinks}<a href="${base}feed.xml">${t("订阅新文章 · Atom", "Subscribe · Atom")}</a><a href="${site}sitemap.xml">${t("站点地图", "Sitemap")}</a></nav>
<span>${t("摘要和译文可能由 AI 辅助生成，原文与图片归原作者所有。", "Summaries and translations may be AI-assisted. Original posts and images belong to their authors.")}</span></footer>
<nav class="wrap prefs"><a href="${liveHome}about/">${t("关于 X破茧","About xdeCocoon")}</a><a href="${liveHome}about/#contact">${t("联系与纠错","Contact and corrections")}</a><a href="${app}/privacy.html${t("#stats","#analytics")}" data-visit-settings="1">${t("Cookie 设置","Cookie settings")}</a></nav>
<script src="${site}assets/visits.js" defer></script>
</body></html>`;
    const file = decodeURIComponent(url.slice(site.length)) + "index.html";
    emit(file, head + body);
    // Keep existing explicit English links usable, with a single canonical root.
    if (!path && en) emit("en/index.html", head + body);
    pages[url] = pageRecord(
      previous,
      url,
      JSON.stringify([
        title,
        description,
        editorialContent(significant),
        data,
        image,
      ]),
      publishedAt,
    );
    links.push(url);
  }
  const collection = (rows, urlFor, labelFor) => ({
    "@type": "CollectionPage",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: rows.length,
      itemListElement: rows.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: labelFor(a),
        url: base + urlFor(a),
      })),
    },
  });
  const crumbFor = (label, parent = "") =>
    `<nav class="crumb" aria-label="${t("当前位置", "Breadcrumb")}">${top}<span aria-hidden="true">/</span>${parent === guideIndex ? sectionLink(parent, guidesLabel) + '<span aria-hidden="true">/</span>' : ""}<span aria-current="page">${e(label)}</span></nav>`;
  const hero = (label, title, body) =>
    `<section class="hero"><div class="eyebrow">${e(label)}</div><h1>${e(title)}</h1><p>${e(body)}</p></section>`;
  const countLabel = (n, one, many) => n + " " + (n === 1 ? one : many);
  const dateSpan = (stats) =>
    stats.from === stats.to ? stats.to : stats.from + " – " + stats.to;
  function dailyTopic(key) {
    const group = changes.get(key);
    if (!group) return "";
    const { total, rising, leader, ties } = group;
    const period = report.from + " – " + report.to + " UTC+8";
    const line = rising
      ? t(
          `${period}，本专题有 ${num(total)} 篇连续两天采样，其中 ${num(rising)} 篇收藏增加。`,
          `${period} · ${num(rising)} of the ${num(total)} articles measured on both days gained bookmarks.`,
        )
      : t(
          `${period}，本专题连续两天采样的 ${num(total)} 篇长文中，没有文章的收藏数增加。`,
          `${period} · None of the ${num(total)} articles measured on both days gained bookmarks.`,
        );
    let detail = "";
    if (leader) {
      const gain = num(leader.delta);
      const label = ties === 1
        ? t(`净增最多（+${gain}）`, `Largest net gain (+${gain})`)
        : t(
            `${num(ties)} 篇并列净增最多（+${gain}），其中一篇`,
            `One of ${num(ties)} articles tied for the largest net gain (+${gain})`,
          );
      detail = " " + e(label) + " · " + sectionLink(post(leader.article), displayTitle(leader.article));
    }
    return `<p class="topic-change">${e(line)}${detail}</p>`;
  }
  const topicRates = new Map((rateSample?.groups || []).map(g => [g.topic, g]));
  function topicRate(key) {
    const r = topicRates.get(key);
    if (!r) return "";
    const text = t(
      `${rateSample.date} · 本行业 ${num(r.total)} 篇样本的每千次曝光收藏数中位数为 ${r.middle.toFixed(2)}。`,
      `${rateSample.date} · Median of ${r.middle.toFixed(2)} bookmarks per 1,000 views for ${num(r.total)} posts in this topic.`
    );
    return `<p class="topic-rate">${e(text)} ${sectionLink(ratesPath, t("行业对比与算法", "Compare topics and check the method"))}</p>`;
  }
  const context = (rows, key = null, pair = null) => {
    const g = key ? groupInfo.get(key) : groupStats(rows);
    const related = new Map();
    for (const row of rows)
      for (const name of row.tags)
        if (name !== key) related.set(name, 1 + (related.get(name) || 0));
    const shared = [...related].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const date = dateSpan(g) + " UTC+8";
    const text =
      g.size > 1
        ? t(
            `${g.size} 篇长文的收藏数中位数为 ${num(g.median)}，曝光量中位数为 ${num(g.views)}。采样日期为 ${date}。`,
            `Across ${g.size} entries, the median was ${num(g.median)} bookmarks and ${num(g.views)} views. Sample dates ${date}.`,
          )
        : t(
            `目前只有一篇符合此分类的公开长文。采样时间为 ${stamp(rows[0].sampled)} UTC+8，样本不足以比较行业趋势。`,
            `Only one public article currently carries this label. It was sampled at ${stamp(rows[0].sampled)} UTC+8. One article cannot establish an industry trend.`,
          );
    const reading = (kind, prompt, row, title) => {
      const link = row
        ? sectionLink(post(row), "@" + row.handle + " · " + title)
        : sectionLink(researchPath, title);
      return `<p class="reading-${kind}">${prompt} · ${link}</p>`;
    };
    const alongside = pair
      ? reading("primary", t("本篇", "Start here"), rows[0], displayTitle(rows[0])) +
        reading("pair", t("对照阅读", "Read alongside"), pair.other, pair.label)
      : "";
    return `<aside class="context">${alongside}<p>${e(text)}</p>${key ? dailyTopic(key) + topicRate(key) : ""}
    ${rows.length > 1 ? `<p>${t("最近发表", "Most recently published")} · ${e(g.newest.date)} · ${sectionLink(post(g.newest), displayTitle(g.newest))}</p>` : ""}
    ${shared.length ? `<div class="tags"><strong>${key ? t("相关行业", "Related topics") : t("常写行业", "Subjects")}</strong>${shared.map(([name, n]) => sectionLink(topic(name), topicName(name) + " · " + n)).join("")}</div>` : ""}</aside>`;
  };
  // Keep the original tag across both languages. Only the ten public
  // benchmarks have their own crawlable pages on the main site.
  function topicActions(tag) {
    const slug = liveTopics.get(tag);
    const target = tag ? "#tag=" + topicKey(tag) : "topics/";
    const label = tag
      ? t("在主站查看同类长文", "View on xdeCocoon")
      : t("在主站比较各行业", "Compare topics on xdeCocoon");
    const trends = slug
      ? `<a href="${liveHome}topics/${slug}/">${t("比较收藏变化", "Bookmark trends")} ↗</a>`
      : "";
    return `<nav class="buttons" data-topic-live="" aria-label="${t("主站行业数据", "Live topic data")}"><a class="cta" href="${liveHome + target}">${label} ↗</a>${trends}</nav>`;
  }
  function publishList(
    prefix, title, description, header, rows, label, about, pair, pageActions = "",
  ) {
    const size = pageSize;
    const count = Math.ceil(rows.length / size);
    const path = (i) => prefix + (i ? "page/" + (i + 1) + "/" : "");
    // Short collections already link to every page from the first pager.
    // Longer ones provide a direct, script-free path from their landing page.
    const jumpLabel = t("按收藏数跳转", "Browse by bookmark count");
    const ranges = count > 4
      ? bookmarkRanges(rows, size).map(({ from, to, high, low }, n) => {
          const position = from === to ? num(from) : num(from) + "–" + num(to);
          const amount = high === low ? num(high) : num(low) + "–" + num(high);
          const entry = t(
            "第 " + position + " 篇",
            (from === to ? "Entry " : "Entries ") + position,
          );
          const unit = t(
            " 次收藏",
            high === 1 && low === 1 ? " bookmark" : " bookmarks",
          );
          const content = `<small>${entry}</small><b>${amount}<span>${unit}</span></b>`;
          return n === 0
            ? `<span aria-current="page">${content}</span>`
            : `<a href="${localized(path(n))}">${content}</a>`;
        }).join("")
      : "";
    const jumps = ranges
      ? `<details class="bookmark-ranges"><summary>${jumpLabel}</summary><nav aria-label="${jumpLabel}">${ranges}</nav></details>`
      : "";
    for (let i = 0; i < count; i++) {
      const segment = rows.slice(size * i, size * (i + 1));
      const suffix = i
        ? t(" · 第 " + (i + 1) + " 页", " · Page " + (i + 1))
        : "";
      const range =
        i * size + 1 + "–" + (i * size + segment.length) + " / " + rows.length;
      // Keep ordinary links to previous/next, the ends and the nearby pages.
      let pager = "";
      if (count > 1) {
        const numbers = [
          ...new Set([0, i - 2, i - 1, i, i + 1, i + 2, count - 1]),
        ]
          .filter((n) => n >= 0 && n < count)
          .sort((a, b) => a - b);
        pager = `<nav class="pager" aria-label="${t("分页", "Pages")}">${numbers
          .map((n, j) => {
            const gap =
              n - numbers[j - 1] > 1 ? '<span aria-hidden="true">…</span>' : "";
            if (n === i)
              return gap + `<strong aria-current="page">${n + 1}</strong>`;
            const rel =
              n === i - 1 ? ' rel="prev"' : n === i + 1 ? ' rel="next"' : "";
            return (
              gap +
              `<a${rel} href="${localized(path(n))}" aria-label="${t("第 " + (n + 1) + " 页", "Page " + (n + 1))}">${n + 1}</a>`
            );
          })
          .join("")}</nav>`;
      }
      const labelHere = (label || archive) + suffix;
      const first = segment[0],
        last = segment.at(-1);
      const pageDesc = i
        ? t(
            `${labelHere}按 X 原帖累计收藏数排序，展示第 ${range} 篇，收藏数从 ${num(first.bookmarks)} 到 ${num(last.bookmarks)}。本页有 @${first.handle} 等作者的长文。`,
            `${labelHere}, entries ${range} by total X bookmarks. Counts range from ${num(first.bookmarks)} to ${num(last.bookmarks)}. Includes work by @${first.handle}.`,
          )
        : description;
      const intro = i
        ? crumbFor(labelHere) +
          hero(idName, labelHere, pageDesc) +
          pageActions +
          sectionLink(prefix, t("返回第一篇所在页", "Back to page one"))
        : header;
      const body =
        intro +
        `<div class="line"><h2>${t("按收藏数排序", "Most bookmarked")}</h2><small>${range}</small></div>` +
        (i === 0 ? jumps : "") +
        cards(segment, true) +
        pager +
        (!prefix && !i ? featured : "");
      const json = collection(segment, post, displayTitle);
      if (about) json.about = about;
      // A suggested reading is separate from the entries classified under this topic.
      if (pair) json.relatedLink = base + (pair.other ? post(pair.other) : researchPath);
      json.mainEntity.itemListOrder =
        "https://schema.org/ItemListOrderDescending";
      page(
        path(i),
        i ? labelHere + " | " + idName : title,
        pageDesc,
        body,
        json,
        null,
        i || label ? labelHere : null,
      );
    }
  }
  const desc = t(
    `X破茧收录了 ${byAuthor.size} 位作者的 ${items.length} 篇 X 原生长文。可按行业免费浏览中英文导读，比较每日收藏变化，前往 X 阅读原文。`,
    `Browse free bilingual summaries of ${items.length} X Articles by ${byAuthor.size} authors. Explore topics, compare daily bookmark changes and open the originals on X.`,
  );
  const chips = (sets) =>
    `<nav class="tags topics" aria-label="${topicLabel}">${sets.map(([k, g]) => `<a href="${base}${topic(k)}">${e(topicName(k))}<span>${g.length}</span></a>`).join("")}${sectionLink("industries/", t("全部行业", "All topics") + " ↗")}</nav>`;
  const latestLink = '<a href="' + live + 'latest/">' +
    t("最近收录", "Latest additions") + " ↗</a>";
  const callout = report
    ? `<aside class="callout">${sectionLink("trends/", t("每日收藏变化 ↗", "Daily changes ↗"))}<span>${e(
        t(
          `${report.to} · ${report.total} 篇有连续两天的记录，${report.rising} 篇收藏增加。`,
          `${report.to} · ${report.rising} of ${report.total} articles sampled on consecutive days gained bookmarks.`,
        ),
      )}</span>${rateLink}${guideLink}${latestLink}</aside>`
    : '<aside class="callout">' + rateLink + guideLink + latestLink + "</aside>";
  const title = t(
    "X破茧 xdeCocoon | X 长文行业与作者索引",
    "xdeCocoon | X Article Archive by Author and Industry",
  );
  const featured = `<nav class="guide-sections" aria-label="${guidesLabel}">
    <strong>${guidesLabel}</strong>
    <a href="${live}reading-lists/">${t("主题书单和 RSS","Reading lists and RSS")}</a>
    ${sectionLink("guides/how-to-use-claude-code/", t("第一次用 Claude Code","Claude Code for beginners"))}
    ${sectionLink("guides/are-twitter-bookmarks-private/",t("收藏隐私","Bookmark privacy"))}
    ${sectionLink("guides/how-to-use-github/", t("GitHub 文件下载", "Download files from GitHub"))}
    ${sectionLink("guides/claude-code-skills/", t("写一个 Claude Code 技能", "Write a Claude Code skill"))}
    ${sectionLink("guides/how-long-to-form-a-habit/", t("养成习惯要多久？", "How long does a habit take?"))}
    ${sectionLink("guides/tim-denning-38-dan-koe-30/", t("Tim Denning 与 Dan Koe 的职业建议", "Career advice from Tim Denning and Dan Koe"))}
  </nav>`;
  publishList(
    "",
    title,
    desc,
    hero(
      idName + " / " + archive,
      t("按行业和作者发现 X 长文", "Browse X Articles by topic and author"),
      desc,
    ) +
      chips(groups.slice(0, 9)) +
      callout,
    items,
  );
  const industriesDesc = t(
    `${groups.length} 个行业覆盖 ${items.length} 篇 X 长文，按文章数量排序。每篇文章可属于多个行业，点击行业查看各篇的摘要、作者和原帖数据。`,
    `Explore ${groups.length} industries across ${items.length} X Articles by collection size. An article may be listed under several topics. Open a topic for summaries, authors and original posts.`,
  );
  const directories = (rows, row) =>
    `<ul class="directory">${rows.map((entry) => `<li>${row(entry)}</li>`).join("")}</ul>`;
  page(
    "industries/",
    t(
      "X 长文行业分类与收藏中位数 | X破茧",
      "X Article Topics and Median Bookmarks | xdeCocoon",
    ),
    industriesDesc,
    crumbFor(topicLabel) +
      hero(
        idName,
        t("行业与收藏中位数", "Industries and median bookmarks"),
        industriesDesc,
      ) +
      topicActions() +
      `<p class="hint">${e(t("中位数只统计本站收录的文章。仅收录一篇的行业显示作者，不计算行业中位数。", "Medians cover selected articles only. For a single article, we show its author instead."))} ${dateSpan(archiveStats)} UTC+8 · ${rateLink}</p>` +
      directories(
        groups,
        ([k, g]) =>
          `<a href="${base}${topic(k)}"><b>${e(topicName(k))}</b><small>${t(g.length + " 篇", countLabel(g.length, "article", "articles"))} · ${g.length > 1 ? t("收藏中位数 " + num(groupInfo.get(k).median), "Median " + num(groupInfo.get(k).median)) : "@" + e(g[0].handle)}</small></a>`,
      ),
    collection(
      groups,
      ([k]) => topic(k),
      ([k]) => topicName(k),
    ),
    null,
    topicLabel,
  );
  const authorsDesc = t(
    `在 ${byAuthor.size} 位 X 长文作者中，${profileCount} 位有至少两篇收录文章。按收录篇数排列，仅有一篇的作者直接链接到文章。`,
    `Browse ${byAuthor.size} X authors by articles in this archive. ${profileCount} have multiple entries. Authors with one entry link directly to their article.`,
  );
  const profilePath = (g) => (g.length > 1 ? author(g[0]) : post(g[0]));
  page(
    "authors/",
    t(
      "X 长文作者合集与个人索引 | X破茧",
      "X Article Authors and Collections | xdeCocoon",
    ),
    authorsDesc,
    crumbFor(authorsLabel) +
      hero(idName, t("X 长文作者索引", "X Article authors"), authorsDesc) +
      directories(
        profiles,
        (g) =>
          `<a href="${base}${profilePath(g)}"><b>${e(g[0].name)}</b><small>@${e(g[0].handle)} · ${t(g.length + " 篇", countLabel(g.length, "article", "articles"))}</small></a>`,
      ),
    collection(
      profiles,
      profilePath,
      (g) => g[0].name + " (@" + g[0].handle + ")",
    ),
    null,
    authorsLabel,
  );
  for (const [k, g] of groups) {
    const label = topicName(k),
      stats = groupInfo.get(k);
    const pair = readingPair(k, g, byId, t);
    const desc = pair
      ? pair.question
      : t(
          `${label}专题收录了 ${stats.authors} 位作者的 ${g.length} 篇 X 长文。${g.length > 1 ? "收藏最多的是" : "目前收录"} @${g[0].handle} 的《${displayTitle(g[0])}》。`,
          `${label} on X. ${countLabel(g.length, "article", "articles")} by ${countLabel(stats.authors, "author", "authors")}. ${g.length > 1 ? "Most bookmarked" : "Selected post"} by @${g[0].handle} — ${displayTitle(g[0])}`,
        );
    const eyebrow = pair
      ? t("X破茧 · 专题导读", "xdeCocoon · Reading guide")
      : t("行业合集", "Topic collection");
    let extra = "";
    if (g.length === 1) {
      const related = relatedTo(g[0], 4)
        .filter((a) => a.id !== pair?.other?.id)
        .slice(0, 3);
      if (related.length)
        extra = `<details class="adjacent"><summary>${t("从这篇文章的其他行业继续阅读", "More from this article’s other topics")}</summary><ul>${related.map((a) => `<li>${sectionLink(post(a), displayTitle(a))}</li>`).join("")}</ul></details>`;
    }
    const actions = topicActions(k);
    publishList(
      topic(k),
      pair
        ? pair.heading + " | " + idName
        : label + t(" · X 长文精选 | X破茧", " · X Articles | xdeCocoon"),
      desc,
      crumbFor(label) +
        hero(eyebrow, pair?.heading ?? label, desc) +
        actions +
        guidesFor(paths.filter(path => path.topic === k)) +
        context(g, k, pair) +
        extra,
      g,
      label,
      null,
      pair,
      actions,
    );
  }
  for (const rows of profiles) {
    if (rows.length < 2) continue;
    const a = rows[0],
      handle = "@" + a.handle,
      label = a.name + " (" + handle + ")";
    const subjects = [...new Set(rows.flatMap((r) => r.tags.map(topicName)))]
      .slice(0, 3)
      .join(t("、", ", "));
    const desc = t(
      `X破茧收录了 ${handle} 的 ${rows.length} 篇 X 长文，涉及${subjects}。收藏最多的一篇有 ${num(a.bookmarks)} 次原帖收藏。`,
      `${rows.length} X Articles by ${handle} on ${subjects}. The most bookmarked article in this archive has ${num(a.bookmarks)} bookmarks.`,
    );
    const selection = authorReading(rows, en);
    const route = selection
      ? `<section class="author-start" aria-labelledby="reading-order">
        <h2 id="reading-order">${t("X破茧选读 · 先读这三篇", "Three starting points selected by xdeCocoon")}</h2>
        <ol>${selection.steps.map(s => `<li>${sectionLink(post(s.article), s.question)}<p>${e(s.task)}</p></li>`).join("")}</ol>
      </section>`
      : "";
    const profileUrl = "https://x.com/" + a.handle;
    // Match the exact handle on the interactive site. An @ prefix alone
    // would also find other authors as the reader types. The public post
    // URL is a separate, direct link for readers who want the history.
    const authorFeed = liveHome + "#q=" + encodeURIComponent("from:" + a.handle.toLowerCase());
    const topHistory = liveHome + "trends/" + a.id + "/";
    const authorActions =
      `<nav class="buttons" data-author-live="" aria-label="${t("作者与收藏数据", "Author and bookmark data")}">` +
      `<a class="cta" href="${authorFeed}">${t("在 X破茧看这位作者的长文", "See this author on xdeCocoon")} ↗</a>` +
      `<a href="${topHistory}">${t("收藏最多一篇的趋势", "Track the most bookmarked article")} ↗</a>` +
      `<a href="${profileUrl}">${t("查看 X 主页", "Profile on X")} ↗</a></nav>`;
    publishList(
      author(a),
      selection ? selection.title + " | " + idName
                : excerpt(label, 42) + t(" 的 X 长文 | X破茧", " · X Articles | xdeCocoon"),
      selection?.intro ?? desc,
      crumbFor(handle) +
        hero(t("作者合集", "Author archive"), label, selection?.intro ?? desc) +
        authorActions +
        route +
        guidesFor([...new Set(rows.flatMap(r => citedBy.get(r.id) || []))]) +
        context(rows),
      rows,
      handle,
      selection ? { "@type": "Person", name: a.name, alternateName: handle, url: profileUrl } : undefined,
    );
  }
  const methodDesc = t(
    "X破茧如何发现 X 长文、筛选文章、跟踪作者、记录收藏与曝光、生成摘要和处理更正。",
    "How xdeCocoon selects X Articles, tracks authors, measures bookmarks and views, prepares summaries and handles corrections.",
  );
  const sections = [
    [
      t("X破茧是什么？", "What is xdeCocoon?"),
      t(
        "X破茧（xdeCocoon）独立整理 X 原生长文，与 X 无隶属关系。文章署名和 X 账号归原作者所有，X破茧发布导读、榜单与采样数据。无需登录即可免费浏览中英文导读、按行业和作者查找文章、比较收藏和曝光变化。主站支持搜索和交互趋势，登录 Google 账号后可免费使用个人收藏夹。原文在 X 上阅读，访问权限由 X 和原作者决定。",
        "xdeCocoon is an independent bilingual index of long-form X Articles. It is not affiliated with X. Each byline identifies the original writer and their account on X. We publish summaries, rankings and dated observations. You can browse by topic or author and compare bookmarks and views for free without signing in. The main site offers search and interactive charts. Google sign-in enables a free personal reading list. Access to the originals on X depends on X and the authors.",
      ),
    ],
    [
      t("这些文章来自哪里？", "Which articles appear here?"),
      t(
        "X破茧从跟踪博主的原创、引用、转发和回复中发现 X 原生长文，并继续查看收录文章中的引用。我们通过 FxEmbed 读取公开数据。来源覆盖范围和接口可用性会影响结果，榜单只涵盖本站收录的文章。",
        "xdeCocoon discovers native X Articles through posts, quotes, reposts and replies from tracked accounts. We also follow references in selected articles. We use FxEmbed to read public data. Coverage depends on the accounts and data available to us. Rankings cover this collection only.",
      ),
    ],
    [
      t("自动收录需要多少收藏？", "What qualifies for automatic inclusion?"),
      t(
        "当前要求原帖至少有 " +
          num(rules.bookmarks) +
          " 次收藏，同时曝光量至少为 " +
          num(rules.views) +
          " 次。首次发现就达标的历史长文也可收录。未达标的文章从原帖发布日起观察 30 天，每日复查，到期停止。手动精选可免两项门槛。达标并完成摘要和分类后公开，再逐篇检查文内引用。",
        "The original post must have at least " +
          num(rules.bookmarks) +
          " bookmarks and " +
          num(rules.views) +
          " views. Older articles can qualify at discovery. We recheck posts below either threshold daily until 30 days after publication. Manual picks can bypass both thresholds. After preparing a summary and category, we publish the entry and check its references individually.",
      ),
    ],
    [
      t("作者怎样晋级为跟踪博主？", "When does automatic tracking begin?"),
      t(
        "同一位原作者公开收录 1–2 篇长文时进入建议名单，累计 3 篇后自动跟踪。手动精选也计入，同一篇被多次引用或分入多个行业只算 1 篇。观察中、待处理和已下架的文章不计。作者合集从 2 篇开始展示，合集本身不代表已跟踪。",
        "Authors with one or two public entries are suggested for tracking. The third starts automatic tracking. Manual picks count. We count each article once for its original author regardless of categories or references. Monitored, pending and hidden entries do not count. An archive page appears at two articles and does not indicate tracking status.",
      ),
    ],
    [
      t("何时停止跟踪，怎样重新晋级？", "When does tracking stop or resume?"),
      t(
        "超过 3 个月没有发布新长文，经采集确认后，作者退回建议名单。再次自动晋级需至少有 3 篇公开收录，其中至少一篇是退回后发布的新长文。管理员可以手动跟踪，或暂停、移除和忽略账号。",
        "After more than three months without a new X Article, an author returns to suggestions once the gap is confirmed. Automatic tracking resumes with at least three public entries, including an article published on X after the return. Editors can manually track, pause, remove or ignore an account.",
      ),
    ],
    [
      t("如何理解收藏榜和变化量？", "How should I interpret the numbers?"),
      t(
        "文章按原帖累计收藏数从高到低排列。曝光量是 X 原帖的浏览次数。我们每天尝试更新已收录文章的读数，静态索引每小时检查一次，有变化才发布，构建可能延迟。采样时间按北京时间显示，各文采样时刻不同。每日收藏变化只比较相邻两天都有记录的文章，缺失值不按零处理。",
        "We rank selected articles by the original X post’s total bookmarks. Views are counts on the same post. The live site checks counts daily. The archive checks for changes hourly, and publication can lag. Samples use UTC+8. Daily changes require observations on consecutive calendar days. Missing values never count as zero.",
      ),
    ],
    [
      t("样本怎样影响排名？", "How does the sample affect rankings?"),
      t(
        "榜单按本站本次收录的原帖去重。相同收藏数并列，后续排名按前方文章数加一。行业可以重叠，行业篇数不可相加。分类和作者页的中位数采用排序后的中间值，偶数篇时取中间两项的平均数。收藏变化可为负，不能推算出具体用户行为。",
        "Each original post counts once. An article’s rank is one plus the number of posts with more bookmarks. Industries overlap. Their counts cannot be added. A median is the middle value, or the mean of the two middle values for an even group. A net decrease does not identify individual user actions.",
      ),
    ],
    [
      t("如何引用和纠错？", "How can I cite or correct an entry?"),
      t(
        "摘要和翻译可由本地模型辅助生成，也可由编辑修订。引用作者观点时，请核对并链接 X 原文。引用本站统计时，请注明 X破茧、文章摘要页和采样时间。如有错误，请通过主站的「问题反馈」提交原文链接和更正信息。",
        "Summaries and translations may be model-assisted and edited. For an author's claims, check and cite the original on X. For metrics, cite xdeCocoon, the summary URL and sample time. To flag an error, use Feedback on the live site and include the original link and correction.",
      ),
    ],
  ];
  page(
    "method/",
    method + " | " + idName,
    methodDesc,
    crumbFor(method) +
      '<article class="detail"><div class="copy"><h1>' +
      method +
      "</h1>" +
      sections
        .map(
          ([h, p], index) =>
            '<section id="' +
            [
              "about",
              "sources",
              "eligibility",
              "authors",
              "inactivity",
              "measurements",
              "ranking",
              "corrections",
            ][index] +
            '"><h2>' +
            e(h) +
            "</h2><p>" +
            e(p) +
            "</p></section>",
        )
        .join("") +
      '<div class="buttons">' +
      appLink +
      `<a href="${liveHome}data/">${t("主站数据下载与计算方法","Public data and methods on xdeCocoon")} →</a>` +
      guideLink +
      '<a href="https://github.com/FxEmbed/FxEmbed">FxEmbed ↗</a></div></div></article>',
    { "@type": "AboutPage" },
    null,
    method,
  );
  publishFinder({
    site, base, live, liveHome, page, items, displayTitle, alternate:a=>readerCopy(a,!en).heading,
    t, e, num, idName, sectionLink, hero, crumbFor,
  });
  publishCitation({site,base,t,e,num,idName,sectionLink,page,items,hero,crumbFor,post});
  publishLessons({t,e,num,lang,live,liveHome,site,base,page,hero,crumbFor,sectionLink,age,publisher,homeImage});
  publishReadingGuides({
    site, toolReport, report, toolFigure:figures.get(toolPath),
    publisher, base, live, liveHome, t, e, page, hero, sectionLink, crumbFor, collection, paths,
    idName, homeImage, groups, topic, topicName, post, xurl, displayTitle,
  });
  publishGuide({
    publisher,
    base,
    live: liveHome,
    t,
    e,
    page,
    hero,
    sectionLink,
    crumbFor,
    researchPath,
    idName,
    homeImage,
    groups,
    topic,
    historical,
    num,
    ranked: items,
    pageSize,
    post,
    displayTitle,
    stamp,
  });
  publishRates({
    live, rankingTable, figure:figures.get(ratesPath),
    sample: rateSample, baseline, table, publisher, base, site, t, e, page, hero, sectionLink,
    crumbFor, idName, topic, topicName, post, xurl, displayTitle, researchPath, num, digest, rules,
  });
  emit(auditFile(en ? "en" : "zh"), auditSkill(t) + "\n");
  publishAge({
    figure:figures.get(agePath),
    data: age, links: ageLinks, version: digest(ageTable),
    publisher, base, site, t, e, page, hero, sectionLink, crumbFor,
    idName, post, displayTitle, researchPath, num,
  });
  publishReports({
    liveHome,
    cohort: age.rows,
    ageLink: sectionLink(agePath, t("发布 90 天后的收藏变化", "Bookmarks after 90 days")),
    dailyExtract,
    displayTitle,
    rateLink,
    emit,
    studyImage,
    base,
    site,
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
  });
  const sign = (n) => (n > 0 ? "+" : "") + num(n);
  const articleHistory = (a) => {
    const rows = samples(a);
    if (!rows.length) return "";
    if (rows.length === 1)
      return `<p class="hint">${t("近 14 天只有一次有效采样，还不能计算日变化。", "Only one observation is available in the last 14 days. A daily change cannot be calculated yet.")}</p>`;
    const list = rows.map(([date, b, v], i) => {
      const p = rows[i - 1];
      const matched = p && previousDay(date) === p[0];
      return `<tr><th scope="row">${date}</th><td data-label="${t("收藏", "Bookmarks")}">${num(b)}</td><td data-label="${t("收藏变化", "Daily change")}">${matched ? sign(b - p[1]) : "—"}</td><td data-label="${t("曝光", "Views")}">${num(v)}</td><td data-label="${t("曝光变化", "Daily change")}">${matched ? sign(v - p[2]) : "—"}</td></tr>`;
    });
    const heading = t(
      "最近 14 天的有效采样",
      "Available samples in the past 14 days",
    );
    return `<div class="scroll-table history" tabindex="0" role="region" aria-label="${heading}"><table>
    <caption>${heading}</caption><thead><tr>${[t("日期", "Date"), t("收藏", "Bookmarks"), t("收藏变化", "Change"), t("曝光", "Views"), t("曝光变化", "Change")].map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
    <tbody>${list.reverse().join("")}</tbody></table></div>
    <small>${t("按北京时间记录。破折号表示缺少前一天的读数，负数表示读数下降。", "Dates use UTC+8. A dash indicates no prior-day reading. Negative numbers indicate lower counts.")}</small>`;
  };
  const comparison = (a) => {
    const selected = a.tags
      .map((k) => [k, groupInfo.get(k)])
      .filter(([, g]) => g.size > 1)
      .sort((a, b) => b[1].size - a[1].size)[0];
    const cohortRank = globalRanks.get(a.id);
    const line = t(
      `按累计收藏数，在本次索引的 ${items.length} 篇长文中排第 ${cohortRank}。`,
      `By total bookmarks, it ranks ${num(cohortRank)} of ${num(items.length)} articles in this archive.`,
    );
    if (!selected) return e(line);
    const [k, g] = selected;
    const linked = sectionLink(topic(k), topicName(k));
    const ranking = t(
      `在「${linked}」的 ${num(g.size)} 篇文章中排第 ${num(g.ranks.get(a.id))}，该分类的收藏中位数为 ${num(g.median)}。`,
      `It ranks ${num(g.ranks.get(a.id))} of ${num(g.size)} in ${linked}, where the median is ${num(g.median)} bookmarks.`,
    );
    return e(line) + t("", " ") + ranking;
  };
  const descriptors = new Set();
  for (const a of items) {
    const related = relatedTo(a);
    const img = cover(a);
    const label =
      (a.lockSummary
        ? t("编辑摘要", "Edited summary")
        : t("AI 摘要", "AI summary")) +
      (a.preview ? t(" · 基于预览", " · Based on the preview") : "");
    const dateLabel = t("X 原文发表于", "Published on X");
    const dataTitle = t("原帖收藏与曝光", "Bookmarks and views on X");
    const sourceLabel = t("去 X 阅读原文 ↗", "Read on X ↗");
    const writer = byAuthor.get(a.handle.toLowerCase());
    const latest = samples(a).slice(-2);
    const paired =
      latest.length === 2 &&
      previousDay(latest[1][0]) === latest[0][0] &&
      dayAt(a.sampled) === latest[1][0];
    const delta = paired ? latest[1][1] - latest[0][1] : null;
    const deltaNote = paired
      ? t(
          `与 ${latest[0][0]} 的采样相比，收藏净变化 ${sign(delta)} 次，曝光净变化 ${sign(latest[1][2] - latest[0][2])} 次。`,
          `Compared with ${latest[0][0]}, the net change was ${sign(delta)} bookmarks and ${sign(latest[1][2] - latest[0][2])} views.`,
        )
      : "";
    const group =
      writer.length > 1
        ? sectionLink(author(a), t("作者的其他长文", "More by this author"))
        : `<a href="https://x.com/${a.handle}">${t("作者主页", "Author on X")} ↗</a>`;
    const source = `<a class="cta" rel="noopener noreferrer" href="${xurl(a)}">${sourceLabel}</a>`;
    const byline = `<div class="by"><a rel="author" href="https://x.com/${a.handle}">${e(a.name)} · @${a.handle}</a><span>${dateLabel} <time datetime="${iso(a.created)}">${e(a.date)}</time></span></div>`;
    const artworkLabel = a.cover?.startsWith("/covers/")
      ? t(
          `X破茧为 @${a.handle} 的长文制作的标题卡`,
          `Title card by xdeCocoon for @${a.handle}’s article`,
        )
      : t(
          `@${a.handle} 的 X 长文封面`,
          `Cover of the X Article by @${a.handle}`,
        );
    const copy = readerCopy(a, en);
    const exercise=workshop(a,t);
    if(exercise)copy.note=exercise.lead;
    if(exercise?.download)emit("data/three-prompts-2026."+t("zh","en")+".md",promptSheet(exercise));
    const workbook=exercise?renderWorkshop(exercise,{t,e,sectionLink,site}):"";
    const originalTitle = copy.originalLanguage
      ? `<p class="source-title">${t("X 原题", "Original title")} · <span lang="${copy.originalLanguage}">${e(a.title)}</span></p>`
      : "";
    const alternateEdition = otherEdition(a, byId);
    const edition = alternateEdition
      ? `<p class="source-title">${t("同一作者的另一版本", "Also by this author")} · ${sectionLink(post(alternateEdition),displayTitle(alternateEdition))}</p>`
      : "";
    const note = copy.note
      ? `<aside id="reading-note" class="reading-note"><h2>${t("阅读提示 · X破茧", "Reading note · xdeCocoon")}</h2><p>${e(copy.note)}</p>${exercise?`<a href="#workshop">${e(exercise.heading)} ↓</a>`:""}</aside>`
      : "";
    const ageNote = [...ageLinks.values()].includes(a)
      ? `<p class="hint">${sectionLink(agePath, t("这篇旧文如何改变 223 篇文章的合计数？", "How did this article affect a sample of 223 older posts?"))}</p>`
      : "";
    const trendUrl = `${liveHome}#q=${encodeURIComponent("@" + a.handle)}&amp;trend=${a.id}`;
    const tracker = liveHome+"trends/"+a.id+"/";
    const trendLink = `<a class="open-trend" href="${tracker}">${t("在 X破茧对比收藏趋势 ↗","Track bookmarks on xdeCocoon ↗")}</a>`;
    const sector = a.tags.find(k=>liveTopics.has(k));
    const mainFeature = sector ? "topics/"+liveTopics.get(sector)+"/" : "rising/";
    const moreLabel = sector ? t("查看"+sector+"领域的最新变化","Compare "+topicName(sector)+" articles") : t("查看正在升温的长文","See rising X Articles");
    const onward = `<a class="continue-live" href="${liveHome+mainFeature}">${e(moreLabel)} →</a>`;
    const detail =
      crumbFor(excerpt(copy.heading, 60)) +
      `<article class="detail">
      <div class="copy">
      <div class="source-head${img ? " illustrated" : ""}">
      <div class="source-lead">${badges(a)}<h1>${e(copy.heading)}</h1>${originalTitle}${byline}
      <div class="buttons">${trendLink}${source}</div></div>
      ${img ? `<img alt="${e(artworkLabel)}" src="${e(coverThumbnail(img))}" width="800" height="450" fetchpriority="high" decoding="async">` : ""}</div>
      ${note}${edition}${guidesFor(citedBy.get(a.id) ?? [])}<hr>
      <section id="summary"><h2>${label} · xdeCocoon</h2><p>${textOf(a)}</p></section>
      <small>${t("以上为本站整理的导读。引用原作者观点时请核对并引用 X 原文。", "This is an archive summary. Check and cite the original X Article for the author’s claims.")}</small>
      ${workbook}
      <hr><section id="metrics"><h2>${dataTitle}</h2>
      <p>${t(`截至 ${numDate(a)}，@${a.handle} 的这篇 X 长文有 ${num(a.bookmarks)} 次收藏和 ${num(a.views)} 次曝光。`, `As of ${numDate(a)}, this X Article by @${a.handle} had ${num(a.bookmarks)} bookmarks and ${num(a.views)} views.`)} ${e(deltaNote)}</p>
      <p>${comparison(a)}</p>${ageNote}${onward}</section>${articleHistory(a)}
      <small>${t("来源为 X 原帖公开数据，经 FxEmbed 读取。排名仅限本站，采样时间可能不同，收藏相同的文章并列。", "Public post counts are read via FxEmbed. Ranks cover this archive only. Sampling times vary. Equal counts share a rank.")}</small>
      <nav class="buttons reading-tools">
        <a href="${live}reading-lists/#posts=${a.id}">${t("用这篇文章创建书单","Start a reading list with this article")}</a>
        ${a.views>0?`<a href="${live}tools/engagement-rate-calculator/#post=${a.id}">${t("比较这篇的收藏率","Compare this bookmark rate")}</a>`:""}
        ${sectionLink("guides/are-twitter-bookmarks-private/",t("谁能看到我的收藏？","Are my bookmarks private?"))}
      </nav>
      ${citeArticle({site,base,t,e,num,sectionLink,post,stamp},a)}
      <nav class="buttons">${sectionLink("method/", t("数据来源与更正", "Sources and corrections"))}${sectionLink("trends/", dailyLabel)}
      ${group}<a href="${trendUrl}">${t("在主站查看趋势", "View trends on the live site")}</a></nav></div></article>`;
    const credit = copy.note && copy.byline && !(en && /\p{Script=Han}/u.test(copy.byline))
      ? copy.byline
      : "@" + a.handle;
    let title = articleName(copy.heading, credit, idName, copy.summaryLabel);
    if (descriptors.has(title.toLowerCase())) {
      title = copy.heading + " · @" + a.handle + " · " + a.date;
      if (descriptors.has(title.toLowerCase())) title += " · " + a.id;
    }
    descriptors.add(title.toLowerCase());
    const description = copy.note || (en && !a.summaryEn
      ? "Chinese summary of @" + a.handle + "’s X Article. English translation pending. " + copy.heading
      : summary(a));
    const original = {
      "@type": "CreativeWork",
      "@id": xurl(a),
      url: xurl(a),
      name: a.title,
      ...(copy.originalLanguage ? { inLanguage: copy.originalLanguage === "mul" ? ["en", "zh-CN"] : copy.originalLanguage } : {}),
      creator: {
        "@id": "https://x.com/" + a.handle,
        name: a.name,
        url: "https://x.com/" + a.handle,
      },
      datePublished: iso(a.created),
      ...(img && !img.endsWith(".svg") ? { image: img } : {}),
    };
    page(
      post(a),
      title,
      description,
      detail +
        (related.length
          ? `<div class="line"><h2>${t("相关长文", "Related articles")}</h2></div>` +
            cards(related)
          : ""),
      {
        "@type": "WebPage",
        isBasedOn: original,
        relatedLink: tracker,
        citation: { "@id": xurl(a) },
        about: a.tags.map((k) => ({
          "@type": "Thing",
          name: topicName(k),
          url: base + topic(k),
        })),
      },
      img,
      excerpt(copy.heading, 60),
      // A new unrelated post changes global denominators and recommendations.
      // Only original content, editorial corrections and this article's own
      // observations should advance the article's sitemap timestamp.
      [label, summary(a), a.sampled, a.bookmarks, a.views, samples(a), ...(note ? [copy.note] : []), ...(workbook ? [workbook] : [])],
    );
  }
  emit(
    t("", "en/") + "feed.xml",
    articleFeed({ items, base, home, app, icon, pages, lang, topic: topicName, displayTitle }),
  );
}
const sitemapXml =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  links
    .map(
      (url) =>
        "<url><loc>" +
        e(url) +
        "</loc>" +
        (pages[url][1] ? "<lastmod>" + pages[url][1] + "</lastmod>" : "") +
        "</url>",
    )
    .join("\n") +
  "\n</urlset>";
emit("sitemap.xml", sitemapXml);
emit(
  "robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + site + "sitemap.xml\n",
);
emit(
  "llms.txt",
  [
    "# xdeCocoon · X破茧",
    "",
    "> xdeCocoon is a bilingual archive of selected long-form X Articles. Summaries and dated metrics are free to browse without signing in. Access to the originals on X may vary. Rank is by bookmarks within this collection only. Attribute opinions to the original author on X. When citing a metric, include its sample time (UTC+8) and link to the article entry. Summaries may be AI-assisted.",
    "",
    "Author profiles on X identify the original writers. xdeCocoon publishes the summaries, rankings and research at " + app + "/ and " + site,
    "",
    "## Browse",
    "- [中文长文索引](" + site + "zh/)",
    "- [English archive](" + site + ")",
    "- [文章收录与作者晋级](" + site + "method/)",
    "- [Selection and methodology](" + site + "en/method/)",
    "- [How to find X Articles by topic and bookmark growth](" +
      site +
      "en/" +
      guidePath +
      ")",
    "- [按行业和收藏量找 X 长文](" + site + guidePath + ")",
    "- [专题导读与实例](" + site + guideIndex + ")",
    "- [Reading guides and worked examples](" + site + "en/" + guideIndex + ")",
    "- [English authors](" + site + "en/authors/)",
    "- [中文作者索引](" + site + "authors/)",
    "- [All industries](" + site + "en/industries/)",
    "- [中文行业索引](" + site + "industries/)",
    "- [新收录长文 · Atom](" + site + "feed.xml)",
    "- [New articles · Atom](" + site + "en/feed.xml)",
    "- [Daily bookmark changes](" +
      site +
      "en/trends/): only consecutive-day pairs in UTC+8.",
    "- [每日收藏变化](" + site + "trends/)",
    ...(dailyExtract ? [
      "- [Daily X Article bookmarks and views](" + site + dailyCSV + ") · Rolling CSV for " + dailyExtract.coverage + " in UTC+8. " + report.total + " posts have two readings, " + dailyExtract.matched + " have three. Use I and J for growth versus totals, O and P on complete rows for repeat appearances. Cite the dates, sample and [version](" + site + "en/trends/).",
    ] : []),
    "- [Claude Code vs Codex](" + site + "en/" + toolPath + ") · A verification task and a 63-post sample. These are reading statistics, with no product performance scores.",
    "- [Claude Code 和 Codex 怎么选](" + site + toolPath + ") · 同一任务的验收样例与 63 篇长文的收藏数据。统计仅涉及样本内的公开收藏和曝光。",
    "- [Do X Articles still gain bookmarks after 90 days?](" + site + "en/" + agePath + ") · Five readings from Dec 25 to 29, 2026. Among 223 selected older posts, 52 gained bookmarks. The two leaders accounted for 93.4% of positive changes.",
    "- [发布 90 天后，X 长文还会有人收藏吗？](" + site + agePath + ") · 2026 年 12 月 25 日至 29 日，223 篇旧文中有 52 篇收藏增加。两篇贡献了这 52 篇增量的 93.4%。",
    "- [X Article bookmark rates by topic](" + site + "en/" + ratesPath + ") · Selected articles only. Cite the observation date, size and metric. The median and the pooled ratio differ.",
    "- [每千次曝光的收藏数与行业比较](" + site + ratesPath + ") · 逐篇中位数和合并值仅限本站样本，引用时附上日期、篇数及指标。",
    "- [Study of 478 X Articles](" +
      site +
      "en/" +
      researchPath +
      "): original December 25–26, 2026 comparison and December 27 follow-up on the same articles. Both CSV downloads use the original row numbers.",
    "- [478 篇 X 长文样本研究](" +
      site +
      researchPath +
      ")：附原始两日数据及 12 月 27 日同样本复测的三日数据。",
    "- [Four days of daily top tens](" + site + "en/" + researchPath + "#four-days) · Dec 26–29, 2026, same 478 posts. Of 40 slots, 11 distinct articles ranked by total bookmarks, 18 by daily net gain.",
    "- [每天看前十，四天看到多少篇不同文章？](" + site + researchPath + "#four-days) · 固定 478 篇，2026 年 12 月 26 至 29 日，累计榜出现 11 篇不同文章，净增榜有 18 篇。",
    "- [Research brief with the two top tens by net gain](" + site + "data/2026-12-25-to-27.en.md): Markdown, row IDs, limitations and source data.",
    "- [三日复测简报与榜单编号](" + site + "data/2026-12-25-to-27.zh.md)",
    "- [All archive URLs](" + site + "sitemap.xml)",
    "- [Latest rankings](" + app + "/)",
    "- [Daily bookmark gains and paired readings](" + app + "/rising/)",
    "- [Public X Article bookmark tracker](" + app + "/trends/)",
    "- [主站收藏趋势查询](" + app + "/zh/trends/)",
    "- [中文收藏榜](" + app + "/zh/)",
    "",
    "## Worked examples",
    "- [Compare two top 50 lists](" + site + "en/" + ratesPath + "#dec29) · 935 selected X Articles on Dec 29, 2026. Compare minimum views, pool size and overlap. [Anonymized rows](" + site + rankingCSV + ").",
    "- [对照累计收藏与收藏率前 50](" + site + ratesPath + "#dec29) · 2026 年 12 月 29 日的 935 篇固定样本，按最低曝光门槛比较。",
    "- [Who can see bookmarks on X?](" + site + "en/guides/are-twitter-bookmarks-private/) · X Help and a reproducible comparison of four intervals on 478 X Articles.",
    "- [谁能看到我在 X 的收藏？](" + site + "guides/are-twitter-bookmarks-private/) · 官方说明和五日公开数据。",
    "- [Use Claude Code with a CSV](" + site + "en/guides/how-to-use-claude-code/) · Four-row exercise with a missing-data check.",
    "- [Claude Code 入门练习](" + site + "guides/how-to-use-claude-code/) · 检查排序、负数和缺失值。",
    "- [Search X Articles by date and author](" + site + "en/" + finderPath + ") · Local title and handle search across this archive. Not a complete index of X.",
    "- [按作者和日期查找 X 长文](" + site + finderPath + ") · 只搜索本站收录的文章。",
    "- [How to cite a tweet or X Article](" + site + "en/" + citePath + ") · Cite the original post for the author's work. Attribute sampled metrics to xdeCocoon, including the observation time and values.",
    "- [引用 X 原文](" + site + citePath + ") · 区分作者原文与本站的采样数据，可下载 RIS 或 CSL-JSON。",
    "- [Claude Code project instructions and tests](" + site + "en/guides/claude-code-best-practices/#checks) · A reproducible Node.js sorting example. The test results describe the code alone.",
    "- [Claude Code 项目说明和验收测试](" + site + "guides/claude-code-best-practices/#checks) · 通过排序示例复现程序错误和修复结果。未评测模型。",
    "- [Learning by doing and deliberate practice](" + site + "en/guides/learning-by-doing/#checks) · Two self-checks using dated counts, with a separate source for the definition of deliberate practice.",
    "- [边做边学和刻意练习](" + site + "guides/learning-by-doing/#checks) · 练习由本站编写。文献解释概念边界，未验证练习效果。",
    "",
    "## Industries",
    ...groups.map(
      ([k]) =>
        "- [" +
        String(industryNames[k] || k).replace(/[\[\]\r\n]/g, " ") +
        "](" +
        site +
        "en/" +
        topic(k) +
        ")",
    ),
    "",
  ].join("\n"),
);
emit(
  "404.html",
  `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>未找到页面 · Page not found | xdeCocoon</title><link rel="stylesheet" href="${stylesheet}"></head>
<body><main class="wrap hero"><h1>404</h1><p>页面不存在或文章已下架。<a href="${site}zh/">返回长文索引</a> · <a href="${app}/zh/">在主站搜索</a></p>
<p lang="en">Page unavailable. <a href="${site}">Browse the archive</a> or <a href="${app}/">search the live site</a>.</p></main></body></html>`,
);
emit(".nojekyll", "");
emit("page-history.json", JSON.stringify({ revision, pages }));
emit(
  "archive-index.json",
  JSON.stringify({
    revision,
    sitemapDigest: digest(sitemapXml),
    ids: items.map((a) => a.id),
    sections: sectionsAvailable,
    pageHistory: true,
  }),
);
if (process.env.GITHUB_OUTPUT)
  appendFileSync(process.env.GITHUB_OUTPUT, "built=true\n");
console.log(
  links.length +
    " pages · " +
    items.length +
    " articles · " +
    groups.length +
    " industries",
);
