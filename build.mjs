import { createHash } from "node:crypto";
import {
  appendFileSync,
  mkdirSync,
  existsSync,
  writeFileSync,
  cpSync,
  rmSync,
} from "node:fs";
const site = (
  process.env.SITE_URL || "https://aprogrammingenthusiast.github.io/xdecocoon/"
).replace(/\/*$/, "/");
const app = (process.env.APP_URL || "https://xdecocoon.com").replace(
  /\/+$/,
  "",
);
if (
  !/^https:\/\/[a-zA-Z0-9.-]+\/[a-zA-Z0-9./_-]*$/.test(site) ||
  !/^https:\/\/[a-zA-Z0-9.-]+$/.test(app)
)
  throw Error("Invalid site URL");
async function load() {
  const res = await fetch(app + "/api/articles", {
    signal: AbortSignal.timeout(30000),
    redirect: "error",
  });
  if (!res.ok) throw Error("Article feed returned " + res.status);
  return res.json();
}
const { items, industryNames = {}, rules } = await load();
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
      !Number.isSafeInteger(a.sampled),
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
const revision = createHash("sha256")
  .update(
    JSON.stringify({
      site,
      app,
      generator: process.env.GITHUB_SHA,
      items: items.map(({ archived, mini, ...article }) => article),
      industryNames,
      rules,
    }),
  )
  .digest("hex");
if (process.env.GITHUB_EVENT_NAME === "schedule" && process.env.GITHUB_OUTPUT) {
  let published;
  try {
    const response = await fetch(site + "archive-index.json", {
      signal: AbortSignal.timeout(10000),
      redirect: "error",
    });
    if (response.ok) published = await response.json();
  } catch {
    console.warn("Cannot confirm published revision. Rebuilding.");
  }
  if (
    published?.revision === revision &&
    published.ids?.length === items.length
  ) {
    console.log("Archive is up to date.");
    process.exit(0);
  }
}
const out = "_dist/";
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
cpSync("assets", out + "assets", { recursive: true });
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
const post = (a) => "articles/" + a.id + "/";
const topic = (t) => "industries/" + encodeURIComponent(t) + "/";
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
const brand =
  '<img src="' +
  site +
  'assets/xdeCocoon.svg" alt=""><span><svg aria-hidden="true" viewBox="1.254 2.25 21.573 19.5" fill="currentColor"><path fill-rule="evenodd" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817-5.966 6.817H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zM17.083 19.77h1.833L7.084 4.126H5.117z"/></svg>deCocoon</span>';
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
for (const en of [false, true]) {
  const t = (zh, eng) => (en ? eng : zh),
    lang = t("zh-CN", "en"),
    base = site + t("", "en/"),
    other = site + t("en/", "");
  const industry = (k) => (en ? industryNames[k] || k : k);
  const summary = (a) => (en && a.summaryEn ? a.summaryEn : a.summary);
  const idName = t("X破茧", "xdeCocoon"),
    archive = t("长文索引", "Article archive");
  const live = app + t("/", "/en/");
  const method = t(
    "文章收录与作者晋级",
    "Article selection and author tracking",
  );
  const appLink =
    '<a class="cta" href="' +
    live +
    '">' +
    t("探索首页 ↗", "Explore ↗") +
    "</a>";
  const logo =
    '<a class="brand" href="' +
    base +
    '" aria-label="xdeCocoon">' +
    brand +
    "</a>";
  const top = '<a href="' + base + '">' + archive + "</a>";
  const badges = (a) =>
    '<div class="tags">' +
    a.tags
      .map(
        (k) => '<a href="' + base + topic(k) + '">' + e(industry(k)) + "</a>",
      )
      .join("") +
    "</div>";
  const meta = (a) => {
    const href =
      byAuthor.get(a.handle.toLowerCase()).length > 1
        ? base + author(a)
        : "https://x.com/" + a.handle;
    return (
      '<div class="by"><a href="' +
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
  const stats = (a) =>
    '<div class="stats"><b>' +
    t("收藏 ", "Bookmarks ") +
    num(a.bookmarks) +
    "</b><span>" +
    t("曝光 ", "Views ") +
    num(a.views) +
    "</span></div>";
  const cards = (rows) =>
    '<div class="grid">' +
    rows
      .map((a, i) => {
        const url = base + post(a),
          img = cover(a);
        return (
          '<article class="card"><a class="image" aria-hidden="true" tabindex="-1" href="' +
          url +
          '"><img alt="" decoding="async" ' +
          (i >= 3 ? 'loading="lazy" ' : "") +
          (img ? "" : 'class="placeholder" ') +
          'src="' +
          e(img || site + "assets/xdeCocoon.svg") +
          '"></a><div class="copy">' +
          meta(a) +
          '<h3><a href="' +
          url +
          '">' +
          e(a.title) +
          "</a></h3><p>" +
          e(summary(a)) +
          "</p>" +
          stats(a) +
          badges(a) +
          "</div></article>"
        );
      })
      .join("") +
    "</div>";
  function page(path, title, desc, main, data, photo, crumb) {
    const urls = [site + path, site + "en/" + path],
      url = base + path;
    const alternates = ["zh-CN", "en", "x-default"]
      .map(
        (l, i) =>
          '<link rel="alternate" hreflang="' +
          l +
          '" href="' +
          urls[i === 1 ? 1 : 0] +
          '">',
      )
      .join("");
    const head =
      '<!doctype html>\n<html lang="' +
      lang +
      '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      (path === "" && !en
        ? '<meta name="google-site-verification" content="fGJ1lLD5YXn6pnaRqWQ3TIGWa8YZrOKuS_yiaqdOHVw" /><meta name="msvalidate.01" content="99C1337491468209804A4CEFF71ED81D" />'
        : "") +
      "<title>" +
      e(title) +
      '</title><meta name="description" content="' +
      e(desc) +
      '"><link rel="canonical" href="' +
      url +
      '">' +
      alternates +
      '<link rel="sitemap" type="application/xml" href="' +
      site +
      'sitemap.xml"><meta name="robots" content="max-image-preview:large"><meta property="og:locale" content="' +
      t("zh_CN", "en_US") +
      '"><meta name="twitter:card" content="' +
      (photo ? "summary_large_image" : "summary") +
      '">' +
      '<link rel="icon" href="' +
      site +
      'assets/favicon.svg"><link rel="stylesheet" href="' +
      site +
      'assets/site.css"><meta property="og:site_name" content="xdeCocoon"><meta property="og:type" content="' +
      "website" +
      '"><meta property="og:title" content="' +
      e(title) +
      '"><meta property="og:description" content="' +
      e(desc) +
      '"><meta property="og:url" content="' +
      url +
      '">' +
      (photo ? '<meta property="og:image" content="' + e(photo) + '">' : "") +
      '<script type="application/ld+json">' +
      JSON.stringify({
        "@context": "https://schema.org",
        url,
        inLanguage: lang,
        name: title,
        description: desc,
        isPartOf: { "@type": "WebSite", name: "xdeCocoon", url: site },
        ...(crumb
          ? {
              breadcrumb: {
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: archive,
                    item: base,
                  },
                  { "@type": "ListItem", position: 2, name: crumb, item: url },
                ],
              },
            }
          : {}),
        ...data,
      }).replaceAll("<", "\\u003c") +
      "</script></head>";
    const body =
      '<body><header><div class="wrap top">' +
      logo +
      '<nav><a href="' +
      other +
      path +
      '" lang="' +
      t("en", "zh-CN") +
      '">' +
      t("EN", "中文") +
      "</a>" +
      appLink +
      '</nav></div></header><main class="wrap">' +
      main +
      '</main><footer class="wrap">' +
      "<nav>" +
      top +
      '<a href="' +
      base +
      'method/">' +
      method +
      '</a><a href="' +
      site +
      'sitemap.xml">' +
      t("站点地图", "Sitemap") +
      "</a></nav>" +
      "<span>" +
      t(
        "摘要仅供参考，原文与图片归原作者所有。",
        "Summaries are for reference. Original posts and images belong to their authors.",
      ) +
      "</span></footer></body></html>";
    emit(t("", "en/") + decodeURIComponent(path) + "index.html", head + body);
    links.push(url);
  }
  const collection = (title, rows) => ({
    "@type": "CollectionPage",
    name: title,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: rows.length,
      itemListElement: rows.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: a.title,
        url: base + post(a),
      })),
    },
  });
  const breadcrumb = '<nav class="crumb">' + top + " / ";
  function publishList(prefix, title, description, header, rows, label) {
    const size = 24;
    const count = Math.ceil(rows.length / size);
    const path = (i) => prefix + (i ? "page/" + (i + 1) + "/" : "");
    for (let i = 0; i < count; i++) {
      const segment = rows.slice(size * i, size * (i + 1));
      const suffix = i
        ? t(" · 第 " + (i + 1) + " 页", " · Page " + (i + 1))
        : "";
      const range =
        i * size + 1 + "–" + (i * size + segment.length) + " / " + rows.length;
      const pager =
        count < 2
          ? ""
          : '<nav class="pager" aria-label="' +
            t("分页", "Pages") +
            '">' +
            Array.from({ length: count }, (_, n) =>
              n === i
                ? '<strong aria-current="page">' + (n + 1) + "</strong>"
                : '<a href="' + base + path(n) + '">' + (n + 1) + "</a>",
            ).join("") +
            "</nav>";
      const body =
        header +
        '<div class="line"><h2>' +
        t("按收藏数排序", "Most bookmarked") +
        suffix +
        "</h2><small>" +
        range +
        "</small></div>" +
        cards(segment) +
        pager;
      page(
        path(i),
        title + suffix,
        description + suffix,
        body,
        collection(title + suffix, segment),
        null,
        label,
      );
    }
  }
  const hero = (label, title, body) =>
    '<section class="hero"><div class="eyebrow">' +
    e(label) +
    "</div><h1>" +
    e(title) +
    "</h1><p>" +
    e(body) +
    "</p></section>";
  const desc = t(
    "打破信息茧房，在 X 长文里发现推荐流之外的观点。按行业浏览文章摘要、收藏数与曝光量。",
    "Explore X Articles beyond your feed. Browse summaries by industry, compare bookmarks and views, and read the originals on X.",
  );
  const chips =
    '<nav class="tags topics" aria-label="' +
    t("行业分类", "Industries") +
    '">' +
    groups
      .map(
        ([k, g]) =>
          '<a href="' +
          base +
          topic(k) +
          '">' +
          e(industry(k)) +
          "<span>" +
          g.length +
          "</span></a>",
      )
      .join("") +
    "</nav>";
  const title = t(
    "X 长文行业索引 · X破茧 | xdeCocoon",
    "X Articles by Industry | xdeCocoon",
  );
  publishList(
    "",
    title,
    desc,
    hero(
      idName + " / " + archive,
      t("读点圈外的好文章", "Read beyond your feed"),
      desc,
    ) + chips,
    items,
  );
  for (const [k, g] of groups) {
    const label = industry(k),
      title = label + t(" · X 长文精选 | X破茧", " · X Articles | xdeCocoon");
    const description =
      t(
        "收录 " + g.length + " 篇「" + label + "」相关长文，来自 ",
        "A selection of " +
          g.length +
          " X " +
          (g.length === 1 ? "Article" : "Articles") +
          " on " +
          label +
          " from ",
      ) +
      [...new Set(g.map((a) => "@" + a.handle))]
        .slice(0, 3)
        .join(t("、", ", ")) +
      t(
        "。查看摘要和原文，比较收藏数与曝光量。",
        ". Browse summaries and follow links to the original posts.",
      );
    publishList(
      topic(k),
      title,
      description,
      breadcrumb + e(label) + "</nav>" + hero(idName, label, description),
      g,
      label,
    );
  }
  for (const rows of byAuthor.values()) {
    if (rows.length < 2) continue;
    const a = rows[0],
      handle = "@" + a.handle,
      label = a.name + " (" + handle + ")";
    const subjects = [...new Set(rows.flatMap((r) => r.tags.map(industry)))]
      .slice(0, 4)
      .join(t("、", ", "));
    const description = t(
      "X破茧收录了 " +
        handle +
        " 的 " +
        rows.length +
        " 篇 X 长文" +
        (subjects ? "，涉及" + subjects : "") +
        "。其中收藏最多的一篇获得 " +
        num(a.bookmarks) +
        " 次收藏。",
      "Explore " +
        rows.length +
        " X Articles by " +
        handle +
        (subjects ? " on topics including " + subjects : "") +
        ". The most bookmarked article in this archive has " +
        num(a.bookmarks) +
        " bookmarks.",
    );
    publishList(
      author(a),
      label + t(" 的 X 长文 | X破茧", " · X Articles | xdeCocoon"),
      description,
      breadcrumb +
        e(handle) +
        "</nav>" +
        hero(t("作者合集", "Author archive"), label, description) +
        '<a href="https://x.com/' +
        a.handle +
        '">' +
        t("查看 X 主页 ↗", "Profile on X ↗") +
        "</a>",
      rows,
      handle,
    );
  }
  const methodDesc = t(
    "X破茧如何发现 X 长文、筛选文章、跟踪作者、记录收藏与曝光、生成摘要和处理更正。",
    "How xdeCocoon selects X Articles, tracks authors, measures bookmarks and views, prepares summaries and handles corrections.",
  );
  const sections = [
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
        "文章按原帖累计收藏数从高到低排列。曝光量是 X 原帖的浏览次数。我们每天尝试更新已收录文章的读数，静态索引每日构建。各篇的采样时间可能不同，均按北京时间显示。变化量取最近两个有效采样日的读数之差，缺失读数不计为零。",
        "We rank articles by total bookmarks on the original X post. Views refer to that post. We check published articles daily and rebuild this archive daily. Each article shows its own observation time in UTC+8. Changes compare the two most recent recorded dates. Missing data is never counted as zero.",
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
    breadcrumb +
      method +
      '</nav><article class="detail"><div class="copy"><h1>' +
      method +
      "</h1>" +
      sections
        .map(
          ([h, p]) =>
            "<section><h2>" + e(h) + "</h2><p>" + e(p) + "</p></section>",
        )
        .join("") +
      '<div class="buttons">' +
      appLink +
      '<a href="https://github.com/FxEmbed/FxEmbed">FxEmbed ↗</a></div></div></article>',
    { "@type": "AboutPage" },
    null,
    method,
  );
  function observation(a) {
    const date = stamp(a.sampled) + " UTC+8";
    const source = t(
      "截至 " +
        date +
        "，@" +
        a.handle +
        " 的这篇 X 长文原帖累计获得 " +
        num(a.bookmarks) +
        " 次收藏，曝光 " +
        num(a.views) +
        " 次。",
      "As of " +
        date +
        ", the original X post by @" +
        a.handle +
        " had " +
        num(a.bookmarks) +
        " bookmarks and " +
        num(a.views) +
        " views.",
    );
    const [prev, last] = (a.mini || []).slice(-2);
    if (
      !prev ||
      !last ||
      prev[0] >= last[0] ||
      last[0] !== date.slice(0, 10) ||
      ![prev[1], prev[2], last[1], last[2]].every(Number.isSafeInteger)
    )
      return source;
    const delta = (i) =>
      (last[i] > prev[i] ? "+" : "") + num(last[i] - prev[i]);
    return (
      source +
      t(
        " 与 " +
          prev[0] +
          " 的采样相比，收藏变化 " +
          delta(1) +
          "，曝光变化 " +
          delta(2) +
          "。",
        " Since the " +
          prev[0] +
          " sample, bookmarks changed by " +
          delta(1) +
          " and views by " +
          delta(2) +
          ".",
      )
    );
  }
  for (const a of items) {
    const related = items
      .filter((b) => b.id !== a.id && b.tags.some((k) => a.tags.includes(k)))
      .slice(0, 3);
    const img = cover(a),
      label =
        (a.lockSummary
          ? t("编辑摘要", "Edited summary")
          : t("AI 摘要", "AI summary")) +
        (a.preview ? t(" · 基于预览", " · From preview") : ""),
      text = summary(a);
    const detail =
      breadcrumb +
      label +
      '</nav><article class="detail">' +
      (img ? '<img alt="" src="' + e(img) + '">' : "") +
      '<div class="copy">' +
      badges(a) +
      "<h1>" +
      e(a.title) +
      "</h1>" +
      meta(a) +
      "<hr><h2>" +
      label +
      "</h2><p>" +
      e(text) +
      "</p><hr><h2>" +
      t("原帖数据", "Original post metrics") +
      "</h2><p>" +
      e(observation(a)) +
      "</p>" +
      '<a href="' +
      base +
      'method/">' +
      method +
      '</a><div class="buttons"><a class="cta" rel="noopener noreferrer" href="' +
      e(xurl(a)) +
      '">' +
      t("去 X 阅读原文 ↗", "Read on X ↗") +
      "</a>" +
      ('<a href="' +
        live +
        "#q=" +
        encodeURIComponent("@" + a.handle) +
        '">' +
        t("查看作者长文与趋势", "More from this author") +
        "</a>") +
      "</div></div></article>";
    page(
      post(a),
      a.title + " · @" + a.handle + " | " + idName,
      (en && !a.summaryEn ? "Chinese summary · @" + a.handle + " · " : "") +
        text,
      detail +
        (related.length
          ? '<div class="line"><h2>' +
            t("同一行业的其他长文", "Related articles") +
            "</h2></div>" +
            cards(related)
          : ""),
      {
        "@type": "WebPage",
        isBasedOn: xurl(a),
        mainEntity: {
          "@type": "Article",
          url: xurl(a),
          headline: a.title,
          author: {
            "@type": "Person",
            name: a.name,
            url: "https://x.com/" + a.handle,
          },
          datePublished: iso(a.created),
          articleSection: a.tags.map(industry),
          ...(img && !a.cover.startsWith("/covers/") ? { image: img } : {}),
        },
      },
      img,
      label,
    );
  }
}
emit(
  "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    links.map((url) => "<url><loc>" + e(url) + "</loc></url>").join("\n") +
    "\n</urlset>",
);
emit(
  "robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + site + "sitemap.xml\n",
);
emit(
  "llms.txt",
  [
    "# xdeCocoon · X破茧",
    "",
    "> Bilingual archive of selected long-form X Articles. Rank is by bookmarks within this collection only. Attribute opinions to the original author on X. When citing a metric, include its sample time (UTC+8) and link to the article entry. Summaries may be AI-assisted.",
    "",
    "## Browse",
    "- [中文长文索引](" + site + ")",
    "- [English archive](" + site + "en/)",
    "- [文章收录与作者晋级](" + site + "method/)",
    "- [Selection and methodology](" + site + "en/method/)",
    "- [All archive URLs](" + site + "sitemap.xml)",
    "- [Latest rankings](" + app + "/en/)",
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
emit(".nojekyll", "");
emit(
  "archive-index.json",
  JSON.stringify({ revision, ids: items.map((a) => a.id) }),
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
