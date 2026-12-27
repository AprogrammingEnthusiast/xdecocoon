// The guide points to existing filters. The archive keeps its ordinary,
// crawlable links for readers without the interactive app.
export const guidePath = "guides/find-x-articles/";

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
  const add = (id, h, copy, links = []) =>
    items.push(
      '<section id="' +
        id +
        '" class="reading"><h2>' +
        e(h) +
        "</h2>" +
        copy.map((v) => "<p>" + e(v) + "</p>").join("") +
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
  add(
    "reading-list",
    t(
      "怎样找到平时没有关注的作者？",
      "How can I discover writers outside my feed?",
    ),
    [
      t(
        "打开一篇已读长文的摘要页，查看「相关长文」，从不同作者中挑一位。也可以从作者索引进入对方的文章合集。一个作者只有一篇收录时，索引直接指向那篇文章。",
        "Open an article summary you know and look at Related articles. Pick a writer you haven’t read. In the author index, an author with multiple entries has a collection. A writer with one entry links straight to it.",
      ),
      t(
        "主站不登录也能浏览和筛选。登录后点卡片上的书签图标，就能加入「我的收藏」。个人收藏夹按你保存的日期筛选。页面上的 X 收藏数来自原帖，和你的个人列表分开计算。",
        "You can browse and filter the public collection without signing in. Once signed in, use the bookmark icon to add an article to My bookmarks. That library filters by the date you saved each item. The public count comes from the original X post.",
      ),
    ],
    [
      sectionLink("authors/", t("作者索引", "Author index")),
      link("", t("打开主站", "Explore xdeCocoon")),
    ],
  );
  const content =
    crumbFor(name) +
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
