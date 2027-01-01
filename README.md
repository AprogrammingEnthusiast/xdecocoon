# xdeCocoon · X破茧

[English archive](https://articles.xdecocoon.com/) · [中文长文索引](https://articles.xdecocoon.com/zh/)

The archive root serves English. Browsers that prefer Chinese go to /zh/ when JavaScript is enabled. The language switch on either homepage remembers an explicit choice for this browser session. The previous /en/ homepage still opens in English. Article, guide and feed URLs are unchanged.

每小时检查公开文章列表，有变化时生成双语行业索引、文章摘要和 X 原文链接。收藏数和曝光量均为页面标明时间的采样读数。作者保留原文和图片权利。

The static archive displays selected X Articles by industry. It includes summaries and links to the original posts. Bookmark and view counts reflect the indicated sample time.

[Explore the collection](https://xdecocoon.com/) · [Daily rankings](https://xdecocoon.com/rising/) · [Bookmark tracker](https://xdecocoon.com/trends/) · [Homepage screenshot, December 27, 2026](https://articles.xdecocoon.com/assets/reading-en-20261227.jpg)

## Public data on the main site

The [seven-day ranking](https://xdecocoon.com/rising/weekly/) rolls forward after each full update. The [478-article study](https://xdecocoon.com/data/bookmark-concentration/) keeps the eight original readings from December 25, 2026 through January 1, 2027. Its CSV includes declines as well as gains. See the [data catalog](https://xdecocoon.com/data/) for definitions, coverage and correction instructions.

[近七天收藏榜](https://xdecocoon.com/zh/rising/weekly/) · [478 篇长文的收藏分布](https://xdecocoon.com/zh/data/bookmark-concentration/) · [原始数据与方法](https://xdecocoon.com/zh/data/) · [每日升温前十 RSS](https://xdecocoon.com/zh/rising/rss.xml)

## How to cite an X post

Use the [citation generator](https://articles.xdecocoon.com/en/tools/cite-x-post/) or [中文引用工具](https://articles.xdecocoon.com/tools/cite-x-post/). The browser matches links against an embedded list of public articles. It keeps status and article IDs separate, uses the original title and public display name, and drops tracking parameters. Links outside the archive need details from the reader. The generator does not fetch private or deleted content.

Each bilingual article page offers separate references to the original post and to xdeCocoon’s dated observations. Keep the values and sample time when quoting a changing metric. Download a RIS or CSL-JSON record of the original for [Zotero](https://www.zotero.org/support/kb/importing_standardized_formats). Check the author, publication date and item type before applying a citation style.

## Study figures

The [bookmark ranking](https://articles.xdecocoon.com/en/research/bookmarks-per-1000-views/#data-figure), [older posts](https://articles.xdecocoon.com/en/research/do-older-x-articles-gain-bookmarks/#data-figure) and [coding tool titles](https://articles.xdecocoon.com/en/guides/claude-code-vs-codex/#data-figure) figures use the dated CSV samples in `research/`. Each has a Chinese and English PNG, descriptive text and a link to the full-size graphic. Figures refer to specific observations, while the daily table can change.

Run `node --test study-figures.test.mjs` to verify the plotted observations and PNG fingerprints. To regenerate the figures locally, use `node render-figures.mjs /path/to/chromium` with Playwright Core available. Optionally provide the path to its index.mjs as the second argument after the browser executable. Text rendering can vary by installed fonts. Review the six images before updating the stored files and fingerprints. Pages builds serve the checked assets directly.

## Optional return analytics

Readers choose whether to participate in first-party return analytics. The footer links to [preferences and deletion](https://xdecocoon.com/privacy.html#en). The browser sends only a channel category, landing-page type and action label after opt-in. No account, article identifier or search term is sent to the analytics endpoint. The public archive contains no visitor records. Keep `assets/visits.js` and `assets/visits.css` identical to their counterparts on the main site.

## Build

Run `node build.mjs` with Node.js 22 or newer. Generated HTML and the sitemap are in `_dist/`. GitHub Actions publishes this directory to GitHub Pages. For a custom host, set the repository variables `SITE_URL` (the archive base URL including the subpath) and `APP_URL` (the public web app origin) and run the workflow again. No admin credentials are used.

## Discovery and checks

[实时榜单](https://xdecocoon.com/) · [收录与数据说明](https://articles.xdecocoon.com/method/) · [Sitemap](https://articles.xdecocoon.com/sitemap.xml) · [Citation guide](https://articles.xdecocoon.com/llms.txt)

Listings contain up to 24 articles per page. Authors with at least two public articles get an archive page. This grouping does not change the live collection rules. Each entry links to its original X post and shows the time of the measurement. The archive does not republish full articles.

Run `node verify.mjs` after generation. The hourly workflow skips unchanged snapshots. The live site links only to articles in the published bilingual archive index. The workflow checks internal links, language pairs, structured data and sitemap coverage before deployment. Duplicate titles and descriptions are reported in the workflow summary for review. GitHub Pages serves the archive at the root of articles.xdecocoon.com. Its robots.txt and sitemap.xml cover the article subdomain. Keep the custom domain configured in Pages settings so existing github.io links redirect to their matching pages.

## 数据与引用

行业首页的净增对比只统计同一对采样日都有记录的文章。可比文章少于两篇时省略比较。并列首位会标明篇数，净增均不为正时不列领涨文章。部分只有一篇长文的专题配有独立的对照阅读问题，延伸阅读不计入专题条数。每篇导读的趋势入口会直接打开主站上相同原帖的图表。

[订阅最新收录](https://articles.xdecocoon.com/feed.xml) · [New additions in English](https://articles.xdecocoon.com/en/feed.xml)

[按作者和日期搜索长文](https://articles.xdecocoon.com/tools/x-advanced-search/) · [Advanced search for X Articles](https://articles.xdecocoon.com/en/tools/x-advanced-search/)

无需登录即可在浏览器中搜索本站公开的中英文标题和作者账号。日期按原帖发表时间（UTC+8）计算。选择在 X 打开时，只发送页面上列出的查询，最低收藏数与排序仅在本站生效。

Search public titles and handles in this archive without signing in. Both dates include the selected day (UTC+8). Only the displayed query is sent when you open X. Bookmark counts and sort preferences stay local.

两份 Atom 订阅源都按本站收录时间展示最近 50 篇公开长文。每条的固定标识是对应语言的摘要页地址，另附原帖链接。完整索引仍以站点地图为准。

- [怎么找到高收藏的 X 长文](https://articles.xdecocoon.com/guides/find-x-articles/)包括行业搜索、收录时间和净增读数的实际示例。
- [作者索引](https://articles.xdecocoon.com/authors/)和[行业索引](https://articles.xdecocoon.com/industries/)都能直接到达文章。只有一篇收录的作者链接到该篇文章。行业可重叠。
- [每日收藏变化](https://articles.xdecocoon.com/trends/)使用最近可配对的北京时间相邻两天，有全量更新记录时不计入尚在更新的新一天。负数保留，漏采不当作零。
- [固定样本研究](https://articles.xdecocoon.com/research/2026-12-26/)使用 2026 年 12 月 25 日至 26 日的两次观测。CSV 只有行号和计数。用期末减期初并按结果降序，比较前十条记录的行号和原始 1–10 行，即可复核榜单交集。
- [12 月 27 日复测](https://articles.xdecocoon.com/research/2026-12-26/#follow-up)保留这 478 篇长文的原行号。可下载[三日数据](https://articles.xdecocoon.com/data/2026-12-25-to-27.csv)复算每个区间的收藏净变化。最后一列为各篇文章后两次采样的实际间隔秒数。[研究简报](https://articles.xdecocoon.com/data/2026-12-25-to-27.zh.md)列出两次净增前十的编号和数值，另有[对比图](https://articles.xdecocoon.com/assets/study-20261227-zh.png)。
- 文章摘要为本站导读，作者和发布时间归属于 X 原文。引用观点请链接到原作者。引用数据请注明本站页面、采样日期和样本范围。

- [四天的榜单对照](https://articles.xdecocoon.com/research/2026-12-26/#four-days)用同一批 478 篇文章的[五日数据](https://articles.xdecocoon.com/data/2026-12-25-to-29-age.csv)生成。每天取累计前十、净增前十，或累计前五加上净增排序中当天尚未选到的五篇。各自统计四天内不同的行号与作者组。编号沿用原表，跨天重现计为重复，不能由此推断读者行为。

## Reproducibility

Topic comparisons reuse the same two closed sample dates as the daily report and require at least two matched articles. Where the largest gain is tied, the page names one example and reports the tie. Selected single-article topics have editorial reading questions. The companion text is separate from the topic count. A trend link opens the original post’s own chart on the live site.

[Find X Articles by topic](https://articles.xdecocoon.com/en/guides/find-x-articles/) · [Daily comparison](https://articles.xdecocoon.com/en/trends/) · [Fixed cohort study](https://articles.xdecocoon.com/en/research/2026-12-26/) · [Source counts](https://articles.xdecocoon.com/data/2026-12-26.csv)

The [December 27 follow-up](https://articles.xdecocoon.com/en/research/2026-12-26/#follow-up) tracks the same 478 articles across three observations. Compare the gains in the [rank table and brief](https://articles.xdecocoon.com/data/2026-12-25-to-27.en.md) and [chart](https://articles.xdecocoon.com/assets/study-20261227-en.png) against the [three-day CSV](https://articles.xdecocoon.com/data/2026-12-25-to-27.csv).

Run `node --test analysis.test.mjs`, then `node build.mjs` and `node verify.mjs`. For a local reproducibility check, set `ARCHIVE_FEED` to a saved public feed and `ARCHIVE_PREVIOUS` to a saved page-history file. These local inputs are ignored in GitHub Actions. The public build uses only the live public collection.

Modification dates reflect substantive changes to each page. The build compares individual fingerprints with the last deployed page history. If the history cannot be verified, it omits uncertain dates. It keeps the article directory separate from the original X publications. Cover thumbnails use X’s small image variant on cards. A size change alone does not update the sitemap timestamp. The research page includes localized comparison charts whose row IDs are checked against the frozen data in the tests.

The optional IndexNow ownership file is generated from a repository secret and kept out of the URL index.

## 专题导读与每千次曝光收藏数

[专题导读](https://articles.xdecocoon.com/guides/)把实践例子和原作者观点分开。导读只关联当前仍公开、编号和署名相符的文章。英文版在 [Reading guides](https://articles.xdecocoon.com/en/guides/)。

[行业对比与计算方法](https://articles.xdecocoon.com/research/bookmarks-per-1000-views/)使用最近成功全量刷新所在的北京时间自然日。每篇保留一组当天有效读数，排除曝光为零的记录。行业至少有 10 篇和 3 个不同作者，行业之间允许重叠。固定研究只保存 2026-12-28 的 884 行编号与读数，作者组编号只在这份表内有效。

[Bookmark rates by topic](https://articles.xdecocoon.com/en/research/bookmarks-per-1000-views/) distinguishes a per-post median from the ratio of totals. Divide each cumulative bookmark count by the matching view count and multiply by 1,000 before taking the median. The current CSV has a version digest, links to the source posts and topic URLs separated by a vertical bar. The fixed file has no post text or names. Both samples cover selected long-form posts only.

### Reproducing the December 28 reading comparison

The [Claude Code and Codex guide](https://articles.xdecocoon.com/en/guides/claude-code-vs-codex/) includes a 63-post subset of the 884 observations in `research/2026-12-28-rates.csv`. Join `research/2026-12-28-tools.csv` by row number. The original-title classification is in `tool-study.mjs`. The two CSVs allow a reader to recompute the summaries without identifying posters. Rerunning the title classifier requires the original public feed for that date. Do not use a newer feed for a historical label.

For each group, compute each row’s bookmarks per 1,000 views before taking a median. For the author-weighted comparison, take the median of each author’s rates, then the median across authors. Both calculations use the full precision of the source counts. These are samples of selected X posts. They cannot establish the performance or adoption of either product.

## 每日榜单与原帖核对

[每日收藏变化](https://articles.xdecocoon.com/trends/)和[最新收录](https://xdecocoon.com/latest/)回答不同的问题。前者比较北京时间相邻两天的收藏读数，后者按本站收录时间排序。收录较晚的文章可能很早就已发布。

- [每日 CSV](https://articles.xdecocoon.com/data/daily-x-article-bookmarks.csv)每行对应一条 X 原帖。用 E 列减 D 列可验证 H 列的净变化。I 和 J 列分别是按净变化和期末累计值排列的名次。
- 要看连续两次净增前十有几篇留榜，只保留 K 到 P 列有记录的文章，再数 O 和 P 都介于 1 到 10 的行。两天有读数和三天都有读数的样本数会不同。空白表示缺测。
- 当期文件会更新。引用时请保留 CSV、样本范围、网页地址及页面显示的版本号。要核对作者的观点，请从导读打开 X 原帖。

[Daily changes](https://articles.xdecocoon.com/en/trends/) compares consecutive sampling days in UTC+8. [Latest additions](https://xdecocoon.com/en/latest/) uses the date a post entered the collection. The original publication date is displayed separately.

To reproduce the two top-ten lists, take positions 1 through 10 in columns I and J of the daily CSV. To measure repeat appearances, exclude rows without a third observation and count the rows with positions 1 through 10 in both O and P. Missing readings stay blank. For a reproducible citation, keep the CSV and record the sampling dates, sample size, page address and the file version shown on the page.

Translated reading titles include the original title on the article page. An entry in `reading-titles.mjs` applies only to its public post ID and a matching fingerprint of the handle and source title. If either changes, the generator uses the original title until the translation is checked.

### 公开检索、阅读书单和计算实例

[Twitter 高级搜索](https://articles.xdecocoon.com/tools/x-advanced-search/)可以识别原帖与长文链接、原题和译题、署名、账号、短语、排除词和日期。粘贴的链接只按编号在本地检索。生成的站外查询可在打开 X 前核对。分享书单、主题订阅和收藏率比较使用主站公开数据。

[Can people see your bookmarks?](https://articles.xdecocoon.com/en/guides/are-twitter-bookmarks-private/) explains the visibility of a saved list and the meaning of a count. Each article can enter the decline group only once, even if several intervals show a drop. The 478 rows in the five-day CSV are selected public posts.

[Claude Code first project](https://articles.xdecocoon.com/en/guides/how-to-use-claude-code/) uses four rows extracted from that same file. The answer table is calculated from the observations. No model needs to run to verify it. Run `node --test *.test.mjs` before building and checking both editions.

### Reproduce the top 50 overlap

[Compare the two lists](https://articles.xdecocoon.com/en/research/bookmarks-per-1000-views/#compare) or [打开榜单对照](https://articles.xdecocoon.com/research/bookmarks-per-1000-views/#compare). The 935-row December 29 snapshot preserves only row number, bookmarks and views. It comes from the public rates CSV for that date, version `96ade73502bc812434dbad418a26179607d1b1be224fbd56c5484fd4054cf392`. The source will change as articles are added.

Filter both lists on the same minimum view count, rank using raw totals or unrounded ratios with the smaller row number first on ties, and compare the first 50 row numbers. Raising the minimum reduces the number of eligible posts. The copy button preserves all four controls. Only the live sample offers article and reading-list links. Render `rankingChart(csv, lang)` with an SVG renderer at 1600 × 900 for the downloadable figure.
