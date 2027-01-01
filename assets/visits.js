// Same first-party client on xdecocoon.com and articles.xdecocoon.com.
// No SDK, full URLs, search strings, account data or article IDs in the payload.
(() => {
  "use strict";
  if (document.documentElement.dataset?.localeRedirect === "1") return;
  const host=location.hostname, live=host==="xdecocoon.com"||host==="articles.xdecocoon.com";
  const archive=host==="articles.xdecocoon.com";
  if ((!live && !["localhost","127.0.0.1"].includes(host)) || window.top!==window ||
      /^\/(?:admin|api)(?:\/|$)/.test(location.pathname)) return;
  const base=live?"https://xdecocoon.com":location.origin;
  const path=location.pathname.replace(/^\/(?:en|zh)\//,"/");
  const policy=path==="/privacy.html";
  const english=()=>document.documentElement.lang.startsWith("en")||(policy&&["#en","#analytics"].includes(location.hash));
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
  let archiveArrival=(()=>{
    if(archive||!document.referrer)return false;
    try{return new URL(document.referrer).origin==="https://articles.xdecocoon.com"}catch{return false}
  })();
  const risingEntry=()=>!archive&&(path==="/rising/"||
     (path==="/"&&["hot","growth","reach"].includes(new URLSearchParams(location.hash.slice(1)).get("sort"))));
  function entry(){
    if(!archive&&["/rising/next-day/","/rising/weekly/","/data/","/data/bookmark-concentration/"].includes(path))return "research";
    if(!archive&&path==="/about/")return "other";
    if(!archive&&path.startsWith("/trends/"))return "tracker";
    if(!archive&&path.startsWith("/topics/"))return "topic";
    if(!archive&&path==="/new-articles/")return "published";
    if(risingEntry())return "rising";
    if(!archive&&path.startsWith("/reading-lists/"))return "list";
    if(!archive&&path.startsWith("/tools/"))return "tool";
    if(!archive) return path==="/latest/"?"latest":new URLSearchParams(location.hash.slice(1)).get("view")==="saved"?"library":"home";
    const type=path.split("/")[1];
    return ({articles:"article",guides:"guide",tools:"tool",industries:"industry",
      authors:"author",research:"research",trends:"research"})[type]||"archive";
  }
  const pending=new Set();
  const accountEndpoint=base+"/api/participation";
  const options={credentials:"include",referrerPolicy:"no-referrer",redirect:"error",cache:"no-store"};
  const postOptions={...options,method:"POST",headers:{"X-Xde":"1","Content-Type":"application/json"}};
  async function settingsRequest(options){
    const controller=new AbortController();
    const cancel=setTimeout(()=>controller.abort(),10000);
    try {
      const response=await fetch(accountEndpoint,{...options,signal:controller.signal});
      return {status:response.status,data:response.ok?await response.json():null};
    }finally{clearTimeout(cancel)}
  }
  let state=null,reading=null,version=0,saving=false,paused=false;
  const signed=()=>state?.scope==="account";
  function reset(next){
    state=next;ready=null;sent.clear();
  }
  function changed(){
    version++;reading=null;paused=false;reset(null);close();
    resume();
  }
  function send(data){
    const account=signed()&&data.action!=="forget";
    const intent=state;
    const request=fetch(account?accountEndpoint:base+"/api/visits",{
      ...postOptions,keepalive:true,
      body:JSON.stringify(account?{...data,proof:intent.proof}:data)
    }).then(response=>{
      if(response.status===409&&intent===state)changed();
      return response.status===204;
    }).catch(()=>false);
    if(account)return request;
    pending.add(request);
    request.then(()=>pending.delete(request));
    return request;
  }
  const visible=()=>document.visibilityState==="visible"&&!document.prerendering;
  const allowed=()=>signed()?state.choice:choice();
  const permitted=()=>state&&!policy&&!paused&&!saving&&allowed()==="yes"&&!excluded();
  const sent=new Set();
  let ready=null,day=-1;
  function start(){
    if(!visible()||!permitted())return;
    const today=Math.floor((Date.now()+28800000)/86400000);
    if(day!==today){day=today;sent.clear();ready=null}
    if(!ready){
      const meta={entry:entry(),channel:source()};
      const intent=state;
      ready=send({...meta,action:"visit"}).then(ok=>{
        if(intent!==state)return false;
        if(!ok)ready=null;
        if(ok&&archiveArrival){archiveArrival=false;event("fromArchive")}
        if(ok&&risingEntry())event("rising");
        return ok;
      });
    }
  }
  function event(action){
    if(!permitted()||(!ready&&!visible()))return;
    if(!signed()&&(action==="save"||action==="library"))return;
    start();
    if(!ready||sent.has(action))return;
    sent.add(action);
    const intent=state;
    ready.then(ok=>{
      if(intent!==state)return;
      if(!ok||!permitted()){sent.delete(action);return}
      send({entry:entry(),channel:source(),action}).then(accepted=>{if(!accepted&&state===intent)sent.delete(action)});
    });
  }
  let panel,back,placement;
  const osTheme=window.matchMedia?.("(prefers-color-scheme: dark)");
  const syncTheme=()=>{
    if(!panel)return;
    const theme=document.documentElement.dataset.theme;
    panel.dataset.theme=theme || (policy || document.documentElement.dataset.catalog || !osTheme?.matches ? "light" : "dark");
  };
  osTheme?.addEventListener?.("change",syncTheme);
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
  function settings(manual=false,unavailable=false){
    close();
    const account=signed(),on=allowed()==="yes",blocked=excluded();
    panel=document.createElement("div");
    panel.setAttribute("role","region");
    syncTheme();
    panel.setAttribute("data-nosnippet","");
    const title=account?t("账号使用统计","Account analytics"):t("Cookie 设置","Cookie settings");
    panel.setAttribute("aria-label",title);
    panel.lang=t("zh-CN","en");
    if(manual)panel.dataset.manual="1";
    panel.id="xde-consent";
    const wrap=panel.attachShadow({mode:"open"});
    const style=document.createElement("link");
    style.rel="stylesheet";
    style.href=(archive?"/assets/visits.css":"/visits.css")+"?v=20261229b";
    const current=panel;
    current.hidden=true;
    function show(){
      if(panel!==current)return;
      if(manual){
        current.hidden=false;
        heading.focus({preventScroll:true});
        return;
      }
      // Keep the choice visible until the reader responds. Only get out of
      // the way of an open on-screen keyboard on a small viewport.
      placement=new AbortController();
      const opts={passive:true,signal:placement.signal};
      function place(){
        const input=document.activeElement;
        const editing=input?.matches("input,textarea")||input?.isContentEditable;
        const height=window.visualViewport?.height??innerHeight;
        const hide=!!(editing&&(height<420||height<innerHeight-120));
        if(current.hidden!==hide)current.hidden=hide;
      }
      window.addEventListener("resize",place,opts);
      window.visualViewport?.addEventListener("resize",place,opts);
      document.addEventListener("focusin",place,opts);
      document.addEventListener("focusout",()=>queueMicrotask(place),opts);
      place();
    }
    style.addEventListener("load",show);
    style.addEventListener("error",show);
    const body=document.createElement("div"), text=document.createElement("p"), buttons=document.createElement("span");
    const copy=document.createElement("section"),heading=document.createElement("h2");
    heading.textContent=title;
    heading.tabIndex=-1;
    const link=document.createElement("a");
    link.href=base+"/privacy.html"+t("#stats","#analytics");
    link.target="_blank";link.rel="noopener noreferrer";
    link.textContent=t("隐私政策","Privacy policy");
    const ask=account?
      t("允许 X破茧统计你在不同设备上的访问和功能使用情况，帮助我们改进网站。拒绝不影响收藏。","Help us improve xdeCocoon by allowing usage analytics across your signed-in devices. Your bookmarks work either way."):
      t("我们使用必要的 Cookie 保障网站正常运行。经你同意，我们还会使用统计 Cookie 来改进网站。","We use essential cookies to keep the site working. With your permission, we also use analytics cookies to improve it.");
    const active=account?
      t("账号统计已开启。关闭后将删除此账号在所有设备上的统计记录，不影响收藏。","Account analytics are on. Turning them off deletes analytics across your devices. Your bookmarks stay unchanged."):
      t("已接受统计 Cookie。关闭后将删除此浏览器的访客统计记录。","Analytics cookies are on. Turning them off deletes this browser’s visitor analytics.");
    const prompt=blocked?t("浏览器已开启隐私保护，本站会跳过回访统计。","Your browser privacy signal disables return analytics.")+(on?" "+active:""):on?active:ask;
    if(!unavailable)panel.dataset.scope=state.scope;
    text.append(prompt+" ",link);
    const add=(label,fn,primary=false)=>{
      const b=document.createElement("button");
      if(primary)b.className="primary";
      b.type="button";b.textContent=label;b.addEventListener("click",fn);buttons.append(b);
    };
    async function decide(accept){
      if(saving)return;
      if(!account){
        if(!accept){decline();close();return}
        if(prefer("yes")){start();close()}
        else text.textContent=t("无法保存设置，未开启统计。","Could not save your preference. Analytics are off.");
        return;
      }
      const intent=state;
      saving=true;
      if(!accept)paused=true;
      const busy=value=>buttons.querySelectorAll("button").forEach(b=>b.disabled=value);
      busy(true);
      try {
        const result=await settingsRequest({...postOptions,
          body:JSON.stringify({action:accept?"allow":"decline",proof:intent.proof})});
        if(result.status===409){saving=false;changed();return}
        const next=result.data;
        if(!next)throw Error();
        if(intent!==state||next.scope!=="account"||next.choice!==(accept?"yes":"no"))throw Error();
        saving=false;paused=false;version++;reading=null;
        reset(next);close();
        if(accept)start();
      }catch{
        if(intent===state){
          text.setAttribute("role","alert");
          text.textContent=t("账号设置未保存。请检查网络，重新提交。","Account settings were not saved. Check your connection and retry.");
        }
      }finally{saving=false;busy(false);if(!state)resume()}
    }
    if(unavailable){
      text.textContent=t("暂时无法读取统计设置。","Analytics preferences are unavailable.");
      add(t("重试","Retry"),()=>resume(true));
      add(t("关闭","Close"),close);
    }else if(!account&&choice()==="pending"){
      text.textContent=t("统计已停用，正在等待联网删除旧记录。","Analytics are off. Deletion will retry when online.");
      add(t("重试删除","Retry deletion"),()=>{decline();close()});
      add(t("关闭","Close"),close);
    }else if(!blocked&&!on){
      add(account?t("拒绝","Decline"):t("仅限必要","Necessary only"),()=>decide(false));
      add(account?t("允许","Allow"):t("全部接受","Accept all"),()=>decide(true),true);
    }else{
      if(on)add(t("关闭并删除","Turn off and delete"),()=>decide(false));
      add(t("关闭","Close"),close);
    }
    copy.append(heading,text);
    body.append(copy,buttons);wrap.append(style,body);
    document.body.append(panel);
    if(manual)back=document.activeElement;
    wrap.addEventListener("keydown",e=>{if(e.key==="Escape"&&!saving)close()});
  }
  async function resume(manual=false){
    if(!visible()||saving)return;
    if(choice()==="pending")decline();
    if(!manual&&(excluded()||policy||navigator.cookieEnabled===false))return;
    const seq=version;
    // A cookie-free response for guests. The status check sends no page URL,
    // activity or preference and sets no cookie. Never infer consent on error.
    if(!reading)reading=settingsRequest(options).then(r=>r.data).catch(()=>null);
    const next=await reading;
    if(seq!==version||saving)return;
    reading=null;
    if(!next||!["visitor","account"].includes(next.scope)){
      const showError=manual||!!back;
      reset(null);close();if(showError)settings(true,true);
      return;
    }
    if(state?.scope!==next.scope||state?.proof!==next.proof){
      close();reset(next);paused=false;
    }
    if(manual){settings(true);return}
    if(allowed()&&panel&&!back)close();
    if(allowed()==="yes"){start();return}
    if(!allowed()&&!panel)settings();
  }
  document.addEventListener("click",e=>{
    const node=e.target.closest?.("[data-visit-settings],a[href]");
    if(!node)return;
    if(node.hasAttribute("data-visit-settings")){e.preventDefault();resume(true);return}
    if(!permitted())return;
    const url=new URL(node.href,location.href);
    if(["x.com","twitter.com"].includes(url.hostname)&&/\/(?:status|article)\/\d+/.test(url.pathname))event("original");
    if(node.hasAttribute("data-cite-download"))event("cite");
  },true);
  document.addEventListener("xde-action",e=>{
    if(["search","trend","save","library","surprise","cite","listCopy","rssCopy","countText","rateInput","rising"].includes(e.detail))event(e.detail);
  });
  const languageChange=()=>{
    syncTheme();
    if(panel&&!saving&&panel.lang!==t("zh-CN","en"))settings(!!panel.dataset.manual,!state);
  };
  new MutationObserver(languageChange).observe(document.documentElement,{attributes:true,attributeFilter:["lang","data-theme"]});
  if(policy)window.addEventListener("hashchange",languageChange);
  document.addEventListener("xde-session",changed);
  document.addEventListener("visibilitychange",()=>resume());
  document.addEventListener("prerenderingchange",()=>resume());
  window.addEventListener("pageshow",e=>{if(e.persisted)resume()});
  window.addEventListener("online",()=>resume());
  resume();
})();
