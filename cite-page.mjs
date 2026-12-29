import {citationRows,identify,readLink,reference} from "./cite.mjs";
import {encodeIndex} from "./finder.mjs";
export const citePath="tools/cite-x-post/";

const sourceUrl=a=>"https://x.com/"+a.handle+"/status/"+a.id;
const loader=(site,rows)=>`<script id="cite-data" type="application/json">${encodeIndex(rows)}</script><script type="module" src="${site}assets/cite.js"></script>`;
const choice=(t,what)=>`<div class="cite-actions" hidden>
  <button type="button" data-copy-ref="${what}">${t("复制引用","Copy citation")}</button>
  ${what==="original"?`<button type="button" data-save-ref="ris">${t("下载 RIS","Download RIS")}</button>
  <button type="button" data-save-ref="json">CSL-JSON</button>`:""}
  <span role="status" aria-live="polite"></span>
</div>`;

export function citeArticle({site,base,t,e,num,sectionLink,post,stamp},a){
  const rows=citationRows([a]), item=identify(rows,readLink(sourceUrl(a)));
  const plain=reference(item,t(false,true));
  const time=stamp(a.sampled)+" UTC+8";
  const url=base+post(a)+"#metrics";
  const snapshot=t(
    `xdeCocoon，《${item.title}》原帖（@${item.by}）于 ${time} 采样，${num(a.bookmarks)} 次收藏，${num(a.views)} 次曝光。${url}`,
    `xdeCocoon. “${item.title}” by @${item.by} on X. Sampled ${time}, ${num(a.bookmarks)} bookmarks and ${num(a.views)} views. ${url}`);
  return `<details id="cite" class="cite-box">
    <summary>${t("引用原文或采样数据","Cite the original or these metrics")}</summary>
    <div class="cite-entry">
      <h2>${t("引用作者的原文","Original X Article")}</h2>
      <p id="cite-original" dir="auto">${e(plain)}</p>
      ${choice(t,"original")}
      <small>${t("使用作者的原题和公开显示名。发布日期按北京时间计算。","Uses the original title and public display name. Dates follow UTC+8.")}</small>
    </div>
    <div class="cite-entry">
      <h2>${t("引用本站记录的数字","Counts sampled by xdeCocoon")}</h2>
      <p id="cite-metrics" dir="auto">${e(snapshot)}</p>
      ${choice(t,"metrics")}
      <small>${t("页面数字每日更新。引用时请保留采样时间和读数。","Counts change daily. Keep the observation time and figures with the link.")}</small>
    </div>
    ${sectionLink(citePath,t("用其他 X 链接生成引用","Cite a different X post"))}
  </details>${loader(site,rows)}`;
}

export function publishCitation({site,base,t,e,num,idName,sectionLink,page,items,hero,crumbFor,post}){
  const label=t("引用 X 原文","Cite an X post");
  const heading=t("如何引用一条 X 帖子或长文？","How to cite a tweet or X Article");
  const title=t("X 帖子与长文引用生成器，导出 RIS 和 CSL-JSON","How to Cite a Tweet or X Article | Free Citation Generator");
  const rows=citationRows(items);
  const intro=t(
    `粘贴原帖链接，生成可复制的引用。本站收录的 ${num(rows.length)} 篇长文可以自动填入作者、原题与日期，其他帖子可手动补全。`,
    `Paste an X or Twitter link to create a reference. Get the author, title and date for ${num(rows.length)} archived articles or enter details for another post.`);
  const sample=items.find(a=>a.id==="2010751592346030461")||items[0];
  const url=sourceUrl(sample), source=identify(rows,readLink(url));
  const tool=`<section class="cite-tool" aria-label="${label}">
    <form id="cite-form" hidden autocomplete="off" novalidate>
      <label for="cite-url">${t("X 原帖或长文链接","X post or article link")}</label>
      <div class="cite-address">
        <input id="cite-url" name="url" type="text" inputmode="url" autocomplete="off" placeholder="https://x.com/…/status/…" maxlength="2048" dir="ltr" autocapitalize="none" spellcheck="false" aria-describedby="cite-message">
        <button type="submit">${t("生成引用","Create citation")}</button>
      </div>
      <div class="cite-intro">
        <button id="cite-example" type="button" data-url="${url}">${t("试用示例","Try an example")}</button>
        <span>${t("在浏览器内处理，粘贴的链接不会上传。","Links are processed in your browser and stay on your device.")}</span>
      </div>
      <p id="cite-message" role="status" aria-live="polite"></p>
      <div id="cite-manual" hidden>
        <label>${t("X 账号","X handle")}<input name="handle" maxlength="16" dir="ltr" placeholder="@username" autocapitalize="none" spellcheck="false"></label>
        <label>${t("显示名（可选）","Display name (optional)")}<input name="author" maxlength="128" dir="auto"></label>
        <label>${t("发布日期","Publication date")}<input type="date" name="day" min="2006-03-21" max="2099-12-31"></label>
        <label>${t("原文标题，短帖可用开头几句","Original title or opening words of the post")}<input name="title" maxlength="400" dir="auto"></label>
        <button type="submit">${t("使用我填写的信息","Use these details")}</button>
      </div>
    </form>
    <noscript><p>${t("启用 JavaScript 可自动生成引用。也可按下方的示例手动填写。","Enable JavaScript to generate a citation or follow the example below.")}</p></noscript>
    <section class="cite-entry" id="cite-output" hidden>
      <h2>${t("原帖引用","Reference to the original")}</h2>
      <p id="cite-original" dir="auto"></p>
      ${choice(t,"original")}
      <nav><a id="cite-verify" rel="noopener noreferrer" target="_blank">${t("去 X 核对原文 ↗","Check the post on X ↗")}</a>
      <a id="cite-reading" hidden>${t("查看摘要和采样数据","See summary and counts")}</a></nav>
    </section>
  </section>`;
  const help=`<article class="cite-help">
    <h2>${t("引用 X 原文需要哪些信息？","What belongs in a reference to an X post?")}</h2>
    <p>${t("写明原作者的公开显示名和账号，保留原文标题、平台 X、发布日期和直达链接。普通短帖没有标题时，可按所需格式取原帖的开头。","Include the author’s display name and handle, the original title, X as the platform, the publication date and a direct link. For an untitled post, use the opening words as your style guide requires.")}</p>
    <div class="cite-example">
      <strong>${t("长文引用示例","Example X Article reference")}</strong>
      <p dir="auto">${e(reference(source,t(false,true)))}</p>
      <nav>${sectionLink(post(sample),t("查看示例长文","See the archived article"))}
      <a href="${url}" rel="noopener noreferrer">${t("核对原帖 ↗","Check the original ↗")}</a></nav>
    </div>
    <h2>${t("什么时候引用 X破茧？","When should I cite xdeCocoon?")}</h2>
    <p>${t("引用观点时请回到作者的原帖。引用本站记录的收藏数或曝光量时，请保留数据来源、实际读数、采样时间与链接。长文详情页有两份单独的引用可供复制。","Cite the original post for the author’s ideas. When using bookmark or view counts from the archive, keep the source, figures, observation time and archive link. Each article page separates the two references.")}</p>
    <h2>${t("如何在 Zotero 里排成 APA 或 MLA 格式？","How do I use APA or MLA in Zotero?")}</h2>
    <p>${t("本页生成的是通用引用。下载 RIS 或 CSL-JSON，在 Zotero 中选择「文件」和「导入」。核对作者名与条目类型，再按学校或期刊要求选择样式。站内日期为北京时间，发布地的日历日期可能不同。","The text here is a general reference. Download RIS or CSL-JSON and choose File → Import in Zotero. Check the author and item type, then apply your required citation style. Archive dates use UTC+8 and may differ from the author’s local date.")}</p>
    <nav><a href="https://www.zotero.org/support/kb/importing_standardized_formats">${t("Zotero 导入指南 ↗","Zotero import guide ↗")}</a>
    <a href="https://style.mla.org/citing-social-media/">${t("MLA 社交媒体引用说明 ↗","MLA guidance on social media ↗")}</a>
    ${sectionLink("tools/x-advanced-search/",t("按作者或日期找原帖","Find a post by author or date"))}
    ${sectionLink("method/",t("核对数据来源","How data is collected"))}</nav>
  </article>`;
  const main=crumbFor(label)+hero(idName+" · "+t("引用工具","Citation tool"),heading,intro)+tool+help+loader(site,rows);
  page(citePath,title+" | "+idName,intro,main,{
    "@type":"WebPage",isAccessibleForFree:true,
    mainEntity:{"@type":"WebApplication","@id":base+citePath+"#cite-form",name:label,
      url:base+citePath,description:intro,isAccessibleForFree:true,operatingSystem:"Web",
      applicationCategory:"ReferenceApplication",inLanguage:t("zh-CN","en")}
  },null,label);
}
