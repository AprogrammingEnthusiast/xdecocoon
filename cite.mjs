// Shared by the page builder and browser. Keep post IDs as strings.
const line = value => String(value ?? "").replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, " ").replace(/\s+/gu, " ").trim();
const account = /^\w{1,15}$/;
const validID = /^[1-9]\d{0,23}$/;
function validDay(day) {
  if (!/^20\d\d-\d\d-\d\d$/.test(day)) return false;
  const date = new Date(day+"T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().startsWith(day);
}

export function readLink(value) {
  const input=String(value??"").trim();
  if (input.length>2048 || /[\s\p{Cc}\\]/u.test(input)) return null;
  const path=input.match(/^(?:https?:\/\/)?(?:(?:www|mobile|m)\.)?(?:x|twitter)\.com(\/[^?#]*)(?:[?#].*)?$/i)?.[1];
  if(!path)return null;
  const post=path.match(/^\/(\w{1,15}|i\/web)\/status(?:es)?\/([1-9]\d{0,23})(?:\/(?:photo|video)\/[1-4])?\/?$/i);
  if(post)return {type:"post",key:post[2],handle:/^i(?:\/web)?$/i.test(post[1])?"":post[1]};
  const article=path.match(/^\/(\w{1,15})\/article\/([1-9]\d{0,23})\/?$/i);
  if(article)return {type:"article",key:article[2],handle:/^i$/i.test(article[1])?"":article[1]};
  return null;
}

export function citationRows(items) {
  return items.map(a=>({
    id:a.id, articleId:validID.test(a.articleId)?String(a.articleId):"",
    by:a.handle,author:line(a.name)||"@"+a.handle,day:a.date,title:line(a.title)
  }));
}

function postRecord(row) {
  const {id,by,author,day,title}=row;
  return {id:"x-"+id,by,author,day,title,url:"https://x.com/"+by+"/status/"+id};
}

export function identify(rows,info) {
  if(!info)return null;
  const field=info.type==="article"?"articleId":"id";
  const matches=rows.filter(a=>a[field]===info.key);
  return matches.length===1?postRecord(matches[0]):null;
}

export function manualSource(info,{name,handle,date,title}){
  const by=line(handle).replace(/^@/,"");
  const label=line(title);
  if(!info||!validID.test(info.key)||!account.test(by)||!label||!validDay(date))return null;
  const data={id:info.key,by,author:line(name)||"@"+by,day:date,title:label};
  if(info.type==="article")return {...data,id:"x-article-"+info.key,url:"https://x.com/i/article/"+info.key};
  return postRecord(data);
}

export function reference(item,en) {
  const {author,title,by,day,url}=item;
  const credit=author==="@"+by?author:author+" (@"+by+")";
  return en
    ? credit+". “"+title+"” X, "+day+". "+url
    : credit+"，《"+title+"》，X，"+day+"。"+url;
}

export function ris(item) {
  const {author,title,by,day,url}=item;
  return [["TY","ELEC"],["TI",title],["AU",author],["T2","X"],
    ["PY",day.slice(0,4)],["DA",day.replaceAll("-","/")+"/"],
    ["UR",url],["N1","@"+by],["ER",""]]
    .map(([key,value])=>key+"  - "+line(value)+"\r\n").join("");
}

export function csl(item) {
  return [{
    id:item.id,type:"webpage",title:item.title,author:[{literal:item.author}],
    "container-title":"X",URL:item.url,issued:{"date-parts":[item.day.split("-").map(Number)]},
    note:"@"+item.by
  }];
}

function attach(root){
  const get=id=>root.getElementById(id);
  const en=root.documentElement.lang==="en";
  const t=(cn,english)=>en?english:cn;
  const rows=JSON.parse(get("cite-data").textContent);
  const form=get("cite-form");
  let current=null;
  const record=()=>root.dispatchEvent(new CustomEvent("xde-action",{detail:"cite"}));
  const reply=(button,content)=>{
    button.closest(".cite-actions").querySelector('[role="status"]').textContent=content;
  };
  for(const group of root.querySelectorAll(".cite-actions")){
    group.hidden=false;
    for(const item of group.querySelectorAll("[data-copy-ref]")){
      item.addEventListener("click",async()=>{
        const text=get("cite-"+item.dataset.copyRef);
        try{
          await navigator.clipboard.writeText(text.textContent);
          reply(item,t("已复制","Copied"));
          record();
        }catch{
          const range=root.createRange();
          range.selectNodeContents(text);
          const selection=window.getSelection();
          selection?.removeAllRanges();
          selection?.addRange(range);
          reply(item,t("已选中引用，请手动复制","Reference selected. Copy it manually."));
        }
      });
    }
    for(const item of group.querySelectorAll("[data-save-ref]")){
      item.addEventListener("click",()=>{
        if(!current)return;
        const ext=item.dataset.saveRef, json=ext==="json";
        const file=new Blob([json?JSON.stringify(csl(current),null,2):ris(current)],{
          type:json?"application/json":"application/x-research-info-systems;charset=utf-8"
        });
        const a=root.createElement("a");
        a.download=current.id+"."+ext;
        const uri=a.href=URL.createObjectURL(file);
        root.body.append(a);
        a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(uri),10000);
        reply(item,t("已请求下载","Download requested"));
        record();
      });
    }
  }
  if(!form){
    const row=rows[0];
    current=postRecord(row);
    return;
  }
  const manual=get("cite-manual"),output=get("cite-output"),url=get("cite-url");
  const note=get("cite-message"),input=name=>form.elements.namedItem(name);
  function reset(clear){
    current=null;output.hidden=true;
    note.textContent="";url.removeAttribute("aria-invalid");
    output.querySelector('[role="status"]').textContent="";
    if(clear){
      manual.hidden=true;
      for(const node of manual.querySelectorAll("input"))node.value="";
    }
  }
  function update(){
    reset(false);
    const info=readLink(url.value);
    if(!info){
      manual.hidden=true;
      note.textContent=t("请输入指向具体原帖或长文的 x.com 或 twitter.com 链接。","Enter a direct link to a post or article on x.com or twitter.com.");
      url.setAttribute("aria-invalid","true");
      url.focus();
      return;
    }
    const found=identify(rows,info);
    if(!found&&manual.hidden){
      manual.hidden=false;
      input("handle").value=info.handle?"@"+info.handle:"";
      note.textContent=t("未找到唯一匹配的收录记录。请核对原帖，补齐下面的信息。","No unique match in the archive. Check the original and enter its details.");
      input(info.handle?"title":"handle").focus();
      return;
    }
    if(!found){
      const day=input("day").value;
      const today=new Date(Date.now()+28800000).toISOString().slice(0,10);
      const handle=input("handle").value;
      const name=input("author").value, title=input("title").value;
      if(day>today||day<"2006-03-21"||!input("day").checkValidity() ||
          !(current=manualSource(info,{handle,name,date:day,title}))){
        note.textContent=t("请核对账号、原题或开头文字，以及不晚于今天的发布日期。","Check the handle, title or opening words, and a publication date no later than today.");
        const field=!/^@?\w{1,15}$/.test(handle.trim())?"handle":!title.trim()?"title":"day";
        input(field).focus();
        return;
      }
      note.textContent=t("根据你填写的信息生成，请核对原文。","Created using your details. Verify them against the post.");
    }else{
      current=found;
      manual.hidden=true;
      note.textContent=info.handle&&info.handle.toLowerCase()!==current.by.toLowerCase()
        ?t("链接中的账号与收录记录不同，已按帖子编号匹配。请核对作者。","The handle differs from the archived one. Matched by ID. Please verify the author.")
        :t("已匹配原文，使用原题和北京时间。","Matched an archived article. Original title and UTC+8 date shown.");
    }
    get("cite-original").textContent=reference(current,en);
    get("cite-verify").href=current.url;
    const detail=get("cite-reading");
    detail.hidden=!found;
    if(found){
      const base=new URL("../../articles/",location.href);
      detail.href=new URL(current.id.slice(2)+"/#cite",base).href;
    }else detail.removeAttribute("href");
    output.hidden=false;
    if(output.getBoundingClientRect().bottom>window.innerHeight)
      output.scrollIntoView({block:"nearest"});
  }
  form.addEventListener("submit",e=>{e.preventDefault();update()});
  form.addEventListener("input",e=>reset(e.target===url));
  get("cite-example").addEventListener("click",e=>{
    reset(true);
    url.value=e.currentTarget.dataset.url;
    update();
  });
  form.hidden=false;
}
if(typeof document!=="undefined"&&document.getElementById("cite-data"))attach(document);
