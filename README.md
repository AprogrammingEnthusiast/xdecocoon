# xdeCocoon · X破茧

[中文长文索引](https://aprogrammingenthusiast.github.io/xdecocoon/) · [English archive](https://aprogrammingenthusiast.github.io/xdecocoon/en/)

每天从公开文章列表生成双语行业索引、文章摘要和 X 原文链接。收藏数和曝光量均为页面标明时间的采样读数。作者保留原文和图片权利。

The static archive displays selected X Articles by industry. It includes summaries and links to the original posts. Bookmark and view counts reflect the indicated sample time.

## Build

Run `node build.mjs` with Node.js 22 or newer. Generated HTML and the sitemap are in `_dist/`. GitHub Actions publishes this directory to GitHub Pages. For a custom host, set the repository variables `SITE_URL` (the archive base URL including the subpath) and `APP_URL` (the public web app origin) and run the workflow again. No admin credentials are used.
