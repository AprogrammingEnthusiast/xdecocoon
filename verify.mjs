import { readingNotes } from "./reading-notes.mjs";
import { readLink, reference, identify } from "./cite.mjs";
import assert from "node:assert/strict";
import { digest } from "./publishing.mjs";
import { feedLimit } from "./feed.mjs";
import { readFileSync, existsSync, readdirSync, appendFileSync } from "node:fs";
const root = (
  process.env.SITE_URL || "https://articles.xdecocoon.com/"
).replace(/\/*$/, "/");
const publisherUrl = (process.env.APP_URL || "https://xdecocoon.com").replace(/\/*$/, "/");
const read = (path) => readFileSync("_dist/" + path, "utf8");
const sitemap = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (m) => m[1],
);
const urls = new Set(sitemap);
const homepage = en => root + (en ? "" : "zh/");
const homeFile = en => (en ? "" : "zh/") + "index.html";
const isEnglish = url => url === root || url.startsWith(root + "en/");
assert(urls.has(root) && urls.has(root + "zh/"), "Missing canonical homepage");
assert(!urls.has(root + "en/"), "The explicit English alias must stay outside the sitemap");
assert.equal(read("en/index.html"),read("index.html"),"Legacy English home must stay usable");

const verifiedDownloads = new Set();
assert(read("assets/visits.js").includes("/api/visits"));
assert(read("assets/visits.css").includes(":host"));
const stylesheet = root + "assets/site.css?v=" + digest(read("assets/site.css")).slice(0, 16);
const stylesheetTag = '<link rel="stylesheet" href="' + stylesheet + '">';
assert(read("404.html").includes(stylesheetTag), "404 stylesheet version");
assert(read("robots.txt").includes("Sitemap: " + root + "sitemap.xml"));
assert(read("llms.txt").includes(root + "sitemap.xml"));
assert.match(read("llms.txt"), /free to browse/i);
const files = readdirSync("_dist", { recursive: true }).filter((f) =>
  f.endsWith("index.html") && f !== "en/index.html",
);
assert(urls.size > 0);
assert.equal(sitemap.length, urls.size, "Duplicate sitemap entry");
assert.equal(files.length, urls.size);
const { ids, revision, sitemapDigest, sections } = JSON.parse(
  read("archive-index.json"),
);
// The live site only advertises resources in a verified bilingual release.
const resourcePaths = {
  industries: "industries/",
  authors: "authors/",
  trends: "trends/",
  guide: "guides/find-x-articles/",
  "reading-guides": "guides/",
  "advanced-search": "tools/x-advanced-search/",
  cite: "tools/cite-x-post/",
  "bookmark-rates": "research/bookmarks-per-1000-views/",
  "study-article-age": "research/do-older-x-articles-gain-bookmarks/",
  "study-2026-12-26": "research/2026-12-26/",
  atom: "feed.xml",
};
assert.deepEqual([...sections].sort(), Object.keys(resourcePaths).sort());
for (const path of Object.values(resourcePaths)) {
  for (const prefix of ["", "en/"]) {
    const url = root + prefix + path;
    if (path !== "feed.xml") assert(urls.has(url), url);
    assert(read("llms.txt").includes("(" + url + ")"), url);
  }
}
assert.equal(
  sitemapDigest,
  digest(read("sitemap.xml")),
  "Sitemap version differs from archive manifest",
);
assert.match(revision, /^[a-f0-9]{64}$/);
assert(ids.length > 0);
assert.equal(ids.length, new Set(ids).size);
assert.equal(
  sitemap.filter((u) => u.startsWith(root + "articles/")).length,
  ids.length,
);
for (const id of ids)
  for (const lang of ["", "en/"]) {
    assert(
      urls.has(root + lang + "articles/" + id + "/"),
      "Missing translation for " + id,
    );
  }
for (const key of ["google-site-verification", "msvalidate.01"])
  assert(
    read("index.html").split('name="' + key + '" content="').length === 2,
    key,
  );
const history = JSON.parse(read("page-history.json"));
assert.equal(history.revision, revision);
assert.equal(Object.keys(history.pages).length, urls.size);
assert(read("404.html").includes('name="robots" content="noindex"'));
const icon = root + "assets/xdecocoon-512.png";
const image = readFileSync("_dist/assets/xdecocoon-512.png");
assert.equal(image.toString("hex", 0, 8), "89504e470d0a1a0a");
assert.equal(image.readUInt32BE(16), 512);
assert.equal(image.readUInt32BE(20), 512);
for (const locale of ["zh", "en"]) {
  for (const name of ["share-", "study-20261226-", "study-20261227-"]) {
    const pic = readFileSync("_dist/assets/" + name + locale + ".png");
    assert.equal(pic.readUInt32BE(16), 1200);
    assert.equal(pic.readUInt32BE(20), 630);
  }
}
const proof = process.env.XDE_INDEXNOW_KEY;
if (proof)
  assert(read(proof + ".txt").trim() === proof, "Invalid ownership resource");
const xmlRows = read("sitemap.xml").trim().split("\n").slice(2, -1);
assert.equal(xmlRows.length, urls.size);
for (const line of xmlRows) {
  const match = line.match(
    /^<url><loc>([^<]+)<\/loc>(?:<lastmod>(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)<\/lastmod>)?<\/url>$/,
  );
  assert(match, "Unexpected sitemap line");
  const [, url, date] = match;
  assert(urls.has(url));
  assert.equal(date || null, history.pages[url]?.[1]);
  assert.match(history.pages[url][0], /^[a-f0-9]{64}$/);
  if (date) assert(Date.parse(date) <= Date.now() + 300000, "Future lastmod");
}
const nav = new Map(),
  titles = new Map(),
  descriptions = new Map();
const warnings = [];
const topicFeatures = new Map();
const articleLinks = new Map(), membersByTopic = new Map();
const writerLists = new Map();
function checkText(values, text, url) {
  assert(text?.trim(), url);
  const key = text.trim().replace(/\s+/g, " ").toLowerCase();
  if (values.has(key)) warnings.push([url, values.get(key)]);
  values.set(key, url);
}
for (const file of files) {
  const html = read(file);
  assert(html.includes(stylesheetTag), file + " stylesheet version");
  if (root === "https://articles.xdecocoon.com/")
    assert(
      !html.includes("https://aprogrammingenthusiast.github.io/xdecocoon/"),
      file,
    );
  const single = (regex) => {
    const found = [...html.matchAll(regex)];
    assert.equal(found.length, 1, file + " " + regex);
    return found[0][1];
  };
  const url = single(/<link rel="canonical" href="([^"]+)"/g);
  assert(url.startsWith(root) && urls.has(url) && !nav.has(url), url);
  assert.equal(decodeURIComponent(url.slice(root.length)) + "index.html", file);
  const en = isEnglish(url);
  const homePage = url === homepage(en);
  const key = homePage ? "" : url.slice(root.length).replace(/^en\//, "");
  assert.equal(html.includes('<script data-home-routing>'), homePage, "Home-only detection "+url);
  assert.ok(html.includes('class="brand" href="'+homepage(en)+'"'),"Header home "+url);
  assert.ok(html.includes('class="cta" href="'+publisherUrl+(en?"":"zh/")+'"'),"Main site home "+url);
  // A reader entering on page two or later must keep the same topic and language.
  if (key.startsWith("industries/")) {
    const live = publisherUrl + (en ? "" : "zh/");
    const nav = single(/<nav class="buttons" data-topic-live=""[^>]*>([\s\S]*?)<\/nav>/g);
    const links = [...nav.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    if (key === "industries/") {
      assert.deepEqual(links, [live + "topics/"], url);
    } else {
      const parts = /^industries\/([^/]+)\/(?:page\/\d+\/)?$/.exec(key);
      assert.ok(parts, url);
      assert.ok(links.length === 1 || links.length === 2, url);
      assert.equal(links[0], live + "#tag=" + parts[1], url);
      const params = new URLSearchParams(new URL(links[0]).hash.slice(1));
      assert.deepEqual([...params], [["tag", decodeURIComponent(parts[1])]], url);
      if (links[1]) {
        assert.ok(links[1].startsWith(live), url);
        assert.match(links[1].slice(live.length), /^topics\/[a-z-]+\/$/, url);
      }
    }
  } else {
    assert.ok(!html.includes('data-topic-live=""'), url);
  }
  if (!key.startsWith("articles/")) {
    for (const [, card] of html.matchAll(/<article class="card">([\s\S]*?)<\/article>/g)) {
      const detail = /<h3><a href="([^"]+)"/.exec(card)?.[1];
      const id = detail?.split("/").at(-2);
      assert.match(id, /^[1-9]\d{0,23}$/, url);
      assert.equal(detail, root + (en ? "en/" : "") + "articles/" + id + "/", url);
      const expected = publisherUrl + (en ? "" : "zh/") + "trends/" + id + "/";
      const links = [...card.matchAll(/<a data-main-history="" href="([^"]+)" aria-label="[^"]+">/g)];
      assert.deepEqual(links.map(link => link[1]), [expected], url);
    }
  }
  const supportPage = publisherUrl + (en ? "" : "zh/") + "about/";
  assert.ok(html.includes('href="'+supportPage+'#contact"'),url);
  assert.ok(html.includes('href="'+supportPage+'"'),url);
  if (key==="tools/x-advanced-search/") {
    const dates = publisherUrl + (en ? "en/" : "") + "tools/twitter-search-by-date/";
    assert.ok(html.includes('href="'+dates+'"'),url);
  }
  // Followers of an author should reach that same author's public collection,
  // even if only the archive is indexed. These URLs do not create a new
  // crawlable query page or depend on JavaScript on the referring site.
  const authorLanding = /^authors\/([a-z0-9_]{1,15})\/$/.exec(key);
  if (authorLanding) {
    const handle = authorLanding[1];
    const destination = publisherUrl + (en ? "" : "zh/");
    const authorAction = single(/<nav class="buttons" data-author-live=""[^>]*>([\s\S]*?)<\/nav>/g);
    const paths = [...authorAction.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(paths.length,3,url);
    assert.equal(paths[0],destination+"#q="+encodeURIComponent("from:"+handle),url);
    assert.ok(paths[1].startsWith(destination+"trends/"),url);
    const article = paths[1].slice((destination+"trends/").length);
    assert.match(article,/^[1-9]\d{0,23}\/$/,url);
    assert.ok(html.includes('href="'+root+(en?"en/":"")+"articles/"+article+'"'),url);
    assert.equal(paths[2].toLowerCase(),"https://x.com/"+handle,url);
    assert.ok(!authorAction.includes("noreferrer")&&!authorAction.includes("onclick"),url);
  }
  if(homePage) {
    assert.ok(html.includes('data-home-locale="'+(en?"zh":"en")+'"'));
    assert.ok(html.includes('href="'+homepage(!en)+'" hreflang='));
    assert.ok(html.indexOf('<script data-home-routing>')<html.indexOf('<title>'));
  }
  for (const [lang, prefix] of [
    ["zh-CN", ""],
    ["en", "en/"],
    ["x-default", ""],
  ]) {
    const alt = homePage ? homepage(lang !== "zh-CN") : root + prefix + key;
    assert(
      urls.has(alt) &&
        html.includes(
          '<link rel="alternate" hreflang="' + lang + '" href="' + alt + '">',
        ),
      url,
    );
  }
  assert(single(/<h1>([^<]+)<\/h1>/g).trim());
  checkText(titles, single(/<title>([^<]+)<\/title>/g), url);
  checkText(
    descriptions,
    single(/<meta name="description" content="([^"]+)"/g),
    url,
  );
  const data = JSON.parse(
    single(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
  );
  assert.equal(data.url, url);
  assert.equal(data["@id"], url + "#webpage");
  assert.equal(data.isPartOf["@id"], root + "#website");
  const publisher = data.isPartOf.publisher;
  assert.equal(publisher?.["@type"], "Organization", url);
  assert.equal(publisher["@id"], publisherUrl + "#publisher");
  assert.equal(publisher.url, publisherUrl);
  assert.equal(publisher.name, "xdeCocoon");
  assert.equal(publisher.logo, icon);
  assert.equal(data.publisher["@id"], publisher["@id"]);
  assert(!JSON.stringify(publisher).includes("x.com/"), url);
  assert(!html.includes('name="twitter:site"'));
  for (const [byline] of html.matchAll(/<div class="by"><a\b[^>]*>/g))
    assert(byline.includes('rel="author"'), url);
  assert.equal(single(/<meta property="og:url" content="([^"]+)"/g), url);
  assert.equal(
    single(/<meta name="twitter:image" content="([^"]+)"/g),
    single(/<meta property="og:image" content="([^"]+)"/g),
  );
  assert.equal(
    single(/<meta name="twitter:card" content="([^"]+)"/g),
    "summary_large_image",
  );
  assert(html.includes('name="robots" content="max-image-preview:large"'));
  assert(html.includes('data-visit-settings="1"') && html.includes('src="'+root+'assets/visits.js" defer'),url);
  assert.notEqual(data.name, "undefined", url);
  assert.notEqual(data.description, "[object Object]", url);
  for (const [tag] of html.matchAll(/<img\s[^>]+>/g)) {
    if (tag.includes('width="640"'))
      assert(
        tag.includes(
          en ? 'alt="View the summary and trends for “' : 'alt="查看《',
        ),
        url,
      );
    if (tag.includes('width="800"'))
      assert(/alt="[^"]+@\w+/.test(tag) || /alt="@\w+/.test(tag), url);
    assert(
      /width="\d+"/.test(tag) && /height="\d+"/.test(tag) && /alt="/.test(tag),
      url,
    );
  }
  assert.equal(data.inLanguage, en ? "en" : "zh-CN");
  assert.equal(data.inLanguage, single(/<html lang="([^"]+)"/g));
  assert.equal(data.isPartOf.name, "xdeCocoon");
  assert.equal(data.isPartOf.image, icon);
  assert(
    html.includes('rel="apple-touch-icon" sizes="512x512" href="' + icon + '"'),
  );
  assert.equal(data.isPartOf.isAccessibleForFree, true);
  if (homePage) {
    assert.equal(data.isAccessibleForFree, true);
    assert.match(data.description, en ? /free/i : /免费/);
    assert.match(data.name, en ? /^xdeCocoon / : /^X破茧 xdeCocoon /);
  }
  assert(!html.includes(".up.railway.app/"), url);
  const dests = new Set();
  for (const [, dest] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (dest.startsWith("#")) {
      assert.equal(html.split('id="' + decodeURIComponent(dest.slice(1)) + '"').length, 2, url + dest);
      continue;
    }
    if (!dest.startsWith(root) || dest === stylesheet) continue;
    const [target, fragment] = dest.split("#");
    const path = decodeURIComponent(target.slice(root.length)) + (target.endsWith("/") ? "index.html" : "");
    assert(existsSync("_dist/" + path), dest);
    if (fragment) {
      assert(urls.has(target), target);
      assert.equal(read(path).split('id="' + decodeURIComponent(fragment) + '"').length, 2, dest);
    }
  }
  for (const [, dest] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    const target = dest.split("#")[0];
    if (target.startsWith(root) && target.endsWith("/")) {
      assert(urls.has(target), target);
      dests.add(target);
    }
  }
  nav.set(url, dests);
  const entity = data.mainEntity;
  if (["guides/claude-code-vs-codex/","research/bookmarks-per-1000-views/","research/do-older-x-articles-gain-bookmarks/"].includes(key)) {
    const plot=data.primaryImageOfPage;
    assert.equal(plot.width,1600,url);
    assert.equal(plot.height,900,url);
    assert.equal(plot.url,plot.contentUrl);
    assert.equal(plot.url,single(/<meta property="og:image" content="([^"]+)"/g));
    const charts=[...html.matchAll(/<img class="study-image" src="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(charts.length,key.includes("bookmarks-per-1000")?2:1);
    assert.equal(plot.url,charts[0]);
    assert.equal(plot.encodingFormat,"image/png");
    assert.equal(plot.creator["@id"],publisher["@id"]);
    assert.equal(plot.inLanguage,en?"en":"zh-CN");
    assert(plot.url.endsWith(en?"-en.png":"-zh.png"));
    assert(plot.caption&&html.includes(plot.caption)&&plot.creditText==="xdeCocoon");
    assert(html.includes('href="'+plot.url+'" download'));
    assert(html.includes('property="og:image:width" content="1600"'));
    assert(html.includes('property="og:image:height" content="900"'));
    const sample=key.includes("bookmarks-per-1000")?data.hasPart.find(s=>s.url===url+"#dec29"):entity;
    assert.equal(sample.image,plot.url,url);
    const file=readFileSync("_dist/"+plot.url.slice(root.length));
    assert(file.length>40000&&file.length<500000);
    assert.equal(file.readUInt32BE(16),1600);
    assert.equal(file.readUInt32BE(20),900);
  }
  if (key.startsWith("guides/") && key !== "guides/") {
    const home = root + (en ? "en/" : "");
    const trail = data.breadcrumb.itemListElement;
    assert.deepEqual(trail.map(part => part.item), [homepage(en), home + "guides/", url], url);
    const pathNav = html.match(/<nav class="crumb"[^>]*>(.*?)<\/nav>/s)?.[1];
    assert.ok(pathNav?.includes('href="' + home + 'guides/"'), url);
  }
  if (key.startsWith("articles/")) {
    const primarySite=publisherUrl + (en?"en/":"");
    const publicId=key.split("/")[1];
    assert(html.includes('href="'+primarySite+"reading-lists/#posts="+publicId+'"'),"Missing public list link "+url);
    const source = data.isBasedOn;
    const refs=JSON.parse(single(/<script id="cite-data" type="application\/json">([\s\S]+?)<\/script>/g));
    assert.equal(refs.length,1);
    const entry=identify(refs,readLink(source.url));
    assert.equal(entry.url,source.url);
    assert.equal(entry.title,source.name.replace(/\s+/gu," ").trim());
    assert(html.includes('<details id="cite"'));
    const plain=single(/<p id="cite-original" dir="auto">([^<]+)<\/p>/g);
    const quoted=reference(entry,en).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
    assert.equal(plain,quoted,url);
    const metrics=single(/<p id="cite-metrics" dir="auto">([^<]+)<\/p>/g);
    assert(metrics.includes("xdeCocoon")&&metrics.includes("UTC+8")&&metrics.endsWith(url+"#metrics"),url);
    assert(html.includes('<script type="module" src="'+root+'assets/cite.js"></script>'));
    assert(html.includes('href="'+root+(en?"en/":"")+'tools/cite-x-post/"'));
    assert.equal(data["@type"], "WebPage");
    assert.equal(source["@type"], "CreativeWork");
    assert.equal(data.citation["@id"], source.url);
    // The localized lead must keep the writer's title in the visible page.
    const head = html.split('<article class="detail">')[1]?.split(/<img |<hr>/)[0] || "";
    const originalTitle = source.name.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
    assert(head.includes("<h1>") && head.includes(originalTitle), url);
    assert(head.includes('href="' + source.url + '"'), url);
    if (!head.includes("<h1>" + originalTitle + "</h1>")) {
      const info = readingNotes.get(key.split("/")[1]);
      const from = info?.[1] === "both" ? info[2].originalLanguage : (en ? "zh-CN" : "en");
      assert(["zh-CN", "en", "ja", "pt", "mul"].includes(from), url);
      assert.deepEqual(source.inLanguage, from === "mul" ? ["en", "zh-CN"] : from, url);
      assert(head.includes('<span lang="' + from + '">' + originalTitle + "</span>"), url);
    }
    assert(html.includes('id="summary"') && html.includes('id="metrics"'));
    const lead = html.match(/<aside id="reading-note"[^>]*><h2>[^<]*<\/h2><p>([^<]*)<\/p>/)?.[1]
      || html.match(/<section id="summary"><h2>[^<]*<\/h2><p>([^<]*)<\/p>/)?.[1];
    if (lead) {
      const visible = lead.trim().replace(/\s+/gu, " ");
      for (const attr of ['name="description"', 'property="og:description"', 'name="twitter:description"'])
        assert(html.includes(attr + ' content="' + visible + '"'), url + " " + attr);
    } else {
      assert(en && html.includes("English translation pending") && data.description.includes("Chinese summary"), url);
    }

    assert(
      html.includes('fetchpriority="high"') ||
        !html.includes('width="800" height="450"'),
    );
    assert(!data.author && !data.datePublished);
    assert(html.includes('rel="author" href="' + source.creator.url + '"'), url);
    assert.notEqual(source.creator["@id"], publisher["@id"]);
    const handle = new URL(source.creator.url).pathname.slice(1);
    const topics = data.about.map(row => row.url);
    for (const topic of topics) {
      if (!membersByTopic.has(topic)) membersByTopic.set(topic, []);
      membersByTopic.get(topic).push(url);
    }
    const suggestions = [...html.matchAll(/<a class="image"[^>]+href="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(suggestions).size, suggestions.length, url);
    assert(!suggestions.includes(url), url);
    articleLinks.set(url, { writer: handle.toLowerCase(), topics, suggestions });
    const liveHome = publisherUrl + (en ? "" : "zh/");
    const link = liveHome + "trends/" + publicId + "/";
    assert(head.includes('class="open-trend" href="' + link + '"'),url+" opens its public interactive tracker");
    assert.equal(data.relatedLink,link);
    const continuation=html.match(/<a class="continue-live" href="([^"]+)">/);
    assert(continuation?.[1].startsWith(liveHome),url);
    assert.match(continuation[1].slice(liveHome.length),/^(?:rising|topics\/[a-z-]+)\/$/);
    const previous = liveHome+"#q="+encodeURIComponent("@"+handle)+"&amp;trend="+publicId;
    assert(html.includes('href="'+previous+'"'),url+" retains the modal link");
    assert.equal(
      source.url,
      source.creator.url + "/status/" + key.split("/")[1],
    );
    assert(
      source.url.startsWith("https://x.com/") &&
        html.includes('href="' + source.url + '"'),
      url,
    );
    assert(
      html.includes(" UTC+8") &&
        Number.isFinite(Date.parse(source.datePublished)),
      url,
    );
    assert.equal(data.breadcrumb.itemListElement.at(-1).item, url);
  } else if (key === "guides/find-x-articles/") {
    const list = html.match(/<ol class="writer-additions">(.+?)<\/ol>/)?.[1] ?? "";
    const rows = [...list.matchAll(/<li value="(\d+)"><strong>@([^<]+)<\/strong> · <a href="([^"]+)"/g)];
    writerLists.set(en ? "en/" : "", rows.map(([, n, h, link]) => [+n, h.toLowerCase(), link]));
    assert.equal(entity["@type"], "Article");
    assert.equal(entity.author.name, "xdeCocoon");
    assert.equal(entity.author["@id"], publisher["@id"]);
    assert.equal(entity.mainEntityOfPage["@id"], data["@id"]);
    assert(dests.has(entity.citation));
    assert(html.includes("#sort=new&amp;range=7"));
    assert(dests.has(root + (en ? "en/" : "") + "trends/"), url);
    assert.equal(entity.inLanguage, data.inLanguage);
  } else if (key === "guides/") {
    assert.equal(data["@type"], "CollectionPage");
    assert.equal(entity["@type"], "ItemList");
    const targets = new Set(entity.itemListElement.map(g => g.url));
    assert.equal(targets.size, entity.numberOfItems);
    const prefix = root + (en ? "en/" : "") + "guides/";
    const groups = [...html.matchAll(/<section id="([a-z-]+)"[^>]*>[\s\S]*?<ul class="reading-index">([\s\S]*?)<\/ul>/g)];
    assert.ok(groups.length > 1, "guide topics need direct destinations");
    const rendered = groups.flatMap(([, id, group]) => {
      assert(html.includes('href="#' + id + '"'), id);
      const links = [...group.matchAll(/<a href="([^"]+)"/g)].map(m => m[1]);
      assert.ok(links.length, id);
      return links;
    });
    assert.deepEqual(rendered, entity.itemListElement.map(g => g.url), url);
    assert(targets.has(prefix + "find-x-articles/"));
    for (const target of urls) {
      if (target.startsWith(prefix) && target !== prefix) {
        assert(targets.has(target) && dests.has(target), target);
      }
    }
  } else if (key.startsWith("guides/")) {
    assert.equal(entity["@type"], "Article");
    assert.equal(entity.author["@id"], publisher["@id"]);
    assert.equal(entity.mainEntityOfPage["@id"], data["@id"]);
    assert.equal(entity.inLanguage, data.inLanguage);
    assert(html.includes('datetime="' + entity.datePublished + '"'));
    for (const ref of entity.isBasedOn ?? []) {
      assert(new URL(ref.url).protocol === "https:" && html.includes('href="' + ref.url + '"'), ref.url);
    }
    if (["git-vs-github", "claude-code-review", "claude-code-best-practices", "claude-code-skills", "remember-what-you-read", "learning-by-doing", "codex-skills", "claude-code-subagents", "openclaw-vs-claude-code"].includes(key.split("/")[1])) {
      const section = html.split('id="checks">')[1]?.split("</section>")[0];
      assert(section?.includes("<caption>") && html.includes('href="#checks"'), url);
      assert(entity.isBasedOn?.length, url);
      for (const ref of entity.isBasedOn)
        assert(section.includes('href="' + ref.url + '"'), ref.url);
    }
    if (key === "guides/codex-skills/") {
      const file = "data/audit-bookmark-changes." + (en ? "en" : "zh") + ".md";
      const example = read(file).trim();
      assert(example.startsWith("---\nname: audit-bookmark-changes\ndescription: "));
      assert(html.includes('download="SKILL.md" href="' + root + file + '"'));
      assert(html.includes("<pre><code>"+example+"</code></pre>"));
      assert(!example.includes("://"));
      verifiedDownloads.add(root+file);
    }
    if (key === "guides/claude-code-vs-codex/") {
      assert(html.includes('href="#observations"') && html.includes('id="observations"'), url);
      const csv = "data/2026-12-28-tools.csv";
      assert.equal(entity.hasPart.distribution.contentUrl, root + csv);
      assert(html.includes('download href="' + root + csv + '"'));
      const data = read(csv).trim().split(/\r?\n/).slice(1);
      assert.equal(data.length, 63);
      const orig = read("data/2026-12-28-rates.csv").trim().split(/\r?\n/);
      const unique = new Set();
      for (const row of data) {
        const [n, group, hasHan, author, bookmarks, views] = row.split(",");
        assert(!unique.has(n) && /^(?:claude_code|codex|both)$/.test(group));
        unique.add(n);
        assert.equal([n, author, bookmarks, views].join(","), orig[+n]);
        assert(/^[01]$/.test(hasHan));
      }
    }
    const citations = entity.citation ?? [];
    assert.equal(new Set(citations.map(c => c.url)).size, citations.length);
    const prefix = en ? "en/" : "";
    assert(dests.has(root + prefix + "guides/"));
    assert.equal(html.match(/class="read-original"/g)?.length ?? 0, citations.length);
    for (const c of citations) {
      const id = c.url.split("/").at(-1);
      const path = prefix + "articles/" + id + "/";
      assert(ids.includes(id) && dests.has(root + path), url);
      assert.equal(c.url, c.creator.url + "/status/" + id);
      assert(html.includes('href="' + c.url + '"'), url);
      assert(read(path + "index.html").includes('href="' + url + '"'), path);
    }
  } else if (key === "research/bookmarks-per-1000-views/") {
    const ranking="data/2026-12-29-ranking.csv";
    assert.equal(digest(read(ranking)), "819df885667cc97e0eabb996fdab1b5749bdc4e82c3c2c311c56226998ee5e5e");
    const panel=JSON.parse(single(/<script id="rank-data" type="application\/json">([\s\S]+?)<\/script>/g));
    assert.equal(panel.fixed.rows.length,935);
    assert(panel.fixed.rows.every(row=>Object.keys(row).length===3 && row.views>0 && row.bookmarks>=0 && row.index>0));
    assert(html.includes('download href="'+root+ranking+'"'));
    assert(html.includes('id="dec29"')&&html.includes('id="compare"'));
    verifiedDownloads.add(root+ranking);
    const fixed = "data/2026-12-28-rates.csv";
    assert.equal(digest(read(fixed)), "81d6ec3ba344cc6f31aed581355dfb8307d8771ed06512a6db3a8231bb80715a");
    assert(html.includes('id="citation"') && html.includes('id="fixed"'));
    assert(html.includes("48.23%") && html.includes("7.15") && html.includes("3.56"));
    for (const sample of [entity, ...data.hasPart]) {
      assert.equal(sample["@type"], "Dataset");
      assert.equal(sample.creator["@id"], publisher["@id"]);
      assert.equal(sample.license, url + "#citation");
      assert.equal(sample.distribution.license, sample.license);
      assert.equal(sample.distribution.encodingFormat, "text/csv");
      assert(html.includes(sample.temporalCoverage));
      const file = sample.distribution.contentUrl;
      assert(html.includes('download href="' + file + '"'));
      assert(file.startsWith(root));
      if (file === root + fixed || file === root+ranking) {
        assert(html.includes('<img class="study-image" src="'+sample.image+'"'));
        if(file===root+ranking)assert.equal(sample.version,digest(read(ranking)));
        continue;
      }
      assert.equal(file, root + "data/bookmarks-per-1000-views.csv");
      const body = read(file.slice(root.length));
      assert.equal(digest(body), sample.version);
      const records = body.trim().split("\n").slice(1);
      const seen = new Set();
      const ratios = [];
      let bookmarks = 0, views = 0;
      for (const [i, line] of records.entries()) {
        const [index, day, post, b, v, ratio, links, extra] = line.split(",");
        assert.equal(extra, undefined);
        assert.equal(Number(index), i+1);
        assert.equal(day, sample.temporalCoverage);
        assert.match(post, /^https:\/\/x\.com\/\w+\/status\/\d+$/);
        const id = post.split("/").at(-1);
        assert(urls.has(root + "articles/" + id + "/") && !seen.has(id));
        seen.add(id);
        assert(Number.isSafeInteger(+b) && Number.isSafeInteger(+v) && +b >= 0 && +v > 0);
        const value = 1000 * +b / +v;
        assert.equal(ratio, value.toFixed(6));
        ratios.push(value);
        bookmarks += +b;
        views += +v;
        if (links) for (const dest of links.split("|")) {
          assert(dest.startsWith(root + "industries/") && urls.has(dest));
        }
      }
      ratios.sort((a,b) => a-b);
      const mid = (ratios[Math.floor(ratios.length/2)] + ratios[Math.floor((ratios.length-1)/2)]) / 2;
      assert(html.includes("<b>" + mid.toFixed(2) + "</b>"));
      assert(html.includes("<b>" + (1000 * bookmarks / views).toFixed(2) + "</b>"));
      assert.equal(seen.size, records.length);
    }
  } else if (key === "research/do-older-x-articles-gain-bookmarks/") {
    const file = "data/2026-12-25-to-29-age.csv";
    assert.equal(entity["@type"], "Dataset");
    assert.equal(entity.url, url);
    assert.equal(entity.distribution.contentUrl, root + file);
    assert.equal(entity.license, url + "#citation");
    assert.equal(entity.temporalCoverage, "2026-12-25/2026-12-29");
    assert.equal(entity.version, digest(read(file)));
    assert(html.includes('download href="' + root + file + '"'), url);
    assert(dests.has(entity.isBasedOn) && html.includes('id="method"'));
    assert(html.includes("93.4%") && html.includes("12,557") && html.includes("13,444"));
    verifiedDownloads.add(root + file);
  } else if (key.startsWith("research/")) {
    assert.equal(
      entity.image,
      root + "assets/study-20261226-" + (en ? "en" : "zh") + ".png",
    );
    assert(html.includes('href="' + entity.image + '" download'));
    assert.equal(entity.image, data.primaryImageOfPage.url);
    assert.equal(entity["@type"], "Dataset");
    assert.equal(entity.creator["@id"], publisher["@id"]);
    const file = entity.distribution.contentUrl;
    assert(
      file.startsWith(root + "data/") && html.includes('href="' + file + '"'),
    );
    const csv = read(file.slice(root.length)).trim().split(/\r?\n/);
    assert.equal(csv.length, 479);
    assert(csv.slice(1).every((r) => /^\d+(,\d+){4}$/.test(r)));
    assert(html.includes("66,584") && html.includes("51,972"));
    const follow = (en ? "en/" : "") + "research/do-older-x-articles-gain-bookmarks/";
    assert.equal(data.citation["@id"], root + follow + "#sample");
    assert(html.includes('href="#four-days"') && html.includes('href="' + root + 'assets/reading-lists.css"'));
    const grids = html.split('id="four-days"')[1].split("</section>")[0];
    assert(grids.includes('href="' + root + 'data/2026-12-25-to-29-age.csv"'));
    for (const [mode, unique] of [["total", 11], ["mix", 15], ["gain", 18]]) {
      const grid = grids.split('id="list-' + mode + '"')[1].split("</figure>")[0];
      assert.equal(grid.match(/<li class="fresh"/g).length, unique);
      assert.equal(grid.match(/<li class="seen"/g).length, 40 - unique);
      assert.equal(grid.match(/<ol /g).length, 4);
    }
    const supplement = data.hasPart;
    assert.equal(supplement["@type"], "Dataset");
    assert.equal(supplement.creator["@id"], publisher["@id"]);
    assert.equal(supplement.url, url + "#follow-up");
    assert.equal(supplement.temporalCoverage, "2026-12-25/2026-12-27");
    // Each CSV must point to the visible terms for this edition and language.
    const termsId = "csv-use-2026-12-27";
    const termsUrl = url + "#" + termsId;
    for (const dataset of [entity, supplement]) {
      assert.equal(dataset.license, termsUrl, dataset.url + " CSV terms");
      assert.equal(dataset.distribution.license, termsUrl);
    }
    assert.equal(html.split('id="' + termsId + '"').length, 2);
    assert(html.includes('href="#' + termsId + '"'));
    const terms = html.split('id="' + termsId + '"')[1].split("</section>")[0];
    for (const word of en
      ? ["CSV", "478", "xdeCocoon", "original", "2026-12-27"]
      : ["CSV", "478", "X破茧", "原作者", "2026-12-27"])
      assert(terms.includes(word), termsUrl + " " + word);
    const locale = en ? "en" : "zh";
    const chart = root + "assets/study-20261227-" + locale + ".png";
    assert.equal(supplement.image, chart);
    assert(html.includes('src="' + chart + '" alt="'));
    assert(html.includes('href="' + chart + '" download'));
    const briefPath = "data/2026-12-25-to-27." + locale + ".md";
    const brief = read(briefPath);
    assert(brief.includes("](" + termsUrl + ")"));
    assert(brief.includes(supplement.url) && brief.includes(chart));
    assert(brief.includes(supplement.distribution.contentUrl));
    assert(brief.includes(supplement.description) && brief.includes("478"));
    assert(brief.includes(en ? "removals" : "取消收藏"));
    assert(html.includes('href="' + root + briefPath + '" download'));
    assert(read("llms.txt").includes(root + briefPath));
    assert(
      html.includes('id="follow-up"') && html.includes('href="#follow-up"'),
    );
    const panel = supplement.distribution.contentUrl;
    assert(
      panel.startsWith(root + "data/") && html.includes('href="' + panel + '"'),
    );
    const observations = read(panel.slice(root.length)).trim().split(/\r?\n/);
    assert.equal(observations.length, csv.length);
    assert.equal(
      observations[0],
      "entry," + supplement.variableMeasured.join(","),
    );
    for (const [i, row] of observations.slice(1).entries()) {
      assert(/^\d+(,\d+){7}$/.test(row));
      const [entry, first, second, , before, after] = row.split(",");
      assert.equal([entry, first, second, before, after].join(","), csv[i + 1]);
    }
    assert(html.includes("4,057") && html.includes("1,652"));
    // Verify every cell of each localized briefing from the public CSV.
    const series = observations.slice(1).map((line) => line.split(",").map(Number));
    const gains = (i) =>
      series.map((row) => [row[0], row[i] - row[i - 1]])
        .sort((a, b) => b[1] - a[1]).slice(0, 10);
    const before = gains(2), after = gains(3);
    const rows = html.match(/<details class="study-entries">([\s\S]*?)<\/details>/)?.[1] || "";
    assert.deepEqual(
      Array.from(rows.matchAll(/CSV #(\d+)<\/small>/g), (m) => Number(m[1])),
      after.map(([id]) => id),
    );
    assert.deepEqual(
      Array.from(rows.matchAll(/class="primary">\+([\d,]+)<\/td>/g), (m) =>
        Number(m[1].replaceAll(",", "")),
      ),
      after.map(([, gain]) => gain),
    );
    const table = brief.split("\n").filter((line) => /^\| \d/.test(line));
    assert.deepEqual(
      table,
      before.map((pair, i) =>
        "| " + [i + 1, ...pair, ...after[i]].join(" | ") + " |",
      ),
    );
    verifiedDownloads.add(root + briefPath);
  } else if (key === "trends/" && !entity) {
    assert.equal(data["@type"], "WebPage");
    assert(html.includes("research/2026-12-26/"));
    assert(!html.includes('class="metrics"'));
  } else if (key === "method/") {
    assert.equal(data["@type"], "AboutPage");
  } else if(key==="tools/cite-x-post/"){
    const rows=JSON.parse(single(/<script id="cite-data" type="application\/json">([\s\S]+?)<\/script>/g));
    assert.deepEqual(rows.map(row=>row.id),ids);
    for(const row of rows){
      assert(/^\w{1,15}$/.test(row.by) && row.title && row.author && /^\d{4}-\d{2}-\d{2}$/.test(row.day));
    }
    assert.equal(data["@type"],"WebPage");
    assert.equal(entity["@type"],"WebApplication");
    assert.equal(entity.isAccessibleForFree,true);
    assert.equal(entity.url,url);
    assert(html.includes('id="cite-form"')&&html.includes("<noscript>"));
    assert(read(homeFile(en)).includes('href="'+url+'"'));
    assert.equal(single(/<script type="module" src="([^"]+)"/g),root+"assets/cite.js");
  } else if (key === "tools/x-advanced-search/") {
    const base = root + (en ? "en/" : "");
    const rows = JSON.parse(single(/<script id="finder-data" type="application\/json">([\s\S]+?)<\/script>/g));
    assert.deepEqual(rows.map(row=>row.id), ids);
    assert(rows.every((row,i)=>row.title && /^\w{1,15}$/.test(row.by) &&
      (!i || row.saves <= rows[i-1].saves)),url);
    assert.equal(data["@type"],"WebPage");
    assert.equal(entity["@type"],"WebApplication");
    assert.equal(entity.isAccessibleForFree,true);
    assert(html.includes('href="https://help.x.com/en/using-x/x-advanced-search"'));
    assert(html.includes('href="' + base + "articles/" + ids[0] + '/"'));
    assert(html.includes('id="finder-form"') && html.includes("<noscript>"),url);
    const entryRoot = publisherUrl + (en ? "" : "zh/");
    const parsedResults = html.match(/<ol id="find-list"[^>]*>([\s\S]+?)<\/ol>/)?.[1];
    assert(html.includes('data-find-live href="' + entryRoot + 'trends/"'), url);
    const clips = [...parsedResults.matchAll(/<a class="find-live" href="([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(clips,rows.slice(0,8).map(r=>entryRoot+"trends/"+r.id+"/"),url);
    assert(html.includes('id="operator-help"') && html.includes('id="copy-query"'),url);
    assert.match(read("assets/find-articles.js"),/from "\.\/cite\.js"/);
    assert(rows.every(row=>Object.keys(row).every(k=>["id","by","name","articleId","title","original","other","day","saves"].includes(k))),"Unexpected field in public search");
    assert(read(homeFile(en)).includes('href="' + url + '"'),url);
    assert.equal(single(/<script type="module" src="([^"]+)"/g),root + "assets/find-articles.js");
  } else {
    assert.equal(entity["@type"], "ItemList");
    if (!key) {
      const latest = publisherUrl + (en ? "en/latest/" : "latest/");
      const label = en ? "Latest additions" : "最近收录";
      assert(html.includes('<a href="' + latest + '">' + label + ' ↗</a>'), url);
    }
    const guides = html.match(/<p class="reading-pair">(.+?)<\/p>/);
    const changes = html.match(/<p class="topic-change">(.+?)<\/p>/);
    if (guides || changes) {
      assert.match(key, /^industries\/[^/]+\/$/);
      assert(!(guides && changes), url);
      const intro = (guides || changes)[1];
      const companion = intro.match(/<a href="([^"]+)"/)?.[1];
      const langRoot = root + (en ? "en/" : "");
      if (companion) {
        assert(companion.startsWith(langRoot), url);
        assert(dests.has(companion), url);
      }
      if (guides) {
        assert.equal(entity.numberOfItems, 1);
        assert(companion && companion !== entity.itemListElement[0].url, url);
        const primary = html.match(/<p class="reading-primary">.*?<a href="([^"]+)">@\w+ · /);
        assert(primary && primary.index < guides.index, url);
        assert.equal(primary[1], entity.itemListElement[0].url, url);
        assert.equal(data.relatedLink, companion, url);
        assert(!data.description.endsWith("…"), url);
        assert(single(/<title>([^<]+)<\/title>/g).startsWith(single(/<h1>([^<]+)<\/h1>/g)), url);
        if (companion.startsWith(langRoot + "articles/"))
          assert.match(intro, />@[\w]+ · /, url);
        assert(html.includes(en ? "xdeCocoon · Reading guide" : "X破茧 · 专题导读"));
      } else {
        assert(entity.numberOfItems >= 2, url);
        assert.match(intro, /\d{4}-\d\d-\d\d – \d{4}-\d\d-\d\d UTC\+8/);
        const gain = /\(\+[\d,]+\)|（\+[\d,]+）/.test(intro);
        assert.equal(!!companion, gain, url);
      }
      const targets = topicFeatures.get(key) || [];
      targets.push([!!guides, companion?.slice(langRoot.length)]);
      topicFeatures.set(key, targets);
    }
    if (key === "trends/") {
      const langRoot = root + (en ? "en/" : "");
      assert(dests.has(langRoot + "guides/find-x-articles/"), url);
      assert.match(data.description, /\d{4}-\d\d-\d\d.*\d{4}-\d\d-\d\d/);
      const extract = "data/daily-x-article-bookmarks.csv";
      if (data.hasPart || existsSync("_dist/" + extract)) {
        const d = data.hasPart;
        assert.equal(d["@type"], "Dataset");
        assert.equal(d.distribution.contentUrl, root + extract);
        assert.equal(d.distribution.encodingFormat, "text/csv");
        assert.equal(d.creator["@id"], publisher["@id"]);
        assert.equal(d.license, url + "#citation");
        assert(html.includes('id="citation"') && html.includes('download href="' + root + extract + '"'));
        const csv = read(extract);
        assert.equal(d.version, digest(csv));
        assert(html.includes(d.version.slice(0, 12)) && html.includes(d.temporalCoverage));
        const rows = csv.trim().split("\r\n").slice(1).map(r => r.split(","));
        assert(rows.length && rows.length <= ids.length);
        const lists = [...html.matchAll(/<tbody>([\s\S]*?)<\/tbody>/g)];
        assert.equal(lists.length, rows.length >= 10 ? 2 : 1);
        assert.equal(html.includes('<details id="by-total"'), rows.length >= 10);
        for (const [index, [, body]] of lists.entries()) {
          const ordered = index ? rows.slice().sort((a,b) => +a[9] - +b[9]) : rows;
          const entries = [...body.matchAll(/<tr>([\s\S]*?)<\/tr>/g)];
          assert.equal(entries.length, Math.min(10, rows.length));
          for (const [j,[,htmlRow]] of entries.entries()) {
            const [, ,link, , , , , ,net,total] = ordered[j];
            const label = en ? "Net #" + net + " · Total #" + total : "净变化第 " + net + " · 累计第 " + total;
            assert(htmlRow.includes('href="' + link + '"') && htmlRow.includes(label), url);
          }
        }
        const seen = new Set(), positions = new Set();
        let matched = 0, repeats = 0;
        for (const [i, fields] of rows.entries()) {
          assert.equal(fields.length, 16);
          const [from, to, link, b, c, v0, v1, change, rank, total, older, a, views, firstDelta, r1, r2] = fields;
          assert.equal(Date.parse(to) - Date.parse(from), 86400000);
          assert.equal(to, d.temporalCoverage.split("/")[1]);
          const id = link.match(/^https:\/\/x\.com\/\w{1,15}\/status\/(\d+)$/)?.[1];
          const article = langRoot + "articles/" + id + "/";
          assert.ok(id && urls.has(article) && !seen.has(id));
          seen.add(id);
          assert([b,c,v0,v1,rank,total].every(n => /^\d+$/.test(n)));
          assert.equal(change,String(+c - +b));
          assert.equal(rank,String(i + 1));
          assert(+total > 0 && +total <= rows.length && !positions.has(+total));
          positions.add(+total);
          if (i < 10) assert.equal(entity.itemListElement[i].url, article);
          if (i) assert(+rows[i-1][7] >= +change);
          if (older) {
            matched++;
            assert.equal(older,d.temporalCoverage.split("/")[0]);
            assert.equal(Date.parse(from) - Date.parse(older),86400000);
            assert([a, views, r1, r2].every(n => /^\d+$/.test(n)));
            assert.equal(firstDelta,String(+b - +a));
            assert(+r1 > 0 && +r2 > 0);
            if (+r1 <= 10 && +r2 <= 10) repeats++;
          } else {
            assert(fields.slice(10).every(x => x === ""));
          }
        }
        assert.equal(html.includes('id="retention"'),matched >= 10);
        if (matched >= 10) assert(html.includes(en ? repeats+" of the previous top 10" : "前十中有 "+repeats+" 篇"));
        verifiedDownloads.add(root + extract);
      }
      const first = entity.itemListElement[0];
      const growth = /收藏增长|bookmark growth/i.test(data.name);
      assert.equal(html.includes('class="trend-leader"'), growth, url);
      if (growth)
        assert(html.includes('class="trend-leader"><a href="' + first.url + '"'), url);
    }
    assert.equal(entity.numberOfItems, entity.itemListElement.length);
    assert.equal(
      entity.numberOfItems,
      key === "trends/"
        // mainEntity describes the first list. The comparison is checked against CSV column J above.
        ? [...html.split("</tbody>")[0].matchAll(/<th scope="row">/g)].length
        : ["authors/", "industries/"].includes(key)
          ? [...html.matchAll(/<li>/g)].length
          : [...html.matchAll(/<article class="card">/g)].length,
    );
    for (const row of entity.itemListElement)
      assert(dests.has(row.url), row.url);
  }
}
// Audit the actual static cards in both languages independently from their scorer.
for (const [url, { topics, suggestions }] of articleLinks) {
  const selected = new Set();
  for (const link of suggestions) {
    const target = articleLinks.get(link);
    assert(target && target.topics.some(t => topics.includes(t)), url + " -> " + link);
    selected.add(target.writer);
  }
  const available = new Set(), writers = new Set();
  for (const topic of topics) {
    for (const other of membersByTopic.get(topic)) {
      if (url === other) continue;
      available.add(other);
      writers.add(articleLinks.get(other).writer);
      if (writers.size === 3) break;
    }
    if (writers.size === 3) break;
  }
  assert.equal(suggestions.length, Math.min(3, available.size), url);
  assert.equal(selected.size, writers.size, url);
  if (url.startsWith(root + "articles/")) {
    const en = link => root + "en/" + link.slice(root.length);
    assert.deepEqual(articleLinks.get(en(url)).suggestions, suggestions.map(en), url);
  }
}
// Recompute the guide's example from the published card order and bylines.
for (const prefix of ["", "en/"]) {
  const size = [...read(homeFile(!!prefix)).matchAll(/<article class="card">/g)].length;
  for (const slug of ["how-to-use-github", "claude-code-skills", "how-long-to-form-a-habit", "tim-denning-38-dan-koe-30"]) {
    const guide = root + prefix + "guides/" + slug + "/";
    assert(nav.get(homepage(!!prefix)).has(guide), "No link from the localized archive to " + guide);
  }
  assert(nav.get(root + prefix + "research/do-older-x-articles-gain-bookmarks/").has(root + prefix + "guides/how-to-use-github/"));
  const distinct = new Set(), extras = [];
  for (const [i, id] of ids.entries()) {
    const link = root + prefix + "articles/" + id + "/";
    const byline = articleLinks.get(link).writer;
    if (distinct.has(byline)) continue;
    distinct.add(byline);
    if (i >= size) extras.push([i + 1, byline, link]);
    if (distinct.size === size) break;
  }
  assert.deepEqual(writerLists.get(prefix), distinct.size === size ? extras : [], prefix + "guide");
}
for (const [path, targets] of topicFeatures) {
  assert.equal(targets.length, 2, path);
  assert.deepEqual(targets[0], targets[1], path);
}
// Traverse actual hyperlinks from each index. Sitemap, canonical and language
// alternates cannot conceal an orphaned page.
const distance = new Map();
for (const prefix of ["", "en/"]) {
  const pending = new Set([homepage(!!prefix)]);
  distance.set(homepage(!!prefix), 0);
  for (const url of pending) {
    for (const next of nav.get(url)) {
      if (isEnglish(next) !== Boolean(prefix) || pending.has(next))
        continue;
      pending.add(next);
      distance.set(next, distance.get(url) + 1);
    }
  }
}
for (const url of urls) {
  assert(distance.has(url), "Orphan page: " + url);
  if (/\/page\/\d+\/$/.test(url)) {
    const parent = url.replace(/page\/\d+\/$/, "");
    const collection = parent === root || parent === root + "en/" ? homepage(isEnglish(url)) : parent;
    assert(nav.get(collection)?.has(url), "Missing range link: " + url);
  }
  assert(distance.get(url) <= 3, "Long archive path: " + url);
}
console.log("Maximum link depth:", Math.max(...distance.values()));
const feeds = [];
for (const prefix of ["", "en/"]) {
  const base = root + prefix;
  const feed = read(prefix + "feed.xml");
  assert(feed.includes('<link rel="alternate" type="text/html" href="'+homepage(!!prefix)+'"/>'));
  verifiedDownloads.add(base + "feed.xml");
  assert.equal(feed.match(/<icon>([^<]+)<\/icon>/)?.[1], icon);
  assert(read(homeFile(!!prefix)).includes('href="' + base + 'feed.xml"'));
  assert(
    feed.includes(
      '<link rel="self" type="application/atom+xml" href="' +
        base +
        'feed.xml"/>',
    ),
  );
  const rows = Array.from(
    feed.matchAll(/<entry>([\s\S]+?)<\/entry>/g),
    (m) => m[1],
  );
  assert.equal(rows.length, Math.min(feedLimit, ids.length));
  const canonical = rows.map((row) => row.match(/<id>([^<]+)<\/id>/)[1]);
  for (const url of canonical)
    assert(url.startsWith(base + "articles/") && urls.has(url));
  assert.equal(new Set(canonical).size, rows.length);
  feeds.push(canonical.map((url) => url.slice(base.length)));
  let prev = Infinity;
  for (const row of rows) {
    const date = (tag) =>
      Date.parse(
        row.match(new RegExp("<" + tag + ">([^<]+)</" + tag + ">"))[1],
      );
    assert(date("updated") >= date("published") && date("published") <= prev);
    prev = date("published");
    assert(row.includes('rel="related" type="text/html" href="https://x.com/'));
  }
}
assert.deepEqual(feeds[0], feeds[1]);
const guide = read("llms.txt");
assert(guide.includes("Author profiles on X identify the original writers"));
for (const path of ["method/", "en/method/", "sitemap.xml"])
  assert(guide.includes(root + path));
for (const [, dest] of guide.matchAll(/\]\((https:[^)]+)\)/g))
  if (dest.startsWith(root)) {
    if (dest.includes("#")) {
      const [target, fragment, ...remaining] = dest.split("#");
      assert(fragment && !remaining.length && urls.has(target), dest);
      const html = read(decodeURIComponent(target.slice(root.length)) + "index.html");
      assert.equal(html.split('id="' + decodeURIComponent(fragment) + '"').length, 2, dest);
    } else {
      assert(urls.has(dest) || verifiedDownloads.has(dest) || dest === root + "sitemap.xml", dest);
    }
  }
const report = [
  "Verified " + urls.size + " bilingual archive pages.",
  "All pages reachable via HTML links. Canonicals, language pairs, structured data, sitemap and internal assets verified.",
  "Repeated titles or descriptions: " + warnings.length,
  ...warnings.slice(0, 20).map(([a, b]) => "- " + a + " and " + b),
].join("\n");
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    "## Archive audit\n\n" + report + "\n",
  );
