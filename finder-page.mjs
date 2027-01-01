import {indexRows, encodeIndex} from "./finder.mjs";
export const finderPath="tools/x-advanced-search/";

export function publishFinder({t,e,base,site,live,liveHome,page,items,displayTitle,alternate,hero,crumbFor,num,idName,sectionLink}) {
  const rows=indexRows(items,displayTitle,alternate);
  const heading=t("X（Twitter）高级搜索与长文查找","Twitter advanced search for X Articles");
  const title=t("X（Twitter）高级搜索，按日期、作者或链接找长文","Twitter Advanced Search by Date and User");
  const label=t("长文搜索","Article search");
  const count=num(rows.length);
  const intro=t(
    `免登录查找已收录的 ${count} 篇公开长文。粘贴原帖链接，或按作者、日期和关键词筛选。还可复制查询语句，在 X 上继续找。`,
    `Search ${count} public X Articles without an account. Paste a post link or find older posts by date and author. Copy a search query to use on X.`);
  const example=rows.find(row=>row.title.toLowerCase().includes("github")) ?? rows[0];
  const day=example.day;
  const next = new Date(Date.parse(day+"T00:00:00Z")+86400000).toISOString().slice(0,10);
  const query=`from:${example.by} since:${day} until:${next}`;
  const quick=["Claude Code","GitHub"].filter(q=>rows.some(row=>row.title.includes(q)));
  const visible=rows.slice(0,8).map(a=>`<li>
    <div><a href="${base}articles/${a.id}/">${e(a.title)}</a>
    <small>@${e(a.by)} · <time datetime="${a.day}">${a.day}</time></small></div>
    <a class="find-live" href="${liveHome}trends/${a.id}/" aria-label="${t("查看趋势","View history")} · ${e(a.title)}">
      <span>${num(a.saves)} ${t("收藏","bookmarks")}</span>
      <span>${t("查看趋势","View history")} ↗</span>
    </a></li>`).join("");
  const controls=`<div class="finder" id="finder">
  <form id="finder-form" role="search" hidden autocomplete="off" novalidate>
    <div class="find-top">
      <label>${t("标题、作者或链接","Title, author or post link")}
        <input type="search" name="q" maxlength="2048" placeholder="${t("试试「GitHub」或粘贴 X 链接","Try GitHub or paste an X link")}" enterkeyhint="search">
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
      <label>${t("排序方式","Sort by")}<select name="sort"><option value="saves">${t("收藏最多","Most saved")}</option><option value="newest">${t("最新发表","Newest")}</option></select></label>
    </div>
    <div class="find-quick"><span>${t("试试","Try")}</span>${quick.map(q=>`<button type="button" data-keyword="${q}">${q}</button>`).join("")}
      <button type="button" data-by="${e(example.by)}">@${e(example.by)}</button>
      <a href="#operator-help">${t("搜索语法","Search operators")}</a>
      <a href="${live}tools/twitter-search-by-date/">${t("从链接查发帖时间与时区","Find the post date and time zone from a link")} ↗</a>
      <button type="reset">${t("全部清空","Clear all")}</button>
    </div>
    <div class="find-error" id="find-error" role="alert" hidden></div>
  </form>
  <noscript><p>${t("开启 JavaScript 可在当前页面筛选。也可直接浏览下方长文，或使用","Enable JavaScript for local filters. You can browse the articles below or use the")} ${sectionLink("authors/",t("作者索引","author index"))}${t("。",".")}</p></noscript>
  <div id="find-handoff" hidden>
    <div><strong>${t("去 X 搜索","Search on X")}</strong><code dir="ltr" id="find-query"></code>
    <small>${t("仅发送上面的查询。X 的高级搜索需登录，结果可能包括普通帖子。","Only the query above goes to X. Its advanced search requires sign-in and may include regular posts.")}</small></div>
    <button type="button" aria-live="polite" id="copy-query">${t("复制查询","Copy query")}</button>
    <a id="find-away" target="_blank" rel="noopener noreferrer nofollow">${t("在 X 打开 ↗","Open X ↗")}</a>
  </div>
  </div>
  <section class="find-table" id="find-table">
    <h2 id="find-count" tabindex="-1" aria-live="polite" aria-atomic="true">${t(`收录的 ${count} 篇长文`,`${count} articles in the archive`)}</h2>
    <p id="find-scope">${t("站内日期按原帖发表时间（北京时间）计算。收藏筛选和排序只在本站生效。","Dates use the original post’s publication day (UTC+8). Bookmark filters and sorting apply only here.")}</p>
    <p class="find-path">${t("点标题看摘要，点收藏数看主站逐日曲线。","Choose a title for the summary or a bookmark count for its daily history.")} <a data-find-live href="${liveHome}trends/">${t("按净增或收藏率查长文","Find articles by daily gain or bookmark rate")} →</a></p>
    <ol id="find-list" data-base="${base}" data-main="${liveHome}">${visible}</ol>
    <p id="find-empty" hidden>${t("试试删去一个关键词，或扩大日期范围。也可以查看","Try fewer words or a wider date range. You can also browse the")} ${sectionLink("industries/",t("行业索引","industry index"))}${t("。",".")}</p>
    <button id="find-more" type="button" hidden>${t("显示更多","Show more")}</button>
  </section>`;
  const tutorial=`<section class="find-help">
    <h2 id="operator-help">${t("怎样按日期、作者或短语搜索旧帖？","How to search old tweets by date, author or phrase")}</h2>
    <p>${t("把下列表达式填入第一个框，或点示例试用。站内日期按北京时间计算，日期框包含首尾两天。使用 until 时应填写最后一天的次日。","Type a query in the first field, or try a preset. The date fields include both days in UTC+8. In a typed query, until is the first day to leave out.")}</p>
    <dl class="operator-list">${[
      ['"Claude Code" -Codex',t("标题或署名包含完整短语，排除含 Codex 的结果。","Match a phrase in the title or byline and exclude Codex.")],
      ['from:'+example.by,t("只找这位作者。也可以在作者栏填写账号。","Restrict results to one account. The From account field works too.")],
      ['since:'+day+' until:'+next,t("只找这一天发表的长文。","Include only articles published on this date.")],
      ['https://x.com/'+example.by+'/status/'+example.id,t("粘贴 X、Twitter 链接或编号。本站仅在本地按编号查找。","Look up an X or Twitter link or a numeric ID within this archive. Pasted links stay local.")]
    ].map(([value,label])=>`<div><dt><code dir="ltr">${e(value)}</code></dt><dd>${e(label)} <button type="button" hidden data-keyword="${e(value)}">${t("试用","Try it")}</button></dd></div>`).join("")}</dl>
    <h3>${t("在手机上怎样用高级搜索？","How do I use advanced search on mobile?")}</h3>
    <p>${t("填好条件后点「复制查询」，粘贴到 X 搜索框。也可以直接点「在 X 打开」。X 的完整高级搜索需要登录。若找不到刚好跨日的帖子，可把起止日期各向外扩一天。","Set the filters, choose Copy query and paste it into the X search box, or tap Open X. The full advanced search on X requires sign-in. If a post was published near midnight, try one extra day on either side.")}</p>
    <h3>${t("只记得作者和大概时间，怎么找回一篇长文？","Can I search one day without a keyword?")}</h3>
    <p>${t("在作者栏填入账号，起止日期选同一天，就能只看当天的长文。可以留空关键词。比如用以下条件能找到","Enter a handle and choose the same start and end date to see a single day. The keyword is optional. Try this example from the archive.")}</p>
    <p class="find-example"><strong>@${e(example.by)} · ${day}</strong>
      <a href="${base}articles/${example.id}/">${e(example.title)}</a>
      <button hidden id="find-example" data-by="${example.by}" data-day="${day}" type="button">${t("试用这组条件","Try these filters")}</button></p>
    <h3>${t("怎样在 X 上使用同样的条件？","What should I type in X search?")}</h3>
    <p>${t("复制下面的查询，或填好上面的筛选条件后选择「在 X 打开」。","Copy this query into X, or use Open X after filling in the filters above.")}</p>
    <code dir="ltr">${e(query)}</code>
    <p>${t("from 指定账号，since 指定起始日，until 填结束日的下一天。X 的时区和可见范围可能与本站不同。","Use from for the account, since for the first day and until for the day after the last one. X may apply different time zones and visibility rules.")}</p>
    <h3>${t("不用登录能搜到哪些内容？","Can I search Twitter without an account?")}</h3>
    <p>${t("本站只检索已公开收录的 X 原生长文，按标题、译题、署名或账号匹配。多个词用空格分隔，须全部出现。搜索在你的浏览器内完成。本站无法查看私人书签，也不提供全部帖子或全文搜索。","The local search matches titles, translated titles, bylines and handles for selected public X Articles. Separate terms with spaces to require all of them. It runs in your browser. It cannot search private bookmarks, every tweet or full article text.")}</p>
    <nav><a href="https://help.x.com/en/using-x/x-advanced-search">${t("X 官方高级搜索说明 ↗","X advanced search help ↗")}</a>
    <a href="${live}reading-lists/">${t("制作书单或订阅 RSS","Build a reading list or subscribe via RSS")}</a>
    ${sectionLink("guides/are-twitter-bookmarks-private/",t("谁能看到我的 X 书签？","Who can see my bookmarks?"))}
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
