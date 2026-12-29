// Shared by the static build and the optional, local-only search in readers' browsers.
const account = /^[A-Za-z0-9_]{1,15}$/;
const normalize = text => text.normalize("NFKC").toLowerCase().trim().replace(/\s+/gu," ");
const validDay = day => {
  if (!/^\d{4}-\d\d-\d\d$/.test(day) || day < "0001-01-01" || day > "9998-12-31") return false;
  const date = new Date(day+"T00:00:00Z");
  return Number.isFinite(+date) && date.toISOString().slice(0,10)===day;
};

export function indexRows(items, heading, alternate = a=>a.title) {
  return items.map(a => {
    if (!/^\d{1,24}$/.test(a.id) || !account.test(a.handle) || !validDay(a.date) ||
        !Number.isSafeInteger(a.bookmarks) || a.bookmarks<0)
      throw Error("Invalid public search record");
    const title = heading(a), other = alternate(a);
    // Only public titles, author handle, publication date and bookmark count.
    return {id:a.id, by:a.handle, day:a.date, title, saves:a.bookmarks,
      ...(title===a.title ? {} : {original:a.title}),
      ...(other!==title && other!==a.title ? {other} : {})};
  });
}

export function encodeIndex(value) {
  return JSON.stringify(value).replace(/[<>&\u2028\u2029]/gu, c =>
    "\\u" + c.charCodeAt(0).toString(16).padStart(4,"0"));
}

export function prepare({q="", author="", start="", end="", min="", sort=""}={}) {
  q=q.trim().replace(/\s+/gu," ");
  author=author.trim();
  if (author && !/^@?[A-Za-z0-9_]{1,15}$/.test(author)) return {error:"author"};
  author=author.replace(/^@/,"");
  if ((start&&!validDay(start))||(end&&!validDay(end))) return {error:"date"};
  if (start && end && start>end) return {error:"range"};
  if (min!=="" && (!/^\d+$/.test(min) || !Number.isSafeInteger(Number(min)))) return {error:"min"};
  const terms = normalize(q).split(" ").filter(Boolean);
  // A date on the form is inclusive. The X query uses an exclusive upper boundary.
  const until=end ? new Date(Date.parse(end+"T00:00:00Z")+86400000).toISOString().slice(0,10) : "";
  const request = [q, author && "from:"+author, start && "since:"+start, until && "until:"+until]
    .filter(Boolean).join(" ");
  const remote=request ? "https://x.com/search?q="+encodeURIComponent(request)+"&src=typed_query" : "";
  return {terms, author:author.toLowerCase(), start, end, min:Number(min), sort, request, remote};
}

export function find(rows, filters) {
  if (filters.error) return [];
  const {terms,author,start,end,min,sort}=filters;
  const matches=rows.filter(row=>{
    if ((author && row.by.toLowerCase()!==author)||(start&&row.day<start)||(end&&row.day>end)||row.saves<min) return false;
    if (!terms.length) return true;
    const text=normalize([row.title,row.original || "",row.other || "","@"+row.by].join(" "));
    return terms.every(term=>text.includes(term));
  });
  // The publication feed already resolves bookmark ties deterministically.
  if (sort==="newest") matches.sort((a,b)=>b.day.localeCompare(a.day));
  return matches;
}

function enableFinder() {
  const el = id => document.getElementById(id);
  const form = el("finder-form");
  const rows = JSON.parse(el("finder-data").textContent);
  const english = document.documentElement.lang==="en";
  const t=(cn,en)=>english?en:cn;
  const list=el("find-list"), count=el("find-count"), more=el("find-more");
  const alert=el("find-error"), away=el("find-away"), handoff=el("find-handoff");
  const messages = {
    author:t("请填一个账号，例如 @username。","Enter one account, such as @username."),
    date:t("请检查日期，使用完整的年、月、日。","Enter a valid day, month and year."),
    range:t("结束日期应在开始日期当天或之后。","The end date cannot be earlier than the start date."),
    min:t("最低收藏数请填非负整数。","Use a whole number of bookmarks, zero or more."),
  };
  const num = n=>n.toLocaleString("en-US");
  const make=(tag, value)=>{
    const node=document.createElement(tag);
    node.textContent=value;
    return node;
  };
  const handles=[...new Set(rows.map(row=>row.by))].sort((a,b)=>a.localeCompare(b));
  for(const handle of handles) el("finder-authors").append(new Option("@"+handle,"@"+handle));
  let hits=[], shown=0;
  function appendPage(focus=false) {
    const chunk=hits.slice(shown,shown+8);
    let first;
    for(const row of chunk){
      const li=document.createElement("li"), box=document.createElement("div");
      const article=make("a",row.title);
      article.href=list.dataset.base+"articles/"+row.id+"/";
      first??=article;
      const by=make("small","@"+row.by+" · ");
      const day=make("time",row.day);
      day.dateTime=row.day;
      by.append(day);
      box.append(article,by);
      li.append(box,make("span",num(row.saves)+t(" 收藏",row.saves===1?" bookmark":" bookmarks")));
      list.append(li);
    }
    shown+=chunk.length;
    more.hidden=shown>=hits.length;
    if (focus) first?.focus();
  }
  function update(){
    const conditions=prepare(Object.fromEntries(new FormData(form)));
    if (form.elements.start.validity.badInput || form.elements.end.validity.badInput)
      conditions.error="date";
    const error=conditions.error;
    alert.hidden=!error;
    alert.textContent=messages[error]||"";
    for(const field of ["author","min","start","end"]) {
      const invalid=field===error||(["start","end"].includes(field)&&["date","range"].includes(error));
      form.elements[field].setAttribute("aria-invalid",String(invalid));
    }
    handoff.hidden=!!error||!conditions.remote;
    away.removeAttribute("href");
    el("find-query").textContent=handoff.hidden?"":conditions.request;
    if(!handoff.hidden) away.href=conditions.remote;
    hits=find(rows,conditions);
    if(!error && (conditions.terms.length||conditions.author||conditions.start||conditions.end||conditions.min))
      document.dispatchEvent(new CustomEvent("xde-action",{detail:"search"}));
    count.textContent=error?t("请检查搜索条件","Check the filters"):
      t("找到 "+num(hits.length)+" 篇长文",num(hits.length)+(hits.length===1?" article":" articles"));
    el("find-empty").hidden=!!error||hits.length>0;
    shown=0;
    list.replaceChildren();
    appendPage();
  }
  let timer;
  const flush=()=>{
    clearTimeout(timer);
    update();
  };
  form.addEventListener("input",()=>{
    // Never leave an older external destination available while typing.
    away.removeAttribute("href");
    handoff.hidden=true;
    clearTimeout(timer);
    timer=setTimeout(update,120);
  });
  form.addEventListener("change",flush);
  form.addEventListener("submit",event=>{
    event.preventDefault();
    flush();
    (form.querySelector('[aria-invalid="true"]')||count).focus();
  });
  // A real reset button can run a microtask before native controls clear.
  // Set all fields together so the list and the X link match immediately.
  form.addEventListener("reset",event=>{
    event.preventDefault();
    for (const input of form.querySelectorAll("input")) input.value="";
    form.elements.sort.selectedIndex=0;
    flush();
  });
  function example(button){
    form.reset();
    const fields=form.elements;
    fields.q.value=button.dataset.keyword||"";
    fields.author.value=button.dataset.by?"@"+button.dataset.by:"";
    fields.start.value=fields.end.value=button.dataset.day||"";
    flush();
    if(button.id==="find-example") fields.author.focus();
  }
  for (const button of document.querySelectorAll("[data-keyword],button[data-by]"))
    button.addEventListener("click",()=>example(button));
  more.addEventListener("click",()=>appendPage(true));
  flush();
  form.hidden=false;
  el("find-example").hidden=false;
}

if (typeof document!=="undefined" && document.getElementById("finder-form")) enableFinder();
