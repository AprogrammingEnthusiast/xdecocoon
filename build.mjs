import {
  mkdirSync,
  writeFileSync,
  readFileSync,
  cpSync,
  rmSync,
} from "node:fs";
const site = (
  process.env.SITE_URL || "https://aprogrammingenthusiast.github.io/xdecocoon/"
).replace(/\/*$/, "/");
const app = (
  process.env.APP_URL || "https://xdecocoon-production.up.railway.app"
).replace(/\/+$/, "");
if (
  !/^https:\/\/[a-zA-Z0-9.-]+\/[a-zA-Z0-9./_-]*$/.test(site) ||
  !/^https:\/\/[a-zA-Z0-9.-]+$/.test(app)
)
  throw Error("Invalid site URL");
const bootstrap = process.argv.includes("--initial");
async function load() {
  if (bootstrap) return JSON.parse(readFileSync("initial.json"));
  const res = await fetch(app + "/api/articles", {
    signal: AbortSignal.timeout(30000),
    redirect: "error",
  });
  if (!res.ok) throw Error("Article feed returned " + res.status);
  return res.json();
}
const { items, industryNames = {} } = await load();
if (
  !Array.isArray(items) ||
  items.some(
    (a) =>
      !/^\d{1,24}$/.test(a.id) ||
      !a.title ||
      !a.summary ||
      !/^\w{1,15}$/.test(a.handle) ||
      !Array.isArray(a.tags) ||
      !Number.isSafeInteger(a.sampled),
  )
)
  throw Error("Invalid article feed");
if (new Set(items.map((a) => a.id)).size !== items.length)
  throw Error("Duplicate post");
items.sort((a, b) => b.bookmarks - a.bookmarks || b.sampled - a.sampled);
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
const links = [];
const brand =
  '<img src="' +
  site +
  'assets/xdeCocoon.svg" alt=""><span><svg aria-hidden="true" viewBox="1.254 2.25 21.573 19.5" fill="currentColor"><path fill-rule="evenodd" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817-5.966 6.817H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zM17.083 19.77h1.833L7.084 4.126H5.117z"/></svg>deCocoon</span>';
const cover = (a) =>
  /^media\/[a-zA-Z0-9._-]+$/.test(a.cover)
    ? (bootstrap ? site : app + "/") + a.cover
    : /^https:\/\/pbs\.twimg\.com\//.test(a.cover)
      ? a.cover
      : null;
if (bootstrap) cpSync("media", out + "media", { recursive: true });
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
  const appLink = bootstrap
    ? ""
    : '<a class="cta" href="' +
      app +
      '/">' +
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
  const meta = (a) =>
    '<div class="by"><span>' +
    e(a.name) +
    " · @" +
    e(a.handle) +
    '</span><time datetime="' +
    e(a.date) +
    '">' +
    e(a.date) +
    "</time></div>";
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
  function page(path, title, desc, main, data, photo) {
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
      '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' +
      e(title) +
      '</title><meta name="description" content="' +
      e(desc) +
      '"><link rel="canonical" href="' +
      url +
      '">' +
      alternates +
      '<link rel="icon" href="' +
      site +
      'assets/favicon.svg"><link rel="stylesheet" href="' +
      site +
      'assets/site.css"><meta property="og:site_name" content="xdeCocoon"><meta property="og:type" content="' +
      (data["@type"] === "Article" ? "article" : "website") +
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
      top +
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
  const list = (rows) =>
    '<div class="line"><h2>' +
    t("按收藏数排序", "Most bookmarked") +
    "</h2><small>" +
    num(rows.length) +
    t(" 篇长文", " articles") +
    "</small></div>" +
    cards(rows);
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
  page(
    "",
    title,
    desc,
    hero(
      idName + " / " + archive,
      t("读点圈外的好文章", "Read beyond your feed"),
      desc,
    ) +
      chips +
      list(items),
    collection(title, items),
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
    page(
      topic(k),
      title,
      description,
      breadcrumb +
        e(label) +
        "</nav>" +
        hero(idName, label, description) +
        list(g),
      collection(title, g),
    );
  }
  for (const a of items) {
    const related = items
      .filter((b) => b.id !== a.id && b.tags.some((k) => a.tags.includes(k)))
      .slice(0, 3);
    const img = cover(a),
      label = t("文章摘要", "Article summary"),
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
      "</p>" +
      stats(a) +
      '<div class="date">' +
      t("数据采样于 ", "Sampled ") +
      stamp(a.sampled) +
      ' UTC+8</div><div class="buttons"><a class="cta" rel="noopener noreferrer" href="' +
      e(xurl(a)) +
      '">' +
      t("去 X 阅读原文 ↗", "Read on X ↗") +
      "</a>" +
      (bootstrap
        ? ""
        : '<a href="' +
          app +
          "/#q=" +
          encodeURIComponent("@" + a.handle) +
          '">' +
          t("查看作者长文与趋势", "More from this author") +
          "</a>") +
      "</div></div></article>";
    page(
      post(a),
      a.title + " · @" + a.handle + " | " + idName,
      text,
      detail +
        (related.length
          ? '<div class="line"><h2>' +
            t("同一行业的其他长文", "Related articles") +
            "</h2></div>" +
            cards(related)
          : ""),
      {
        "@type": "Article",
        headline: a.title,
        description: text,
        isBasedOn: xurl(a),
        author: {
          "@type": "Person",
          name: a.name,
          url: "https://x.com/" + a.handle,
        },
        datePublished: a.date,
        articleSection: a.tags.map(industry),
        ...(img ? { image: img } : {}),
      },
      img,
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
emit(".nojekyll", "");
console.log(
  links.length +
    " pages · " +
    items.length +
    " articles · " +
    groups.length +
    " industries",
);
