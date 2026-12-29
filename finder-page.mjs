import {indexRows, encodeIndex} from "./finder.mjs";
export const finderPath="tools/x-advanced-search/";

export function publishFinder({t,e,base,site,page,items,displayTitle,alternate,hero,crumbFor,num,idName,sectionLink}) {
  const rows=indexRows(items,displayTitle,alternate);
  const heading=t("X 长文高级搜索","X (Twitter) advanced search for articles");
  const title=t("X（Twitter）高级搜索，按作者和日期找长文","Twitter Advanced Search for X Articles by Date and Author");
  const label=t("长文搜索","Article search");
  const count=num(rows.length);
  const intro=t(
    `免登录搜索 X破茧收录的 ${count} 篇长文。输入中英文标题片段、作者账号或发表日期，按收藏数和时间筛选。`,
    `Find a post by title, author or date across ${count} X Articles in xdeCocoon. Search the archive for free without an X account.`);
  const example=rows.find(row=>row.title.toLowerCase().includes("github")) ?? rows[0];
  const day=example.day;
  const next = new Date(Date.parse(day+"T00:00:00Z")+86400000).toISOString().slice(0,10);
  const query=`from:${example.by} since:${day} until:${next}`;
  const quick=["Claude Code","GitHub"].filter(q=>rows.some(row=>row.title.includes(q)));
  const visible=rows.slice(0,8).map(a=>`<li>
    <div><a href="${base}articles/${a.id}/">${e(a.title)}</a>
    <small>@${e(a.by)} · <time datetime="${a.day}">${a.day}</time></small></div>
    <span>${num(a.saves)} ${t("收藏","bookmarks")}</span></li>`).join("");
  const controls=`<div class="finder" id="finder">
  <form id="finder-form" role="search" hidden autocomplete="off" novalidate>
    <div class="find-top">
      <label>${t("标题关键词","Title keywords")}
        <input type="search" name="q" maxlength="128" placeholder="${t("输入标题中的几个字","Words from the title")}" enterkeyhint="search">
      </label>
      <label>${t("作者账号","From account")}
        <input name="author" placeholder="@username" autocapitalize="none" spellcheck="false" maxlength="64" list="finder-authors" dir="ltr">
      </label>
      <button type="submit">${t("搜索长文","Search articles")}</button>
    </div>
    <datalist id="finder-authors"></datalist>
    <div class="find-filters">
      <label>${t("发表日期从","Published from")}<input type="date" name="start" min="0001-01-01" max="9998-12-31"></label>
      <label>${t("至（含当天）","Through (inclusive)")}<input type="date" name="end" min="0001-01-01" max="9998-12-31"></label>
      <label>${t("最低收藏数","Min. bookmarks")}<input name="min" inputmode="numeric" maxlength="16" placeholder="0"></label>
      <label>${t("排序方式","Sort by")}<select name="sort"><option value="saves">${t("收藏最多","Most bookmarked")}</option><option value="newest">${t("最新发表","Newest first")}</option></select></label>
    </div>
    <div class="find-quick"><span>${t("试试","Try")}</span>${quick.map(q=>`<button type="button" data-keyword="${q}">${q}</button>`).join("")}
      <button type="button" data-by="${e(example.by)}">@${e(example.by)}</button>
      <button type="reset">${t("全部清空","Clear all")}</button>
    </div>
    <div class="find-error" id="find-error" role="alert" hidden></div>
  </form>
  <noscript><p>${t("开启 JavaScript 可在当前页面筛选。也可直接浏览下方长文，或使用","Enable JavaScript for local filters. You can browse the articles below or use the")} ${sectionLink("authors/",t("作者索引","author index"))}${t("。",".")}</p></noscript>
  <div id="find-handoff" hidden>
    <div><strong>${t("去 X 搜索","Search on X")}</strong><code dir="ltr" id="find-query"></code>
    <small>${t("仅发送上面的查询。X 的高级搜索需登录，结果可能包括普通帖子。","Only the query above goes to X. Its advanced search requires sign-in and may include regular posts.")}</small></div>
    <a id="find-away" target="_blank" rel="noopener noreferrer nofollow">${t("在 X 打开 ↗","Open X ↗")}</a>
  </div>
  </div>
  <section class="find-table" id="find-table">
    <h2 id="find-count" tabindex="-1" aria-live="polite" aria-atomic="true">${t(`收录的 ${count} 篇长文`,`${count} articles in the archive`)}</h2>
    <p id="find-scope">${t("站内日期按原帖发表时间（北京时间）计算。收藏筛选和排序只在本站生效。","Dates use the original post’s publication day (UTC+8). Bookmark filters and sorting apply only here.")}</p>
    <ol id="find-list" data-base="${base}">${visible}</ol>
    <p id="find-empty" hidden>${t("试试删去一个关键词，或扩大日期范围。也可以查看","Try fewer words or a wider date range. You can also browse the")} ${sectionLink("industries/",t("行业索引","industry index"))}${t("。",".")}</p>
    <button id="find-more" type="button" hidden>${t("显示更多","Show more")}</button>
  </section>`;
  const tutorial=`<section class="find-help">
    <h2>${t("只记得作者和大概时间，怎么找回一篇长文？","How do I find an old post by author and date?")}</h2>
    <p>${t("在作者栏填入账号，起止日期选同一天，就能只看当天的长文。可以留空关键词。比如用以下条件能找到","Enter a handle and choose the same start and end date to see a single day. The keyword is optional. Try this example from the archive.")}</p>
    <p class="find-example"><strong>@${e(example.by)} · ${day}</strong>
      <a href="${base}articles/${example.id}/">${e(example.title)}</a>
      <button hidden id="find-example" data-by="${example.by}" data-day="${day}" type="button">${t("试用这组条件","Try these filters")}</button></p>
    <h3>${t("怎样在 X 上使用同样的条件？","What should I type in X search?")}</h3>
    <p>${t("复制下面的查询，或填好上面的筛选条件后选择「在 X 打开」。","Copy this query into X, or use Open X after filling in the filters above.")}</p>
    <code dir="ltr">${e(query)}</code>
    <p>${t("from 指定账号，since 指定起始日，until 填结束日的下一天。X 的时区和可见范围可能与本站不同。","Use from for the account, since for the first day and until for the day after the last one. X may apply different time zones and visibility rules.")}</p>
    <h3>${t("不用登录能搜到哪些内容？","Can I search Twitter without an account?")}</h3>
    <p>${t("本站只检索已公开收录的 X 原生长文，按标题、译题和账号匹配。多个词用空格分隔，须全部出现。搜索在你的浏览器内完成。本站无法查看私人书签，也不提供全部帖子或全文搜索。","The local search matches titles, translated titles and handles for selected public X Articles. Separate terms with spaces to require all of them. It runs in your browser. It cannot search private bookmarks, every tweet or full article text.")}</p>
    <nav><a href="https://help.x.com/en/using-x/x-advanced-search">${t("X 官方高级搜索说明 ↗","X advanced search help ↗")}</a>
    ${sectionLink("guides/find-x-articles/",t("怎样发现更多作者","Discover more writers"))}
    ${sectionLink("method/",t("收录方法","Selection methodology"))}</nav>
  </section>`;
  const body=crumbFor(label)+hero(idName+" · "+t("查找原帖","Find a post"),heading,intro)+controls+tutorial+
    `<script id="finder-data" type="application/json">${encodeIndex(rows)}</script><script type="module" src="${site}assets/find-articles.js"></script>`;
  page(finderPath,title+" | "+idName,intro,body,{
    "@type":"WebPage",isAccessibleForFree:true,
    mainEntity:{"@type":"WebApplication","@id":base+finderPath+"#search",
      name:heading,url:base+finderPath,description:intro,isAccessibleForFree:true,
      operatingSystem:"Web",applicationCategory:"ReferenceApplication",inLanguage:t("zh-CN","en")},
  },null,label);
}
