import "./home-locale.cases.mjs";
import "./archive-language.cases.mjs";
import { practiceNote } from "./practice-notes.mjs";
import { dailyDownload } from "./daily-data.mjs";
import test from "node:test";
import { authorReading } from "./author-reading.mjs";
import assert from "node:assert/strict";
import {
  daily,
  topicChanges,
  compare,
  followUp,
  ranks,
  groupStats,
  median,
  relatedIndex,
  previousDay,
  dayAt,
  samples,
} from "./analysis.mjs";
import { readFileSync } from "node:fs";
import { trendBrief } from "./reports.mjs";
import { readingPair } from "./readings.mjs";

test("Topic summaries use only matched posts in the closed daily comparison", () => {
  const data = [
    ["1", ["a", "a", "b"], 5, 8],
    ["2", ["a", "c"], 100, 98],
    ["3", ["a"], 9, 12],
    ["4", ["c"], 4, 4],
    ["5", ["d"], 50, 200],
    ["6", ["d"], 20, 20],
  ].map(([id, tags, before, after]) => ({
    id, article: { id, tags }, values: [before, after, 12, 45],
  }));
  const report = { ...compare(data), complete: true };
  const topics = topicChanges(report);
  assert.equal(topics.size, 3);
  assert(!topics.has("b"));
  assert.equal(topics.get("a").total, 3);
  assert.equal(topics.get("a").rising, 2);
  assert.equal(topics.get("a").leader.id, "3");
  assert.equal(topics.get("a").leader.delta, 3);
  assert.equal(topics.get("a").ties, 2);
  assert.deepEqual(topics.get("c"), { total: 2, rising: 0, leader: null, ties: 0 });
  assert.equal(topics.get("d").ties, 1);
  assert.equal(topicChanges({ ...report, complete: false }).size, 0);
  assert.equal(topicChanges(null).size, 0);
});

test("A reading pair needs its original article and a published companion", () => {
  const zh = (s) => s, en = (_, s) => s;
  const source = { id: "2104223930253021355", handle: "longhaiqwe123" };
  const book = { id: "2130276085396889927", handle: "longhaiqwe123" };
  const articles = new Map([[book.id, book]]);
  const guide = (key, rows, t) => readingPair(key, rows, articles, t);
  assert.equal(guide("家庭教育", [source], zh).other, book);
  assert.match(guide("家庭教育", [source], zh).question, /出门/);
  assert.match(guide("家庭教育", [source], en).question, /morning/);
  assert.equal(guide("家庭教育", [book], en), null);
  assert.equal(guide("家庭教育", [source, book], zh), null);
  assert.equal(guide("家庭关系", [source], en), null);
  assert.equal(guide("其他", [source], zh), null);
  const study = guide("数据统计", [{ id: "2099746344466579566", handle: "lieflat_3" }], en);
  assert.equal(study.other, null);
  assert.match(study.label, /478/);
});

test("One agent article offers different next readings for observability and debugging", () => {
  const source = { id: "2064051835636498924", handle: "akshay_pachaar" };
  const trace = { id: "2053231239721885918", handle: "addyosmani" };
  const evals = { id: "2107220247396626756", handle: "businessbarista" };
  const articles = new Map([trace, evals].map(a => [a.id, a]));
  const zh = s => s, en = (_, s) => s;
  const a = readingPair("可观测性", [source], articles, zh);
  const b = readingPair("调试循环", [source], articles, en);
  assert.equal(a?.other, trace);
  assert.match(a.question, /工具/);
  assert.equal(b?.other, evals);
  assert.match(b.question, /test case/);
  assert.equal(readingPair("调试循环", [trace], articles, zh), null);
  assert.equal(readingPair("可观测性", [source, trace], articles, en), null);
  articles.delete(evals.id);
  assert.equal(readingPair("调试循环", [source], articles, en), null);
});

test("Growth summaries report paired changes, including tied leaders and days without gains", () => {
  const en = (zh, english) => english;
  const zh = (chinese) => chinese;
  const n = (value) => value.toLocaleString("en-US");
  const brief = (pairs, language = en) => {
    const counts = compare(
      pairs.map(([a, b], i) => ({
        id: String(i + 1),
        values: [a, b, 500, 600],
      })),
    );
    return trendBrief(
      { ...counts, from: "2026-12-26", to: "2026-12-27" },
      language,
      n,
    );
  };
  const data = [[13000, 13001], [10, 1450], [70, 71], [14, 10]];
  const lead = brief(data);
  assert.match(lead.title, /bookmark growth/i);
  assert.match(lead.intro, /2026-12-26.*2026-12-27/);
  assert.match(lead.intro, /3 of 4 X Articles/);
  assert.match(lead.intro, /1,440/);
  assert.match(lead.example, /10.*1,450/);
  assert.doesNotMatch(lead.example, /13,001/);
  assert.match(brief(data, zh).intro, /最高净增 1,440 次/);
  const tied = [...data, [80, 1520]];
  assert.match(brief(tied).example, /2 articles tied/i);
  assert.match(brief(tied, zh).example, /2 篇并列/);
  const manyTies = Array.from({ length: 11 }, () => [1, 2]);
  assert.match(brief(manyTies).example, /11 articles tied/i);
  for (const counts of [[[0, 0]], [[4, 2], [10, 8]], [[7, 6], [5, 5]]]) {
    assert.equal(brief(counts).example, "");
    assert.doesNotMatch(brief(counts).title, /growth/i);
    assert.match(brief(counts, zh).intro, /没有.*增加/);
  }
});
const at = (s) => Date.parse(s + "T17:00:00Z") / 1000;
const demo = {
  id: "123",
  handle: "demo",
  created: at("2024-02-27"),
  sampled: at("2024-02-29"),
  mini: [
    ["2024-02-29", 10, 100],
    ["2024-03-01", 8, 120],
  ],
  bookmarks: 8,
  views: 120,
  title: "Writing about conversations",
  tags: ["A"],
};
test("UTC+8 calendar boundaries, gaps, missing data and valid zeros", () => {
  assert.equal(dayAt(at("2024-02-29")), "2024-03-01");
  assert.equal(previousDay("2024-03-01"), "2024-02-29");
  assert.equal(previousDay("2023-02-29"), null);
  const report = daily([demo], demo.sampled);
  assert.equal(report.median, -2);
  assert.equal(report.falling, 1);
  assert.equal(report.intersection, null);
  assert.equal(daily([demo], at("2024-02-28")), null);
  for (const prev of [
    ["2024-02-28", 10, 100],
    ["2024-02-29", null, 100],
    ["2024-02-29", 10, -1],
  ]) {
    assert.equal(daily([{ ...demo, mini: [prev, demo.mini[1]] }]), null);
  }
  assert.equal(samples({ ...demo, bookmarks: 800 }).length, 1);
  assert.equal(
    daily([{ ...demo, mini: [["2024-02-29", 0, 0], demo.mini[1]] }]).median,
    8,
  );
});
test("Median, shared ranks and distinct comparisons", () => {
  assert.equal(median([2, 0, 7, 1]), 1.5);
  assert.equal(median([]), null);
  const other = { ...demo, id: "2", handle: "writer", title: "Other material" };
  assert.deepEqual(
    [...ranks([demo, other, { ...demo, id: "3", bookmarks: 4 }]).values()],
    [1, 1, 3],
  );
  assert.equal(groupStats([demo, other]).authors, 2);
  assert.throws(() =>
    compare([demo, demo].map((a) => ({ id: a.id, values: [1, 2, 3, 4] }))),
  );
  assert.throws(() => compare([{ id: "q", values: [null, 1, 2, 3] }]));
  const exact = { ...demo, id: "4", handle: "other", tags: ["A", "B"] };
  const rows = [demo, other, exact];
  const related = relatedIndex(rows, [
    ["A", rows],
    ["B", [exact]],
  ]);
  assert.deepEqual(
    related(demo).map((a) => a.id),
    ["4", "2"],
  );
});
test("Related articles keep the closest match and introduce different writers before repeats", () => {
  const row = (id, handle, title = "Notes on rendering", tags = ["web"]) =>
    ({ id, handle, title, tags, created: +id });
  const a = row("1", "alex", "Debugging GitHub rendering");
  const same = row("2", "ALEX", a.title);
  const next = row("3", "Alex", a.title);
  const last = row("4", "alex", a.title);
  const pat = row("5", "pat");
  const lee = row("6", "lee");
  const unrelated = row("7", "kim", a.title, ["sports"]);
  const feed = [a, same, next, last, pat, lee, unrelated];
  const find = relatedIndex(feed, [["web",feed.slice(0,-1)],["sports",[unrelated]]]);
  assert.deepEqual(find(a),[same,pat,lee]);
  assert.deepEqual(find(a,1),[same]);
  assert.deepEqual(find(a,4),[same,pat,lee,next]);
  assert.deepEqual(find(a,0),[]);
  assert.deepEqual(find(unrelated),[]);
  assert.deepEqual(find({...a}),[same,pat,lee]);
  const few = [a,same,next,pat];
  assert.deepEqual(relatedIndex(few,[["web",few]])(a),[same,pat,next]);
});
test("A checked translation helps choose among same-topic alternatives without moving the lead", () => {
  const rows = [
    ["a","a","Search Obsidian for citations"],
    ["b","a","Search Obsidian for citations"],
    ["c","a","Search Obsidian for citations"],
    ["d","a","Search Obsidian for citations"],
    ["e","b","整理笔记的习惯"],
    ["f","c","搭建资料库"],
    ["g","d","黑曜石如何检索引用"],
  ].map(([id,handle,title],i)=>({id,handle,title,created:i,tags:["tools"]}));
  const guide = relatedIndex(rows,[["tools",rows]], r => r.id === "g" ? "Find citations in Obsidian" : r.title);
  assert.deepEqual(guide(rows[0]).map(a => a.id), ["b","g","e"]);
});

test("The published study can be independently reconstructed", () => {
  const data = JSON.parse(
    readFileSync(new URL("./research/2026-12-26.json", import.meta.url)),
  );
  const summary = compare(
    data.pairs.map((values, i) => ({ values, id: String(i + 1) })),
  );
  assert.deepEqual(
    [
      summary.total,
      summary.rising,
      summary.flat,
      summary.falling,
      summary.median,
      summary.positiveSum,
      summary.intersection,
    ],
    [478, 179, 163, 136, 0, 66584, 2],
  );
  assert.equal(summary.change[0].delta, 51972);
  // Row IDs, in order, as drawn in the published comparison image.
  assert.deepEqual(
    summary.top.map((r) => Number(r.id)),
    [3, 51, 12, 126, 77, 136, 129, 254, 125, 7],
  );
  assert.deepEqual(
    summary.cumulative.slice(0, 10).map((r) => Number(r.id)),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  );
  assert.equal(summary.cumulative[0].delta, -249);
  for (const row of [...summary.top, ...summary.cumulative.slice(0, 10)])
    assert.match(data.examples[row.id], /^\d+$/);
});
import {
  bookmarkRanges,
  editorialContent,
  topicNames,
  excerpt,
  pageRecord,
  matchingHistory,
  coverThumbnail,
} from "./publishing.mjs";
test("Bookmark ranges preserve boundary ties, partial pages and zero counts", () => {
  const posts = [8200, 5000, 5000, 5000, 0].map((bookmarks) => ({ bookmarks }));
  assert.deepEqual(bookmarkRanges(posts, 2), [
    { from: 1, to: 2, high: 8200, low: 5000 },
    { from: 3, to: 4, high: 5000, low: 5000 },
    { from: 5, to: 5, high: 0, low: 0 },
  ]);
  assert.deepEqual(bookmarkRanges([], 24), []);
  assert.throws(() => bookmarkRanges(posts, 0), RangeError);
  assert.equal(bookmarkRanges(posts.slice(0, 4), 2).length, 2);
});
test("A third observation preserves all original entry numbers and rankings", () => {
  const study = JSON.parse(
    readFileSync(new URL("./research/2026-12-26.json", import.meta.url)),
  );
  const csv = readFileSync(
    new URL("./research/2026-12-27.csv", import.meta.url),
    "utf8",
  );
  const observations = followUp(csv, study);
  const details = observations.later.top.map(({ id }) => study.examples[id]);
  for (const postId of details) assert.match(postId, /^\d+$/);
  assert.equal(new Set(details).size, 10);
  const { later } = observations;
  assert.deepEqual(
    [later.total, later.rising, later.flat, later.falling, later.intersection],
    [478, 177, 121, 180, 1],
  );
  assert.equal(observations.totalRetained, 10);
  assert.equal(observations.gainRetained, 6);
  assert.deepEqual(
    later.top.map((r) => Number(r.id)),
    [3, 51, 12, 126, 136, 56, 69, 33, 319, 125],
  );
  assert.equal(later.top[1].delta, 4057);
  assert.deepEqual(
    observations.newLeaders.map(({ id, delta }) => [id, delta]),
    [["56", 1296], ["69", 1071], ["33", 1060], ["319", 1051]],
  );
  // The original top ten were rows 1–10 in the first download.
  assert.deepEqual(
    later.cumulative.slice(0, 10).map(({ id }) => Number(id)),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  );
  assert.equal(later.cumulative[39].id, "51");
  assert(later.change[9].delta > later.change[10].delta);
  assert(later.cumulative[9].after > later.cumulative[10].after);
  assert.deepEqual(
    [observations.minSeconds, observations.maxSeconds],
    [86411, 86909],
  );
  assert.throws(() => followUp(csv.replace(/^1,\d+,/m, "1,0,"), study));
  assert.throws(() => followUp(csv.replace(/^2,/m, "1,"), study));
  assert.throws(() =>
    followUp(csv.trim().split("\n").slice(0, -1).join("\n"), study),
  );
});
test("A partial edge update cannot assign the wrong dates to the next build", async () => {
  const log = [];
  const versions = [
    { pageHistory: true, revision: "first" },
    { revision: "second", pages: {} },
    { pageHistory: true, revision: "second" },
    {
      revision: "second",
      pages: { article: ["hash", "2025-01-01T00:00:00Z"] },
    },
  ];
  const result = await matchingHistory(
    async (file) => {
      log.push(file);
      return versions.shift();
    },
    async (ms) => log.push(ms),
  );
  assert.deepEqual(result.pages.article, ["hash", "2025-01-01T00:00:00Z"]);
  assert.deepEqual(log, [
    "archive-index.json",
    "page-history.json",
    5000,
    "archive-index.json",
    "page-history.json",
  ]);
  let count = 0;
  await assert.rejects(
    matchingHistory(
      async () => ({ pageHistory: true, revision: String(++count), pages: {} }),
      async () => {},
    ),
    /versions differ/,
  );
  assert.equal(count, 4);
  assert.deepEqual(
    await matchingHistory(async () => ({ pageHistory: false })),
    {},
  );
});
test("Use a smaller X card image while preserving custom sources", () => {
  const source = "https://pbs.twimg.com/media/X_1-P.jpg";
  assert.equal(
    coverThumbnail(source),
    "https://pbs.twimg.com/media/X_1-P?format=jpg&name=small",
  );
  assert.equal(
    editorialContent(
      '<img src="https://pbs.twimg.com/media/X_1-P?format=jpg&amp;name=small">',
    ),
    '<img src="' + source + '">',
  );
  assert.notEqual(
    editorialContent(
      '<img src="https://pbs.twimg.com/media/other?format=jpg&amp;name=small">',
    ),
    '<img src="' + source + '">',
  );
  for (const other of [
    null,
    "https://site.example/cover.jpg",
    source + "?other",
    "media/a.jpg",
  ])
    assert.equal(coverThumbnail(other), other);
});
test("Localized cover actions do not redate pages or mask title changes", () => {
  const old = '<img alt="" width="640"><h3>Title</h3>';
  for (const action of [
    "查看《Title》的摘要与趋势",
    "View the summary and trends for “Title”",
  ]) {
    const markup = old.replace('alt=""', 'alt="' + action + '"');
    assert.equal(editorialContent(markup), old);
    assert.notEqual(
      editorialContent(markup.replace("Title</h3>", "New</h3>")),
      old,
    );
  }
});
test("Byline semantics preserve dates without hiding changes of author", () => {
  const markup = '<div class="by"><a rel="author" href="https://x.com/a">A</a></div>';
  const past = markup.replace(' rel="author"', "");
  assert.equal(editorialContent(markup), past);
  assert.notEqual(editorialContent(markup.replace("/a\"", "/b\"")), past);
});
test("Case-only topic collisions keep separate labels and stable primary titles", () => {
  const label = topicNames(
    ["增长营销", "心理学", "成长营销", "营销"],
    (key) => ({
      增长营销: "Growth marketing",
      成长营销: "Growth Marketing",
      心理学: "Psychology",
      营销: "Growth  Marketing",
    })[key],
  );
  assert.equal(label("增长营销"), "Growth marketing");
  assert.equal(label("成长营销"), "Growth Marketing (成长营销)");
  assert.equal(label("营销"), "Growth  Marketing (营销)");
  assert.equal(label("心理学"), "Psychology");
});
test("Sitemap dates follow significant content and handle a missing prior build", () => {
  const a = "2026-01-02T10:00:00Z",
    b = "2026-02-15T11:00:00Z";
  const old = pageRecord({}, "article", "ABC", a);
  const previous = { pages: { article: old } };
  assert.equal(pageRecord(previous, "article", "ABC", b)[1], a);
  assert.equal(pageRecord(previous, "article", "new text", b)[1], b);
  assert.equal(pageRecord({ unavailable: true }, "article", "ABC", b)[1], null);
  assert.equal(
    pageRecord(
      { pages: { article: [old[0], "<script>"] } },
      "article",
      "ABC",
      b,
    )[1],
    null,
  );
  assert.equal(excerpt("甲乙👋丙丁", 4), "甲乙👋…");
});

import { articleFeed } from "./feed.mjs";
test("Atom uses inclusion order, local canonicals, original links and safely escaped summaries", () => {
  const app = "https://app.example",
    icon = "https://site.example/assets/xdecocoon-512.png",
    base = "https://site.example/en/";
  const items = Array.from({ length: 52 }, (_, i) => ({
    id: String(i + 1),
    handle: "test",
    title: 'A < B & "quotes" 🚀',
    summary: "正文\x02",
    summaryEn: i === 51 ? null : "A & B </summary>",
    added: i + 10,
    sampled: 1000 - i,
    tags: ['"topic"'],
  }));
  const pages = Object.fromEntries(
    items.map((a) => [base + "articles/" + a.id + "/", ["", null]]),
  );
  pages[base + "articles/52/"][1] = "2026-01-01T00:00:00Z";
  const xml = articleFeed({
    items,
    base,
    app,
    icon,
    pages,
    lang: "en",
    topic: (k) => k,
  });
  assert(xml.includes("<icon>" + icon + "</icon>"));
  assert.equal((xml.match(/<entry>/g) || []).length, 50);
  assert(xml.includes("<updated>2026-01-01T00:00:00Z</updated>"));
  assert(xml.indexOf("/articles/52/") < xml.indexOf("/articles/51/"));
  assert(!xml.includes("/articles/2/"));
  assert(xml.includes('href="https://x.com/test/status/52"'));
  assert(xml.includes("A &lt; B &amp; &quot;quotes&quot; 🚀"));
  assert(xml.includes('xml:lang="zh-CN">@test · 正文</summary>'));
  assert(xml.includes("A &amp; B &lt;/summary&gt;"));
  assert.throws(() =>
    articleFeed({
      items,
      base,
      app,
      icon,
      pages: {},
      lang: "en",
      topic: (k) => k,
    }),
  );
});

import * as publication from "./publishing.mjs";

test("An English reading title stays attached to the source author without changing the original", () => {
  const GitHub = Object.freeze({
    id: "2074744543170469894", title: "GitHub 小白零基础从 0 到 1 教程",
    handle: "AdrianPunk115", name: "Adrian Punk",
  });
  const english = publication.readerCopy?.(GitHub, true);
  assert.match(english?.heading || "", /GitHub/);
  assert.doesNotMatch(english.heading, /[\p{Script=Han}]/u);
  assert.equal(english.originalLanguage, "zh-CN");
  assert.match(english.note, /commit/i);
  assert.equal(publication.readerCopy(GitHub, false).heading, GitHub.title);
  for (const change of [{ id: "9" }, { handle: "another" }]) {
    const result = publication.readerCopy({ ...GitHub, ...change }, true);
    assert.equal(result.heading, GitHub.title);
    assert.equal(result.note, "");
    assert.equal(result.originalLanguage, "");
  }
});

test("Reading notes distinguish the age essays and preserve names across both languages", () => {
  const post = { id: "2132159151375876178", handle: "TheDanKoe", name: "DAN KOE",
    title: "I'm 30. If you feel lost in your 20s, read this" };
  const chinese = publication.readerCopy?.(post, false);
  assert.match(chinese?.heading || "", /30/);
  assert.match(chinese.heading, /[\p{Script=Han}]/u);
  assert.equal(chinese.originalLanguage, "en");
  const original = publication.readerCopy(post, true);
  assert.equal(original.heading, post.title);
  assert.equal(original.originalLanguage, "");
  assert.match(original.note, /project/i);
  assert.equal(original.byline, "Dan Koe");
});

import * as guidePages from "./guide.mjs";

test("Reading guides include each live source once, ignore reassigned authors and remove unavailable links", () => {
  const live = new Map([
    ["2074744543170469894", { id: "2074744543170469894", handle: "adrianpunk115", title: "GitHub 小白零基础从 0 到 1 教程" }],
    ["2104039563719262546", { id: "2104039563719262546", handle: "xaiwind", title: "万字长文 ｜超详细的 GitHub 教程，从入门到精通" }],
  ]);
  const zh = (chinese) => chinese;
  const en = (_, english) => english;
  const links = (lang) => guidePages.readingGuides?.(live, lang)
    .find(x => x.slug === "git-vs-github");
  assert.deepEqual(links(zh)?.sources.map(x => x.article.id), ["2074744543170469894", "2104039563719262546"]);
  assert.deepEqual(links(en).sources.map(x => x.article.id), ["2074744543170469894", "2104039563719262546"]);
  assert.notEqual(links(zh).title, links(en).title);
  assert.notEqual(links(zh).sources[0].why, links(en).sources[0].why);
  live.get("2074744543170469894").handle = "someone_else";
  assert.deepEqual(links(en).sources.map(x => x.article.id), ["2104039563719262546"]);
  live.clear();
  assert.deepEqual(links(en).sources, []);
  assert.ok(links(en).steps.length >= 3, "a reader still has a worked example");
});
test("A bilingual reading index has distinct destinations and practical text on both sides", () => {
  const select = n => (...versions) => versions[n];
  const [cn, en] = [0,1].map(n => guidePages.readingGuides?.(new Map(), select(n)) ?? []);
  assert.ok(cn.some(g=>g.slug==="claude-code-review"));
  assert.equal(cn.length, new Set(cn.map(g=>g.slug)).size);
  assert.deepEqual(cn.map(g=>g.slug),en.map(g=>g.slug));
  for(const [i,g]of cn.entries()){
    assert.match(g.slug,/^[a-z0-9-]+$/);
    assert.match(g.title + g.answer,/\p{Script=Han}/u);
    assert.doesNotMatch(en[i].title + en[i].answer,/\p{Script=Han}/u);
    assert.equal(g.steps.length,en[i].steps.length);
    assert.ok(g.steps.length>=3);
    for(const [step, words]of en[i].steps){
      assert.ok(step && words.length>15);
    }
  }
});

import * as rates from "./rates.mjs";

const stampForRates = Date.parse("2026-12-28T23:58:00+08:00") / 1000;
const testPost = (id, b, v, handle = "a") => ({
  id, handle, tags: ["开发", "开发"], sampled: stampForRates,
  bookmarks: b, views: v, mini: [["2026-12-28", b, v]],
});

test("A per-post median is distinct from a ratio of totals and quartiles use inclusive interpolation", () => {
  const items = [testPost("1", 10, 100), testPost("2", 30, 10000), testPost("3", 0, 100), testPost("4", 4, 1000)];
  const b = rates.bookmarkRates(items, stampForRates);
  assert.equal(b.total, 4);
  assert.equal(b.authors, 1);
  assert.equal(b.low, 2.25);
  assert.equal(b.middle, 3.5);
  assert.equal(b.high, 28);
  assert.equal(b.pooled, 44000 / 11200);
  assert.equal(b.intersection, null);
  assert.equal(b.topViewShare, null);
  assert.deepEqual(b.groups, []);
  assert.equal(rates.bookmarkRates(items, undefined), null);
});

test("Rates only use actual pairs of counters on the last successful refresh date", () => {
  const a = testPost("1", 31, 170);
  a.sampled += 600;
  a.mini.push(["2026-12-29", 90, 600]);
  a.bookmarks = 90;
  a.views = 600;
  const missing = testPost("2", 10, 20);
  missing.mini = [["2026-12-27", 8, 19], ["2026-12-28", 2, 20]];
  const items = [a, missing, testPost("3", 0, 0), testPost("4", -4, 100), a];
  const b = rates.bookmarkRates(items, stampForRates);
  assert.equal(b.date, "2026-12-28");
  assert.equal(b.total, 1);
  assert.equal(b.omitted, 3);
  assert.equal(b.middle, 31000 / 170);
  assert.equal(b.rows[0].bookmarks, 31);
  assert.equal(rates.bookmarkRates(items, stampForRates - 172800), null);
});

test("Topics deduplicate repeated tags, have at least ten articles and three distinct authors, and ties are reproducible", () => {
  const items = Array.from({ length: 20 }, (_, i) =>
    testPost(String(i+1), i < 10 ? 100 : 90, i < 10 ? 10000 : 1000, ["Me","you","them"][i%3]));
  for (let i = 0; i < items.length; i++) {
    if (i < 9) items[i].tags.push("small");
    if (i % 3 !== 2) items[i].tags.push("narrow");
    if (i === 0) items[i].handle = "me";
  }
  const b = rates.bookmarkRates(items, stampForRates);
  assert.equal(b.total, 20);
  assert.equal(b.authors, 3);
  assert.equal(b.groups.length, 1);
  assert.equal(b.groups[0].topic, "开发");
  assert.equal(b.groups[0].total, 20);
  assert.equal(b.intersection, 0);
  assert.equal(b.topViewShare, 100000 / 110000);
  assert.equal(b.pooledAfterTop, 90);
  assert.deepEqual(b, rates.bookmarkRates(items.slice().reverse(), stampForRates));
});

test("Fixed anonymous rate data keep their published results and fail closed on malformed rows", () => {
  const fixed = rates.fixedRates(readFileSync("research/2026-12-28-rates.csv", "utf8"));
  assert.equal(fixed.total, 884);
  assert.equal(fixed.authors, 328);
  assert.equal(fixed.bookmarks, 7982113);
  assert.equal(fixed.views, 2244716912);
  assert.equal(fixed.middle.toFixed(2), "7.15");
  assert.equal(fixed.pooled.toFixed(2), "3.56");
  assert.equal(fixed.intersection, 0);
  assert.equal(fixed.pooledAfterTop.toFixed(2), "4.90");
  assert.throws(() => rates.fixedRates("bad,header\n1,3,0,42\n"));
  assert.throws(() => rates.fixedRates("row,author_group,bookmarks,views\n1,1,3,0\n"));
});

import * as toolsStudy from "./tool-study.mjs";

test("Tool names refer to whole terms in the original title, with both products counted only once", () => {
  const pick = toolsStudy.titleGroup;
  assert.equal(pick("A project for Claude Code"), "claude_code");
  assert.equal(pick("ClaudeCode教程和 CODEX"), "both");
  assert.equal(pick("第一篇Codex+排版"), "codex");
  assert.equal(pick("Claude and Codex"), "codex");
  assert.equal(pick("Claude Codecs, Claude Codex, codecs"), "codex");
  assert.equal(pick("TheCodexProject and Claude Codebase"), null);
  assert.equal(pick("A Claude app"), null);
});

test("The tool comparison joins the fixed sample by row and resists repeated posts and bad flags", () => {
  const fixed = rates.fixedRates(readFileSync("research/2026-12-28-rates.csv", "utf8"));
  const labels = readFileSync("research/2026-12-28-tools.csv","utf8");
  const result = toolsStudy.toolStudy(labels, fixed);
  assert.equal(result.rows.length, 63);
  assert.equal(result.base, 884);
  assert.deepEqual(result.groups.map(g => [g.name, g.total, g.han, g.authors, g.major]), [
    ["claude_code",43,13,21,12],["codex",16,16,12,3],["both",4,2,3,2],
  ]);
  assert.deepEqual(result.groups.map(g => g.bookmarks), [5072,2159,20058]);
  assert.deepEqual(result.groups.map(g => g.rate.toFixed(2)), ["6.33","7.20","9.79"]);
  assert.deepEqual(result.groups.map(g => g.authorRate.toFixed(2)), ["6.00","7.30","6.74"]);
  for(const [i, row] of result.rows.entries()){
    assert.equal(row.bookmarks, fixed.rows[row.index - 1].bookmarks);
    if(i)assert.ok(row.index > result.rows[i-1].index);
  }
  const invalid = [labels + "\n" + labels.trim().split("\n")[1], labels.replace(/,\d\n/,",3\n"),
    labels.replace("codex","unknown"),labels.replace(/\n\d+,/,"\n900,")];
  for(const input of invalid)assert.throws(()=>toolsStudy.toolStudy(input,fixed));
});

test("Translated titles give Portuguese and Japanese originals their own language on both sides", () => {
  for(const [id,handle,lang] of [
    ["2130437311183921494","corleoneYC","pt"], ["2134527099234865417","MaximLevoshin","ja"],
    ["2126976884462567847","Akki_AI7","ja"],
  ]){
    const original=Object.freeze({id,handle,title:"untouched title",name:handle});
    const en=publication.readerCopy(original,true), zh=publication.readerCopy(original,false);
    assert.equal(en.originalLanguage,lang);
    assert.equal(zh.originalLanguage,lang);
    assert.match(zh.heading,/\p{Script=Han}/u);
    assert.match(en.heading,/[A-Za-z]/);
    assert.doesNotMatch(en.heading,/\p{Script=Han}/u);
    assert.notEqual(en.heading,original.title);
    assert.equal(publication.readerCopy({...original,handle:"new_owner"},true).heading,original.title);
  }
});
test("Every suggested follow-up is a different, existing guide in the reader's language", () => {
  const guides = guidePages.readingGuides(new Map(),(_,en)=>en);
  const paths = new Set(guides.map(g=>g.path));
  assert.ok(guides.find(g=>g.slug==="claude-code-review")?.related?.some(g=>g.slug==="claude-code-vs-codex"));
  for(const entry of guides){
    assert.ok(entry.related.length >= 1 && entry.related.length <= 2);
    assert.equal(new Set(entry.related.map(r=>r.path)).size,entry.related.length);
    for (const related of entry.related) {
      assert.ok(paths.has(related.path));
      assert.notEqual(related.path,entry.path);
      assert.doesNotMatch(related.title,/\p{Script=Han}/u);
    }
  }
});

test("An alternate edition is linked only while both versions have the same original X author", () => {
  const en = { id: "2134111191274328459", handle: "MaximLevoshin" };
  const ja = { id: "2134527099234865417", handle: "maximlevoshin" };
  const current = new Map([[en.id,en],[ja.id,ja]]);
  assert.equal(publication.otherEdition(en,current),ja);
  assert.equal(publication.otherEdition(ja,current),en);
  assert.equal(publication.otherEdition({...ja,handle:"other"},current),null);
  current.delete(en.id);
  assert.equal(publication.otherEdition(ja,current),null);
  current.set(en.id,{...en,handle:"not_the_author"});
  assert.equal(publication.otherEdition(ja,current),null);
});

test("Reading orders require the public source IDs and the original handle", () => {
  const ids = ["2136723307953262903", "2122590683055993308", "2114604912520921136"];
  const rows = ids.map(id => ({id, handle:"AddyOsmani"})).reverse();
  const entries = authorReading(rows, true);
  assert.match(entries.title, /Addy Osmani.*Claude Code/);
  assert.deepEqual(entries.steps.map(s => s.article.id), ids);
  assert.equal(entries.steps[0].article, rows[2]);
  assert.match(authorReading(rows, false).steps[1].question, /测试/);
  assert.notEqual(entries.steps[0].question, authorReading(rows, false).steps[0].question);
  assert.equal(authorReading([], true), null);
  assert.equal(authorReading(rows.slice(0, 2), true), null);
  assert.equal(authorReading(rows.map(x => ({...x, handle:"other"})), false), null);
  assert.equal(authorReading([...rows.slice(0,2),{...rows[2],handle:"notaddy"}], true), null);
  assert.equal(authorReading([...rows.slice(0,2),rows[0]], true), null);
});

test("A localized heading only follows the exact credited title, account and post", () => {
  for (const [original, en, term] of [
    [{id:"2129102757449879856",handle:"Re7_AI",title:"从哑巴英语到雅思口语 7 分水平：Gemini 4 Live 每天 20 分钟的完整练法"},true,/IELTS/],
    [{id:"2133665154470683001",handle:"eladgil",title:"AI 10X acceleration in 2027"},false,/预测/],
  ]) {
    const a = Object.freeze({...original, name:"Writer"});
    const copy = publication.readerCopy(a, en);
    assert.match(copy.heading,term);
    assert.equal(copy.originalLanguage, en ? "zh-CN" : "en");
    assert.equal(copy.note,"");
    assert.equal(publication.readerCopy({...a, handle:a.handle.toUpperCase()},en).heading,copy.heading);
    assert.equal(publication.readerCopy(a, !en).heading,a.title);
    for (const change of [{id:"0"},{handle:"other"},{title:"A different title"}]) {
      const x = {...a,...change};
      assert.equal(publication.readerCopy(x,en).heading,x.title);
      assert.equal(publication.readerCopy(x,en).originalLanguage,"");
    }
  }
});

test("The Atom edition can use a localized title without changing the post URL", () => {
  const source = {id:"2133665154470683001",title:"Title",handle:"eladgil",name:"Elad",added:1768000000,
    created:1768000000,summary:"摘要",summaryEn:"Summary",tags:[],sampled:1768000000};
  const base = "https://archive.example/en/";
  const url = base+"articles/"+source.id+"/";
  const xml = articleFeed({ items:[source], base, app:"https://example.com", icon:"x", pages:{[url]:["d","2026-12-29T00:00:00Z"]},lang:"en",topic:k=>k, displayTitle:a=>a.title+" & extra"});
  assert.ok(xml.includes("<title>Title &amp; extra</title>"));
  assert.ok(xml.includes("<id>"+url+"</id>"));
});

test("Bilingual source articles and fictional stories keep their correct provenance", () => {
  const source = {id:"2130556643448594613",handle:"jiayi_pirate",
    title:"What If AGI Eats All Knowledge Work? 假如AGI终结了所有脑力工作？"};
  assert.equal(publication.readerCopy(source,true).originalLanguage,"mul");
  assert.equal(publication.readerCopy(source,true).heading, "What If AGI Eats All Knowledge Work?");
  assert.equal(publication.readerCopy(source,false).heading,"假如 AGI 终结了所有脑力工作？");
  for (const [id,handle] of [["2092932777612390850","justinsuntron"],["2093001961696080364","lifesinger"]]) {
    assert.match(publication.readerCopy({id,handle,title:"story"},true).note, /fiction/i);
    assert.match(publication.readerCopy({id,handle,title:"story"},false).note, /虚构/);
  }
});

test("A new long article without a reviewed translation still has distinct search titles", () => {
  for (const [title, en, suffix] of [
    ["微信小游戏的收入怎么算，怎样从七天广告收入和累计收入中分辨出统计区间与应用商店的手续费",true,"English summary"],
    ["A step-by-step guide to measuring the accuracy of a shared archive over several consecutive weeks",false,"中文摘要"],
  ]) {
    const row = {id:"unreviewed",handle:"demo",title,summary:"这是中文摘要。",summaryEn:"An English summary."};
    const titleIn = (a, en) => {
      const copy = publication.readerCopy(a,en);
      assert.equal(copy.heading,title);
      return publication.articleName(copy.heading,"@demo",en ? "xdeCocoon" : "X破茧",copy.summaryLabel);
    };
    assert.equal(titleIn(row,!en),title);
    assert.equal(titleIn(row,en),title + " · " + suffix);
    if (en) assert.doesNotMatch(titleIn({...row,summaryEn:""},en),/English summary/);
  }
});

test("Article metadata keeps the complete reading title before any attribution or brand suffix", () => {
  const heading = "Using a Shared Project Board to Check Whether a Coding Agent Completed the Right Task";
  const name = publication.articleName(heading,"@demo","xdeCocoon");
  assert.equal(name,heading);
  assert.equal(publication.articleName("A short title","@demo","xdeCocoon"),"A short title · @demo | xdeCocoon");
  assert.equal(publication.articleName("A short title by @demo","@demo","xdeCocoon"),"A short title by @demo | xdeCocoon");
  assert.equal(publication.articleName("中文导读","作者","X破茧"),"中文导读 · 作者 | X破茧");
  for (const [id,handle] of [["2082101954206130402","lumenxbt"],["2089309222253269389","Tim_Denning"]]) {
    const copy=publication.readerCopy({id,handle,title:"incomplete orig"},true);
    assert.equal(copy.originalLanguage,"en");
    assert.ok(copy.note && !copy.heading.endsWith("…"));
  }
});

test("Daily downloads re-rank both windows over exactly the three-day intersection", () => {
  const prior="2026-12-25", from="2026-12-26", to="2026-12-27";
  const full=Date.parse(to)/1000;
  const rows = Array.from({length:13},(_,i)=>({
    id:String(1000+i),handle:"Ex_"+i, sampled:full,bookmarks:81+2*i, views:120+i,
    mini:[[prior,50+2*i,100],[from,70+i,110],[to,81+2*i,120+i]],
  }));
  rows[0].mini[0][0]="2026-12-23"; // Gap before the daily pair.
  rows[12].mini.shift(); // This two-day leader is ineligible for the three-day sample.
  rows[2].mini.push(["2026-12-28",1000,1000]); // Still in progress.
  const result = dailyDownload(daily(rows,full));
  assert.equal(result.matched,11);
  assert.equal(result.stayed,9);
  assert.equal(result.example.id,"1010");
  assert.equal(result.coverage,prior+"/"+to);
  assert.equal(result.csv.split("\r\n").length,15);
  const [first,second]=result.csv.trim().split("\r\n").slice(1,3).map(r=>r.split(","));
  assert.equal(first[2],"https://x.com/Ex_12/status/1012");
  assert.deepEqual(first.slice(7,10),["23","1","1"]);
  assert.deepEqual(first.slice(10),Array(6).fill(""));
  assert.deepEqual(second.slice(10),[prior,"72","100","9","11","1"]);
  assert.equal(result.csv,dailyDownload(daily(rows.slice().reverse(),full)).csv);
  assert.equal(dailyDownload(daily(rows,null)),null);
  assert.equal(dailyDownload(null),null);
  assert.throws(()=>dailyDownload(daily(rows.map((r,i)=>i? r:{...r,handle:"test,=3"}),full)));
});

test("Daily data retains negative counts and ties, and never infers a top ten from a short series", () => {
  const day = Date.parse("2026-12-27")/1000;
  const posts = ["5","2","1"].map(id=>({
    id, handle:"test", sampled:day, bookmarks:0, views:119,
    mini:[["2026-12-26",4,120],["2026-12-27",0,119]],
  }));
  const result=dailyDownload(daily(posts,day));
  assert.equal(result.matched,0);
  assert.equal(result.stayed,null);
  assert.equal(result.coverage,"2026-12-26/2026-12-27");
  assert.match(result.csv,/status\/1,4,0,120,119,-4,1,1,,,,,,\r\n/);
});

test("A reading list skips repeated handles and reports their replacements at original positions", () => {
  const { discoverWriters } = guidePages;
  const rows = ["Alice","ALICE","Ben","Ben","Cai","alice","Dan","Eli"]
    .map((handle,i) => ({ handle, id: String(i+1) }));
  assert.deepEqual(discoverWriters(rows,4), {
    size: 4, unique: 2, scanned: 7,
    extra: [{ article: rows[4], position: 5 }, { article: rows[6], position: 7 }],
  });
  assert.deepEqual(discoverWriters(rows.slice(1),3), {
    size: 3, unique: 2, scanned: 4, extra: [{ article: rows[4], position: 4 }],
  });
  assert.equal(rows[1].handle, "ALICE");
  assert.equal(discoverWriters(rows,0), null);
  assert.equal(discoverWriters(rows), null);
  assert.equal(discoverWriters(rows.slice(3),3), null);
  assert.equal(discoverWriters(rows.slice(0,6),4), null);
});

test("Specific shared subject matter in summaries beats a generic tag and a recent date", () => {
  const posts = [
    ["a", "alex", "Learning", "An essay about cognitive surrender to machines"],
    ["b", "alex", "Learning", "An essay about cognitive surrender"],
    ["c", "alex", "Learning", "A long introduction"],
    ["d", "bob", "Writing", "An essay about making a presentation"],
    ["e", "kim", "Computers", "Ways to refer to cognitive biases with machines"],
    ["f", "lee", "Thinking", "Thinking about cognitive surrender to machines"],
  ].map(([id,handle,title,summaryEn],i)=>({id,handle,title,summaryEn,created:i,tags:["AI"]}));
  const find = relatedIndex(posts,[["AI",posts]]);
  assert.deepEqual(find(posts[0],2).map(a => a.id), ["b","f"]);
});

test("An exact tie on topic, title and date keeps the previous ID order", () => {
  const entries = ["c","b","a"].map(id => ({
    id, handle:id, title:"Weather maps", tags:["weather"], created:20,
  }));
  const find = relatedIndex(entries,[["weather",entries]]);
  assert.equal(find(entries[1],1)[0].id, "a");
});

test("Practice notes separate primary references, sample data and original X article citations", () => {
  const t = (_, en) => en, e = String;
  for (const [slug, label, url] of [
    ["git-vs-github", "git diff --cached -- README.md", "https://git-scm.com/docs/git-diff"],
    ["claude-code-skills", "disable-model-invocation: true", "https://code.claude.com/docs/en/skills"],
    ["claude-code-review", "net_bookmarks", "https://code.claude.com/docs/en/code-review"],
    ["remember-what-you-read", "61%", "https://doi.org/10.1111/j.1467-9280.2006.01693.x"],
  ]) {
    const note = practiceNote(slug, {t,e,base:"https://example.org/"});
    assert.match(note.html,/id="checks"/);
    assert(note.html.includes(label), slug);
    assert(note.schema.isBasedOn.some(ref => ref.url === url));
    for (const ref of note.schema.isBasedOn) assert(note.html.includes('href="' + ref.url + '"'));
    assert(!note.schema.citation);
  }
  assert.equal(practiceNote("not-a-guide",{t,e}),null);
});
test("The review example counts real declines and exact zeroes only from a closed window", () => {
  const report = {from:"2026-12-26", to:"2026-12-27", total:14, flat:4, falling:3, complete:true};
  const note = r => practiceNote("claude-code-review", {
    t: (_,en) => en, e:String, base:"https://example.org/en/", report:r,
  }).html;
  assert(note(report).includes("14 articles"));
  assert(note(report).includes("4 unchanged"));
  assert(note(report).includes("3 declines"));
  assert(note(report).includes('href="https://example.org/en/trends/#data"'));
  assert(!note({...report, complete:false}).includes("14 articles"));
  assert(!note(null).includes("14 articles"));
});

test("An editorial comparison follows the credited sources and stays separate from the topic count", () => {
  const source = { id: "2022309334483677654", handle: "akshay_pachaar" };
  const companion = { id: "2019591232083874179", handle: "app_sail" };
  const articles = new Map([[companion.id, companion]]);
  const read = (rows, language) => readingPair("成本优化", rows, articles, language);
  const zh = s => s, en = (_, s) => s;
  const guide = read([source], en);
  assert.equal(guide?.other, companion);
  assert.match(guide.question, /95%.*\$5/);
  assert.match(read([source], zh).question, /95%.*5 美元/);
  assert.match(guide.label, /QMD/);
  assert.match(guide.heading, /OpenClaw/);
  assert.match(read([source], zh).heading, /费用/);
  assert.equal(read([{ ...source, handle: "AKSHAY_PACHAAR" }], en).other, companion);
  assert.equal(read([source, companion], zh), null);
  assert.equal(read([{ ...source, handle: "wrongAccount" }], en), null);
  articles.set(companion.id, { ...companion, handle: "otherAccount" });
  assert.equal(read([source], zh), null);
  articles.clear();
  assert.equal(read([source], en), null);
});

test("A temporary bookmark decline is counted once per article, independent of the net direction",async()=>{
 const {existsSync}=await import("node:fs");
 const mod=new URL("./hands-on.mjs", import.meta.url);
 assert.ok(existsSync(mod),"Need the calculation used on the published privacy page");
 const {declines,startingFile}=await import(mod);
 const file=readFileSync(new URL("./research/2026-12-29-age.csv",import.meta.url),"utf8");
 const rows=file.trim().split(/\r?\n/).slice(1).map(line=>{
   const a=line.split(",").map(Number);
   return {id:a[0],counts:a.slice(3,8),views:a.slice(8,13)};
 });
 assert.deepEqual(declines(rows),{ever:340,recovered:86,up:210,same:43,down:225,downMoreViews:225});
 assert.deepEqual(declines([rows[9]]),{ever:1,recovered:1,up:1,same:0,down:0,downMoreViews:0});
 assert.equal(startingFile(rows).trim().replaceAll("\r",""),"entry,before,after\n2,186733,186904\n4,117432,117293\n7,93233,100830\n10,87213,87243");
});

test("A shared threshold compares the same eligible posts across both top lists",async()=>{
  const {existsSync}=await import("node:fs");
  const mod=new URL("./rank-compare.mjs",import.meta.url);
  assert.ok(existsSync(mod),"Missing comparison behind the public tool");
  const {snapshot,compareRanks,readChoice}=await import(mod);
  const rows=snapshot(readFileSync(new URL("./research/2026-12-29-ranking.csv",import.meta.url),"utf8"));
  assert.equal(rows.length,935);
  for(const [min,n,both] of [[0,935,0],[200000,724,1],[500000,400,7],[1000000,233,17],[2000000,144,27]]){
    const d=compareRanks(rows,50,min);
    assert.equal(d.size,n);
    assert.equal(d.shared.length,both);
    assert.equal(d.byRate.length,50);
    assert.ok(d.byRate.every(a=>a.views>=min));
    assert.ok(d.byTotal.every(a=>a.views>=min));
  }
  const all=compareRanks(rows,50,0);
  assert.equal(all.byTotal[0].bookmarks,1484724);
  assert.equal(all.byRate[0].views,118503);
  assert.equal(all.byRate[0].totalRank,390);
  assert.equal(all.byTotal[0].rateRank,839);
  assert.deepEqual(readChoice("#compare/fixed/50/1000000"),{source:"fixed",limit:50,min:1000000});
  for(const bad of ["#compare/secret/50/0","#compare/fixed/500/0","#compare/live/10/../","#compare/live/20/1234","#compare/live/50/0?foo"])
    assert.equal(readChoice(bad),null);
  assert.throws(()=>snapshot("row,bookmarks,views\n1,4,0\n"));
});
test("Rank ties use numeric row order. Too few results never imply full overlap",async()=>{
  const {existsSync}=await import("node:fs");
  const mod=new URL("./rank-compare.mjs",import.meta.url);
  assert.ok(existsSync(mod));
  const {compareRanks}=await import(mod);
  const rows=[{index:10,bookmarks:40,views:100},{index:2,bookmarks:20,views:50},{index:9,bookmarks:40,views:200}];
  const before=structuredClone(rows);
  const d=compareRanks(rows,2,0);
  assert.deepEqual(d.byTotal.map(r=>r.index),[9,10]);
  assert.deepEqual(d.byRate.map(r=>r.index),[2,10]);
  assert.deepEqual(d.shared.map(r=>r.index),[10]);
  assert.deepEqual(rows,before);
  assert.equal(compareRanks(rows,2,101).shared,null);
  assert.equal(compareRanks(rows,2,201).size,0);
});
test("Shared rank groups restore the requested view and reject invented group names",async()=>{
  const {readChoice}=await import("./rank-compare.mjs");
  assert.deepEqual(readChoice("#compare/live/20/200000/only"),{source:"live",limit:20,min:200000,group:"only"});
  assert.equal(readChoice("#compare/live/20/200000/unknown"),null);
});

test("Static comparison chart labels carry both the numerators and the shrinking eligible sample",async()=>{
 const {existsSync}=await import("node:fs");
 const mod=new URL("./rank-chart.mjs",import.meta.url);
 assert.ok(existsSync(mod));
 const {rankingChart}=await import(mod);
 const data=readFileSync(new URL("./research/2026-12-29-ranking.csv",import.meta.url),"utf8");
 for(const lang of ["zh","en"]){
   const plot=rankingChart(data,lang);
   for(const value of ["935","724","400","233","144","17","27"])assert.ok(plot.includes(">"+value+"<"),value);
   const png=readFileSync(new URL("./assets/bookmark-overlap-2026-12-29-"+lang+".png",import.meta.url));
   assert.equal(png.readUInt32BE(16),1600);
   assert.equal(png.readUInt32BE(20),900);
 }
});

test("Public practice cards only annotate the specific reviewed title, handle and status ID",async()=>{
 const {existsSync}=await import("node:fs");
 const mod=new URL("./source-workshop.mjs",import.meta.url);
 assert.ok(existsSync(mod),"Missing reviewed reading examples");
 const {workshop}=await import(mod);
 const cases=[
  ["2135763894199050439","NewsFromGoogle","70 of our most helpful tips and prompts of 2026","https://blog.google/innovation-and-ai/technology/ai/google-ai-tips-2026/"],
  ["2074744543170469894","AdrianPunk115","GitHub 小白零基础从 0 到 1 教程","https://docs.github.com/en/get-started/using-github/hello-world"],
  ["2135043503075835908","densancar","How to Make Actual F*CK YOU Money With Claude in 2027 (Full Guide)","$97"]
 ];
 for(const [id,handle,title,check] of cases){
   for(const t of [zh=>zh,(_,en)=>en]){
    const item={id,handle,title};
    const work=workshop(item,t);
    assert.ok(work.lead&&work.questions.length>=3);
    assert.ok(JSON.stringify(work).includes(check),id);
    for(const changed of [{id:"100"},{handle:"another"},{title:title+" changed"}])
      assert.equal(workshop({...item,...changed},t),null);
   }
 }
});

test("When English copy is pending a long translated-edition title cannot duplicate its Chinese counterpart",async()=>{
 const {readerCopy,articleName}=await import("./publishing.mjs");
 const title="双语阅读指南，怎样核对一份可能有重复项的长文章列表，为什么要保留发布时间和完整的作者署名";
 const row={id:"test",handle:"sample",title,summary:"待翻译",summaryEn:null};
 const web=en=>articleName(title,"@sample",en?"xdeCocoon":"X破茧",readerCopy(row,en).summaryLabel);
 assert.notEqual(web(true),web(false));
 assert.doesNotMatch(web(true),/English summary/i);
});
