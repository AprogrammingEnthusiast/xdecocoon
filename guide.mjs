import {lessons} from "./hands-on.mjs";
import { practiceNote } from "./practice-notes.mjs";
import { habitEvidence } from "./evidence-page.mjs";
import { toolSlug } from "./tool-study.mjs";
import { comparisonBlocks } from "./tool-study-page.mjs";
import { readingNotes } from "./reading-notes.mjs";
import { readingPaths } from "./guided-reading.mjs";

export const guideIndex = "guides/";
// Hand-picked follow-ups. Keep a short list and avoid repeated sitewide links.
const followUps = {
  "claude-code-vs-codex": ["claude-code-review", "git-vs-github"],
  "claude-code-review": ["claude-code-best-practices", "claude-code-vs-codex"],
  "claude-code-best-practices": ["claude-code-review", "claude-code-skills"],
  "git-vs-github": ["how-to-use-github", "claude-code-review"],
  "how-to-use-github": ["git-vs-github"],
  "tim-denning-38-dan-koe-30": ["dan-koe-one-day"],
  "how-long-to-form-a-habit": ["remember-what-you-read", "learning-by-doing"],
  "remember-what-you-read": ["learning-by-doing", "obsidian-claude"],
  "learning-by-doing": ["remember-what-you-read", "how-long-to-form-a-habit"],
  "claude-code-skills": ["codex-skills", "claude-code-subagents"],
  "codex-skills": ["claude-code-skills", "claude-code-vs-codex"],
  "claude-code-subagents": ["claude-code-review", "agent-harness"],
  "openclaw-vs-claude-code": ["claude-code-subagents", "agent-harness"],
  "obsidian-claude": ["remember-what-you-read", "claude-code-skills"],
  "agent-harness": ["claude-code-skills", "openclaw-vs-claude-code"],
  "how-to-make-money-with-claude": ["claude-code-skills"],
  "dan-koe-one-day": ["tim-denning-38-dan-koe-30", "how-long-to-form-a-habit"],
};
export function readingGuides(live, t) {
  const paths = readingPaths.map((g) => {
    const seen = new Set();
    const sources = [];
    for (const [id, zh, en, reviewedHandle] of g.sources) {
      const article = live.get(id);
      // Some reviewed sources use the original heading plus a translated title.
      const handle = readingNotes.get(id)?.[0] ?? reviewedHandle;
      if (!handle || article?.handle?.toLowerCase() !== handle.toLowerCase() || seen.has(id)) continue;
      sources.push({ article, why: t(zh, en) });
      seen.add(id);
    }
    return {
      slug: g.slug,
      path: guideIndex + g.slug + "/",
      search: g.search,
      topic: g.topic,
      title: t(...g.title),
      category: t(...g.category),
      prompt: t(...g.prompt),
      answer: t(...g.answer),
      steps: g.steps.map(([label, body]) => [t(...label), t(...body)]),
      takeaway: t(...g.takeaway),
      sources,
    };
  });
  const directory = new Map(paths.map(({slug, title, path}) => [slug, {slug, title, path}]));
  return paths.map(g => ({
    ...g, related: (followUps[g.slug] ?? []).map(slug => directory.get(slug)).filter(Boolean),
  }));
}

// The guide points to existing filters. The archive keeps its ordinary,
// crawlable links for readers without the interactive app.
export const guidePath = "guides/find-x-articles/";

// Reproduce the visible bookmark order. Positions refer to the ordering of
// cards, so two equally bookmarked posts can have different positions.
export function discoverWriters(ranked, size = 24) {
  if (!Number.isSafeInteger(size) || size < 1 || ranked.length <= size) return null;
  const seen = new Set(), extra = [];
  for (const [i, article] of ranked.entries()) {
    const handle = article.handle.toLowerCase();
    if (seen.has(handle)) continue;
    seen.add(handle);
    if (i >= size) extra.push({ article, position: i + 1 });
    if (seen.size === size)
      return extra.length ? { size, unique: size - extra.length, scanned: i + 1, extra } : null;
  }
  return null; // Too few distinct writers to make a same-length comparison.
}

export function publishGuide({
  publisher,
  base,
  live,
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
  ranked,
  pageSize,
  post,
  displayTitle,
  stamp,
}) {
  const name = t("找长文指南", "Reading guide");
  const title = t(
    "怎么看 X 长文的收藏排行和增长趋势？",
    "How to find the most bookmarked X Articles by topic",
  );
  const answer = t(
    "在 X破茧选择行业，保留「X 收藏最多」就能看累计收藏排行。想找近期收藏增长最快的长文，打开「每日收藏变化」，比较相邻两天的收藏净增。点文章卡片上的小图可查看单篇趋势。",
    "Choose a topic and select Most saved to find the most bookmarked X Articles. Open Daily changes to compare net bookmark gains over two consecutive days.",
  );
  const link = (suffix, label) =>
    '<a href="' + e(live + suffix) + '">' + e(label) + " ↗</a>";
  const items = [];
  const add = (id, h, copy, links = [], example = "") =>
    items.push(
      '<section id="' +
        id +
        '" class="reading"><h2>' +
        e(h) +
        "</h2>" +
        copy.map((v) => "<p>" + e(v) + "</p>").join("") +
        example +
        (links.length ? '<nav class="jump">' + links.join("") + "</nav>" : "") +
        "</section>",
    );
  const browse = [
    sectionLink("industries/", t("浏览全部行业", "Browse all industries")),
  ];
  if (groups.some(([k]) => k === "人工智能")) {
    browse.push(
      sectionLink(
        topic("人工智能"),
        t("人工智能长文榜", "AI article rankings"),
      ),
    );
  }
  if (groups.some(([k]) => k === "软件开发"))
    browse.push(
      link(
        "#tag=" + encodeURIComponent("软件开发") + "&q=AI",
        t(
          "试一试 · 在软件开发中搜索 AI",
          "Try the AI search in Software development",
        ),
      ),
    );
  add(
    "topic",
    t(
      "想找一个行业里最值得先读的文章",
      "Start with a topic you want to explore",
    ),
    [
      t(
        "例如，你想看软件开发中的 AI 应用。先进入「软件开发」，再搜索 AI。这样，通用的 AI 资讯就不容易淹没开发相关的内容。搜索框也能查标题、作者账号和中英文摘要。",
        "Looking for uses of AI in software development? Choose Software development, then search for AI. This keeps general AI news out of the way. You can also search for a title, an author’s handle, or words in a Chinese or English summary.",
      ),
      t(
        "先扫一遍摘要，再点标题到 X 读原文。收藏数能说明一篇文章被保存了多少次。判断建议是否适合自己，还要看作者使用的证据、场景和发布日期。",
        "Scan each summary, then open the title on the live site to read the original on X. The bookmark count tells you how often a post was saved. Check the evidence, the intended audience and the publication date before acting on its advice.",
      ),
    ],
    browse,
  );
  add(
    "dates",
    t(
      "「近 7 天」和「每天涨了多少」有什么区别？",
      "Which date does the seven-day filter use?",
    ),
    [
      t(
        "公开首页的「近 7 天」按本站收录日筛选，包括今天和之前六个北京时间自然日。今天才发现的旧文章也可能排在前面。「最近收录」按进入本站的时间排序，原帖发布日期显示在文章卡片上。",
        "On the public homepage, Last 7 days covers today and the previous six calendar days in UTC+8. It uses the date xdeCocoon added each article. An older post discovered today can appear near the top of Recently added. Check the card for the original publication date.",
      ),
      t(
        "查看单篇文章时，打开主站卡片上的小图，切到「每日变化」。用后一天的收藏数减去前一天的读数，就得到这两次采样之间的收藏净增。有人取消收藏时，差值可能是负数。缺一天读数就无法比较。",
        "To check one article, open the chart on its card on the live site and select Daily change. Subtract the earlier bookmark count from the later one to get the net gain. People can remove bookmarks, so the change can be negative. A missing day prevents a comparison.",
      ),
    ],
    [
      link("#sort=new&range=7", t("查看最近收录", "Recently added")),
      sectionLink(
        "trends/",
        t("看 X 长文收藏增长榜", "Find trending X Articles by bookmark growth"),
      ),
    ],
  );
  const first = historical.change[0],
    leader = historical.cumulative[0];
  const b = num(first.before),
    a = num(first.after),
    d = num(first.delta),
    decline = num(-leader.delta);
  add(
    "example",
    t(
      "用两条真实记录读懂增长榜",
      "Read a growth ranking with two real examples",
    ),
    [
      t(
        "2026 年 12 月 25 日至 26 日的固定样本里，CSV 第 3 行从 " +
          b +
          " 次收藏升至 " +
          a +
          " 次。两次读数相减，净增 " +
          d +
          " 次，排名第一。同期累计收藏排第一的第 1 行反而少了 " +
          decline +
          " 次。",
        "In the December 25–26, 2026 sample, entry 3 in the CSV went from " +
          b +
          " to " +
          a +
          " bookmarks. The difference of " +
          d +
          " was the largest gain. Entry 1 had the highest total, but its count fell by " +
          decline +
          ".",
      ),
      t(
        "两份前十榜单只有 2 篇重合。这个结论限于 478 篇有配对数据的文章。采样间隔可能长于或短于 24 小时。空白表示缺少可比数据，负值也保留。",
        "Just two articles appeared in both top 10 lists. That finding covers the 478 articles with paired counts. Intervals can be longer or shorter than 24 hours. Missing comparisons stay blank and declines are retained.",
      ),
    ],
    [
      sectionLink(
        researchPath,
        t("查看原始榜单、样本和 CSV", "Read the study and download the CSV"),
      ),
    ],
  );
  const discovery = discoverWriters(ranked, pageSize);
  let example = "";
  if (discovery) {
    const { size, unique, scanned, extra } = discovery;
    const days = ranked.slice(0, scanned).map(a => stamp(a.sampled).slice(0, 10)).sort();
    const date = days[0] === days.at(-1) ? days[0] : days[0] + " – " + days.at(-1);
    const heading = t(
      `同样读 ${size} 篇，怎样多认识 ${extra.length} 位作者？`,
      `How to find ${extra.length} more ${extra.length === 1 ? "writer" : "writers"} with a ${size}-article reading list`,
    );
    const explanation = t(
      `按累计收藏排序，X破茧前 ${size} 篇长文来自 ${unique} 个账号。每个账号只留收藏最多的一篇，顺着榜单读到第 ${scanned} 篇，刚好能凑齐 ${size} 位作者。下面列出因此加入书单的作者和文章，序号沿用原榜单。`,
      `The first ${size} entries in the xdeCocoon bookmark ranking come from ${unique} accounts. Keep the most bookmarked article from each account and continue to entry ${scanned} to reach ${size} writers. The additions below keep their original positions in the archive.`,
    );
    const shown = extra.map(({ article, position }) =>
      `<li value="${position}"><strong>@${e(article.handle)}</strong> · ${sectionLink(post(article), displayTitle(article))}</li>`,
    ).join("");
    const check = [sectionLink("", t("核对收藏榜首页", "Check the first page"))];
    for (let i = 2; i <= Math.ceil(scanned / size) && i <= 3; i++)
      check.push(sectionLink("page/" + i + "/", t(`第 ${i} 页`, `Page ${i}`)));
    check.push(sectionLink(researchPath+"#four-days", t("四天能读到多少位作者？","How many authors appear in four days?")));
    example = `<div id="writer-comparison"><h3>${e(heading)}</h3><p>${e(explanation)}</p>
      <details class="study-entries"><summary>${t("查看新增作者与原榜位置", "Show additional writers and positions")}</summary>
      <ol class="writer-additions">${shown}</ol></details>
      <p class="hint">${t("采样日期", "Sampled")} ${e(date)} UTC+8 · ${check.join(" · ")}</p></div>`;
  }
  add(
    "reading-list",
    t(
      "怎样找到平时没有关注的作者？",
      "How can I discover writers outside my feed?",
    ),
    [
      t(
        "从一篇你喜欢的长文开始，在摘要页底部找「相关长文」。这些文章至少共用一个行业标签。可选作者足够时，每位作者只推荐一篇。想继续读某位作者的作品，可以打开作者索引。",
        "Start with an article you like and scroll to Related articles on its summary page. Each suggestion shares at least one topic with the original. When there are enough writers, each appears only once. Use the author index to explore more of their work.",
      ),
      t(
        "主站不登录也能浏览和筛选。登录后点卡片上的书签图标，就能加入「我的收藏」。个人收藏夹按你保存的日期筛选。页面上的 X 收藏数来自原帖，和你的个人列表分开计算。",
        "You can browse and filter the public collection without signing in. Once signed in, use the bookmark icon to add an article to My bookmarks. That library filters by the date you saved each item. The public count comes from the original X post.",
      ),
    ],
    [
      sectionLink("authors/", t("作者索引", "Author index")),
      sectionLink("tools/x-advanced-search/",t("通过日期找回原文","Search by date")),
      sectionLink("guides/are-twitter-bookmarks-private/",t("别人能看到我的收藏吗？","Are my bookmarks private?")),
      link("", t("打开主站", "Explore xdeCocoon")),
    ],
    example,
  );
  const content =
    crumbFor(name, guideIndex) +
    hero(idName + " · " + t("使用指南", "Guide"), title, answer) +
    items.join("") +
    '<aside class="context">' +
    t(
      "榜单仅覆盖 X破茧收录的 X 原生长文，公开读数由 FxEmbed 提供。",
      "Rankings cover native X Articles selected by xdeCocoon. We obtain public counts via FxEmbed.",
    ) +
    " " +
    sectionLink(
      "method/",
      t("查看收录和采样方法", "Selection and sampling methods"),
    ) +
    "</aside>";
  page(
    guidePath,
    title + " | " + idName,
    answer,
    content,
    {
      "@type": "WebPage",
      mainEntity: {
        "@type": "Article",
        "@id": base + guidePath + "#guide",
        mainEntityOfPage: { "@id": base + guidePath + "#webpage" },
        headline: title,
        description: answer,
        image: homeImage,
        author: publisher,
        citation: base + researchPath,
        inLanguage: t("zh-CN", "en"),
      },
    },
    null,
    name,
  );
}

export function publishReadingGuides({
  site, toolReport, report, toolFigure,
  publisher, base, live, liveHome = live, t, e, page, hero, sectionLink, crumbFor, collection, paths,
  idName, homeImage, groups, topic, topicName, post, xurl, displayTitle,
}) {
  const name = t("专题导读", "Reading guides");
  const title = t("从 X 长文中学编程、练习阅读和探索职业选择", "X Article guides for coding, learning and career decisions");
  const answer = t(
    "从编程、学习或职业选择中的一个具体问题出发。先试一个例子，再回到原文，比较不同作者的经验和判断。",
    "Start with a practical question about coding, learning or work. Try a short exercise, then compare the original writers’ reasoning on X.",
  );
  const entries = [...lessons(t), ...paths, {
    path: guidePath,
    category: t("使用指南", "Using the archive"),
    title: t("怎么看 X 长文的收藏排行和增长趋势？", "How to find the most bookmarked X Articles by topic"),
    prompt: t("用真实数据读懂两种榜单", "Compare two rankings using real data"),
  }];
  const areas = [
    ["start", t("查找与下载", "Finding resources"), [undefined, "编程"]],
    ["learn", t("学习与记忆", "Learning and memory"), ["学习方法", "心理学", "知识库"]],
    ["work", t("工作与选择", "Career decisions"), ["个人成长", "独立创业"]],
    ["agents", t("AI 编程", "Coding with AI"), ["软件开发", "人工智能", "多智能体系统开发", "自动化工具"]],
  ].map(([id, label, topics]) => ({id, label, entries: entries.filter(g => topics.includes(g.topic))}))
    .filter(group => group.entries.length);
  const ordered = areas.flatMap(group => group.entries);
  if (ordered.length !== entries.length || new Set(ordered).size !== entries.length)
    throw Error("Each guide needs one directory section");
  const menu = `<nav class="guide-sections" aria-label="${t("导读分组","Guide topics")}">${areas.map(group =>
    `<a href="#${group.id}">${e(group.label)} · ${group.entries.length}</a>`).join("")}</nav>`;
  const directory = areas.map(group =>
    `<section id="${group.id}"><h2>${e(group.label)}</h2><ul class="reading-index">${group.entries.map(g =>
      `<li><span class="eyebrow">${e(g.category)}</span><h3>${sectionLink(g.path, g.title)}</h3><p>${e(g.prompt)}</p></li>`
    ).join("")}</ul></section>`
  ).join("");
  page(guideIndex, name + " · " + title + " | " + idName, answer,
    crumbFor(name) + hero(idName + " · " + name, title, answer) + menu + directory,
    collection(ordered, g => g.path, g => g.title), null, name);

  for (const g of paths) {
    const url = base + g.path;
    const detail = g.slug === toolSlug
      ? comparisonBlocks({ study: toolReport, site, url, t, e, sectionLink, publisher, figure:toolFigure })
      : g.slug === "how-long-to-form-a-habit" ? habitEvidence(t, e) : null;
    const practice = practiceNote(g.slug, { t, e, base, report, site, sources:g.sources, xurl });
    const jump = detail || practice ? `<nav class="guide-sections" aria-label="${t("本页目录", "On this page")}">
      ${detail ? (detail.data ? `<a href="#observations">${t("63 篇长文的收藏数据","63-post comparison")}</a>` :
        `<a href="#evidence">${t("三项研究","Three studies")}</a>`) : ""}
      <a href="#exercise">${t("练习样例", "Worked example")}</a>${practice ? ` <a href="#checks">${e(practice.label)}</a>` : ""}
      ${g.sources.length ? `<a href="#sources">${t("回到原文", "X Articles")}</a>` : ""}</nav>` : "";
    const related = g.related.length ? `<nav class="also-read" aria-label="${t("继续阅读","Related reading")}"><strong>${t("继续阅读", "Read next")}</strong><div>${g.related.map(r=>sectionLink(r.path,r.title)).join("")}</div></nav>` : "";
    const steps = g.steps.map(([label, words]) =>
      `<li><h3>${e(label)}</h3><p>${e(words)}</p></li>`).join("");
    const originals = g.sources.map(({article: a, why}) =>
      `<li><div class="source-by"><a href="https://x.com/${a.handle}">@${e(a.handle)}</a><time datetime="${e(a.date)}">${e(a.date)}</time></div>
        <h3>${sectionLink(post(a),displayTitle(a))}</h3><p>${e(why)}</p>
        <a class="read-original" href="${e(xurl(a))}">${t("在 X 读原文", "Read on X")} ↗</a></li>`).join("");
    const matchedList = ({
      "claude-code-skills":"claude-code","claude-code-review":"claude-code","claude-code-best-practices":"claude-code",
      "claude-code-subagents":"agent-harness","agent-harness":"agent-harness","openclaw-vs-claude-code":"agent-harness",
      "obsidian-claude":"obsidian","codex-skills":"codex","claude-code-vs-codex":"codex",
      "how-long-to-form-a-habit":"learning","learning-by-doing":"learning","remember-what-you-read":"learning"
    })[g.slug];
    const readMore = [
      matchedList ? `<a href="${live}reading-lists/${matchedList}/">${t("延伸书单与 RSS","Reading list and RSS feed")}</a>` : "",
      matchedList==="claude-code"?sectionLink("guides/how-to-use-claude-code/",t("第一次做 CSV 练习","A first CSV project")):"",
      sectionLink(guideIndex, t("全部专题", "All guides")),
      groups.some(([label]) => g.topic === label) ? sectionLink(topic(g.topic), topicName(g.topic)) : "",
      `<a href="${e(liveHome + "#q=" + encodeURIComponent(g.search))}">${t("在主站搜索", "Search the collection")} · ${e(g.search)} ↗</a>`,
    ];
    const date = "2026-12-29";
    const body = crumbFor(g.category, guideIndex) +
      `<article class="reading-guide">${hero(idName + " · " + g.category, g.title, g.answer)}
      <div class="guide-credit">${sectionLink(guideIndex, name)} · ${e(idName)} · <time datetime="${date}">${date}</time></div>
      ${jump}${detail?.setup || ""}
      <section class="reading exercise" id="exercise"><h2>${e(g.prompt)}</h2>
      ${detail?.exercise || ""}<ol>${steps}</ol><p class="takeaway">${e(g.takeaway)}</p></section>
      ${practice?.html || detail?.data || ""}
      ${originals ? `<section class="guide-sources" id="sources"><h2>${t("回到原文", "Read the sources")}</h2>
      <p>${t("以上练习由 X破茧编写，标题链接到本站导读。引用作者观点时，请以 X 原文为准。", "The exercise above is by xdeCocoon. Titles open our reading notes. Cite the original X Articles for the writers’ own claims.")}</p>
      <ol>${originals}</ol></section>` : ""}
      ${related}<nav class="callout">${readMore.join("")}</nav></article>`;
    page(g.path, g.title + " | " + idName, g.answer, body,
      {
        "@type": "WebPage",
        mainEntity: {
          "@type": "Article",
          "@id": url + "#guide",
          mainEntityOfPage: { "@id": url + "#webpage" },
          headline: g.title,
          description: g.answer,
          datePublished: date,
          isAccessibleForFree: true,
          image: g.slug===toolSlug ? toolFigure.url : homeImage,
          author: publisher,
          publisher: { "@id": publisher["@id"] },
          inLanguage: t("zh-CN", "en"),
          ...detail?.schema,
          ...practice?.schema,
          ...(g.sources.length ? {
            citation: g.sources.map(({article: a}) => ({
              "@type": "CreativeWork",
              name: a.title,
              url: xurl(a),
              datePublished: a.date,
              creator: { "@type": "Person", name: a.name, url: "https://x.com/" + a.handle },
            })),
          } : {}),
        },
      }, null, g.category);
  }
}
