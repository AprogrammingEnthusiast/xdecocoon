# xdeCocoon · X破茧

[中文长文索引](https://articles.xdecocoon.com/) · [English archive](https://articles.xdecocoon.com/en/)

每小时检查公开文章列表，有变化时生成双语行业索引、文章摘要和 X 原文链接。收藏数和曝光量均为页面标明时间的采样读数。作者保留原文和图片权利。

The static archive displays selected X Articles by industry. It includes summaries and links to the original posts. Bookmark and view counts reflect the indicated sample time.

## Build

Run `node build.mjs` with Node.js 22 or newer. Generated HTML and the sitemap are in `_dist/`. GitHub Actions publishes this directory to GitHub Pages. For a custom host, set the repository variables `SITE_URL` (the archive base URL including the subpath) and `APP_URL` (the public web app origin) and run the workflow again. No admin credentials are used.

## Discovery and checks

[实时榜单](https://xdecocoon.com/) · [收录与数据说明](https://articles.xdecocoon.com/method/) · [Sitemap](https://articles.xdecocoon.com/sitemap.xml) · [Citation guide](https://articles.xdecocoon.com/llms.txt)

Listings contain up to 24 articles per page. Authors with at least two public articles get an archive page. This grouping does not change the live collection rules. Each entry links to its original X post and shows the time of the measurement. The archive does not republish full articles.

Run `node verify.mjs` after generation. The hourly workflow skips unchanged snapshots. The live site links only to articles in the published bilingual archive index. The workflow checks internal links, language pairs, structured data and sitemap coverage before deployment. Duplicate titles and descriptions are reported in the workflow summary for review. GitHub Pages serves the archive at the root of articles.xdecocoon.com. Its robots.txt and sitemap.xml cover the article subdomain. Keep the custom domain configured in Pages settings so existing github.io links redirect to their matching pages.
