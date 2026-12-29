// Same first-party client on xdecocoon.com and articles.xdecocoon.com.
// No SDK, full URLs, search strings, account data or article IDs in the payload.
(() => {
  "use strict";
  const host=location.hostname, live=host==="xdecocoon.com"||host==="articles.xdecocoon.com";
  const archive=host==="articles.xdecocoon.com";
  if ((!live && !["localhost","127.0.0.1"].includes(host)) || window.top!==window ||
      /^\/(?:admin|api)(?:\/|$)/.test(location.pathname)) return;
  const base=live?"https://xdecocoon.com":location.origin;
  const path=location.pathname.replace(/^\/en\//,"/");
  const policy=path==="/privacy.html";
  const english=()=>document.documentElement.lang.startsWith("en")||(policy&&location.hash==="#en");
  const t=(cn,en)=>english()?en:cn;
  const excluded=()=>navigator.globalPrivacyControl===true ||
    [navigator.doNotTrack,window.doNotTrack].some(v=>v==="1"||v==="yes");
  function choice(){
    try {
      return (document.cookie.match(/(?:^|;\s*)xde-choice=(yes|no|pending)(?:;|$)/)||[])[1]||"";
    }catch{return ""}
  }
  function prefer(value){
    try{
      const remaining=90*86400-(Math.floor(Date.now()/1000)+28800)%86400;
      document.cookie="xde-choice="+value+"; Max-Age="+remaining+"; Path=/; SameSite=Lax"+
        (live?"; Domain=xdecocoon.com; Secure":"");
    }catch{return false}
    return choice()===value;
  }
  function source(){
    const known={
      "bing.com":"bing","cn.bing.com":"bing","chat.openai.com":"ai","chatgpt.com":"ai",
      "claude.ai":"ai","gemini.google.com":"ai","perplexity.ai":"ai","copilot.microsoft.com":"ai",
      "grok.com":"ai","x.com":"x","mobile.twitter.com":"x","twitter.com":"x","t.co":"x"
    };
    if(document.referrer)try{
      const incoming=new URL(document.referrer).hostname.toLowerCase().replace(/^www\./,"");
      if (/^google\.(?:com|com\.(?:tw|sg|au|hk|br)|co\.(?:jp|uk|in|kr)|[a-z]{2})$/.test(incoming))return "google";
      if (Object.hasOwn(known,incoming)) return known[incoming];
      if(!["accounts.google.com","xdecocoon.com","www.xdecocoon.com","articles.xdecocoon.com",host].includes(incoming))return "referral";
    }catch{}
    const tag=(new URLSearchParams(location.search).get("utm_source")||"").toLowerCase();
    if (["x","twitter"].includes(tag)) return "x";
    if (["chatgpt.com","perplexity.ai"].includes(tag)) return "ai";
    return "direct";
  }
  function entry(){
    if(!archive) return path==="/latest/"?"latest":new URLSearchParams(location.hash.slice(1)).get("view")==="saved"?"library":"home";
    const type=path.split("/")[1];
    return ({articles:"article",guides:"guide",tools:"tool",industries:"industry",
      authors:"author",research:"research",trends:"research"})[type]||"archive";
  }
  const pending=new Set();
  function send(data){
    const request=fetch(base+"/api/visits",{
      method:"POST",headers:{"X-Xde":"1","Content-Type":"application/json"},
      credentials:"include",referrerPolicy:"no-referrer",redirect:"error",
      keepalive:true,body:JSON.stringify(data)
    }).then(response=>response.status===204).catch(()=>false);
    pending.add(request);
    request.then(()=>pending.delete(request));
    return request;
  }
  const visible=()=>document.visibilityState==="visible"&&!document.prerendering;
  const permitted=()=>!policy&&choice()==="yes"&&!excluded();
  const sent=new Set();
  let ready=null,day=-1;
  function start(){
    if(!visible()||!permitted())return;
    const today=Math.floor((Date.now()+28800000)/86400000);
    if(day!==today){day=today;sent.clear();ready=null}
    if(!ready){
      const meta={entry:entry(),channel:source()};
      ready=send({...meta,action:"visit"}).then(ok=>{
        if(!ok) {ready=null;return false}
        return true;
      });
    }
  }
  function event(action){
    if(!permitted()||(!ready&&!visible()))return;
    start();
    if(!ready||sent.has(action))return;
    sent.add(action);
    ready.then(ok=>{
      if(!ok||!permitted()){sent.delete(action);return}
      send({entry:entry(),channel:source(),action}).then(accepted=>{if(!accepted)sent.delete(action)});
    });
  }
  let panel,back,placement;
  function close(){
    placement?.abort();
    placement=null;
    panel?.remove();
    panel=null;
    if(back?.isConnected)back.focus({preventScroll:true});
    back=null;
  }
  let removal=null;
  async function decline(){
    if(removal)return removal;
    const forget=["yes","pending"].includes(choice());
    if(choice()!=="pending")prefer(forget?"pending":"no");
    ready=null;sent.clear();
    if(!forget)return;
    // Wait for in-flight visits to receive their HttpOnly cookie first.
    // A failed request leaves the pending preference for a future retry.
    removal=Promise.all([...pending]).then(()=>send({action:"forget"})).then(ok=>{
      if(ok&&choice()==="pending")prefer("no");
      removal=null;
      return ok;
    });
    return removal;
  }
  function settings(manual=false){
    close();
    const on=choice()==="yes", blocked=excluded();
    panel=document.createElement("aside");
    panel.setAttribute("data-nosnippet","");
    panel.setAttribute("aria-label",t("访问统计设置","Analytics preferences"));
    panel.id="xde-consent";
    const wrap=panel.attachShadow({mode:"open"});
    const style=document.createElement("link");
    style.rel="stylesheet";
    style.href=archive?"/assets/visits.css":"/visits.css";
    const current=panel;
    current.hidden=true;
    function show(){
      if(panel!==current)return;
      if(manual){
        current.hidden=false;
        buttons.querySelector("button")?.focus();
        return;
      }
      // Leave the first screen clear on short phones. No interaction is sent
      // or saved while deciding when the optional prompt fits.
      placement=new AbortController();
      const opts={passive:true,signal:placement.signal};
      function place(){
        const input=document.activeElement;
        const editing=input?.matches("input,textarea,select")||input?.isContentEditable;
        const firstScreen=innerHeight<=680 && scrollY<Math.min(240,innerHeight*.38)
          && scrollY+innerHeight+8<document.documentElement.scrollHeight;
        const hide=!!(editing||firstScreen||innerHeight<300);
        if(current.hidden!==hide)current.hidden=hide;
      }
      // Only viewport changes and keyboard focus affect placement.
      window.addEventListener("resize",place,opts);
      window.addEventListener("scroll",place,opts);
      document.addEventListener("focusin",place,opts);
      document.addEventListener("focusout",()=>queueMicrotask(place),opts);
      place();
    }
    style.addEventListener("load",show);
    style.addEventListener("error",show);
    const body=document.createElement("div"), text=document.createElement("p"), buttons=document.createElement("span");
    const link=document.createElement("a");
    link.href=base+"/privacy.html"+t("#stats","#en");
    link.target="_blank";link.rel="noopener noreferrer";
    link.textContent=t("了解详情","Details");
    const prompt=blocked?t("浏览器已开启隐私保护，本站会跳过回访统计。","Your browser privacy signal disables return analytics."):
      on?t("已允许两站统计回访。关闭将删除这个浏览器的统计记录。","Return analytics are enabled on both sites. Opting out deletes this browser’s analytics records."):
      t("允许主站和文章站用 90 天的 Cookie 统计回访和功能使用吗？不关联登录账号。","Allow a 90-day cookie to measure return visits and feature usage across both sites? We keep this separate from sign-in.");
    text.append(prompt+" ",link);
    const add=(label,fn)=>{
      const b=document.createElement("button");
      b.type="button";b.textContent=label;b.addEventListener("click",fn);buttons.append(b);
    };
    if(choice()==="pending"){
      text.textContent=t("统计已停用，正在等待联网删除旧记录。","Analytics are off. Deletion will retry when online.");
      add(t("重试删除","Retry deletion"),()=>{decline();close()});
      add(t("关闭窗口","Close"),close);
    }else if(!blocked&&!on){
      add(t("不参与","Decline"),()=>{decline();close()});
      add(t("允许统计","Allow"),()=>{if(prefer("yes"))start();close()});
    }else{
      if(on)add(t("关闭并删除","Turn off and delete"),()=>{decline();close()});
      add(t("关闭窗口","Close"),close);
    }
    body.append(text,buttons);wrap.append(style,body);
    document.body.append(panel);
    if(manual)back=document.activeElement;
    wrap.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
  }
  function resume(){
    if(!visible())return;
    const choiceNow=choice();
    if(choiceNow&&panel&&!back)close();
    if(choiceNow==="pending") {decline();return}
    if(choiceNow==="yes"){start();return}
    if(!choiceNow&&!excluded()&&!policy&&!panel&&navigator.cookieEnabled!==false)settings();
  }
  document.addEventListener("click",e=>{
    const node=e.target.closest?.("[data-visit-settings],a[href]");
    if(!node)return;
    if(node.hasAttribute("data-visit-settings")){e.preventDefault();settings(true);return}
    if(!permitted())return;
    const url=new URL(node.href,location.href);
    if(["x.com","twitter.com"].includes(url.hostname)&&/\/(?:status|article)\/\d+/.test(url.pathname))event("original");
    if(node.hasAttribute("data-cite-download"))event("cite");
  },true);
  document.addEventListener("xde-action",e=>{
    if(["search","trend","save","library","surprise","cite"].includes(e.detail))event(e.detail);
  });
  document.addEventListener("visibilitychange",resume);
  document.addEventListener("prerenderingchange",resume);
  window.addEventListener("pageshow",resume);
  window.addEventListener("online",()=>{if(choice()==="pending")decline()});
  resume();
})();
