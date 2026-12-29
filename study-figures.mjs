// Fixed samples only. The rolling rate on the live page has its own date.
import {agePath} from "./age-study.mjs";
import {toolPath} from "./tool-study.mjs";
import {ratesPath} from "./rates.mjs";

const navy="#10233c", blue="#086fc2", teal="#007c73", orange="#be4c23", secondary="#425b75";
const num=n=>n.toLocaleString("en-US");
const round=n=>Math.round(n*100)/100;
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const txt=(x,y,size,str,fill=navy,weight=500,align="start")=>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${align}" fill="${fill}">${esc(str)}</text>`;
const box=(x,y,w,h,color,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="${rx}"/>`;
const rule=(x1,y1,x2,y2,color="#cbd9e6")=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2"/>`;

function svg({title,date,sub,body,foot,en}){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" lang="${en?"en":"zh-CN"}">
  <title>${esc(title)}</title>
  ${box(0,0,1600,900,"#fcfdff")}
  <g font-family="Inter, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans CJK SC', Arial, sans-serif" style="font-variant-numeric:tabular-nums">
    ${box(76,53,31,9,blue,4)}${box(76,67,18,9,teal,4)}
    ${txt(128,75,29,en?"xdeCocoon    /    Research":"X破茧   xdeCocoon    /    数据研究",navy,740)}
    ${txt(1524,75,28,date+"   ·   UTC+8",secondary,540,"end")}
    ${txt(76,157,56,title,navy,730)}
    ${txt(76,214,32,sub,secondary)}
    ${body}
    ${rule(76,798,1524,798)}
    ${txt(76,854,26,foot,secondary)}
    ${txt(1524,854,26,"articles.xdecocoon.com",blue,660,"end")}
  </g></svg>`;
}

export function ranks(rows){
  const ordered=field=>new Map([...rows].sort((a,b)=>b[field]-a[field]||a.index-b.index)
    .map((item,i)=>[item.index,i+1]));
  const count=ordered("bookmarks"),rate=ordered("rate");
  return rows.map(({index})=>({index,countRank:count.get(index),rateRank:rate.get(index)}));
}

function rankPlot(sample,en,t){
  const pts=ranks(sample.rows), n=sample.total;
  const a=pts.find(r=>r.countRank===1), b=pts.find(r=>r.rateRank===1);
  const strongestRate=Math.min(...pts.filter(r=>r.countRank<=10).map(r=>r.rateRank));
  const strongestCount=Math.min(...pts.filter(r=>r.rateRank<=10).map(r=>r.countRank));
  const x=v=>round(160+(v-1)*807/(n-1)),y=v=>round(315+(v-1)*367/(n-1));
  const ticks=[1,220,440,660,n];
  const grid=ticks.map(v=>rule(x(v),315,x(v),682)+txt(x(v),726,25,v,secondary,520,"middle")+
    rule(160,y(v),967,y(v))+txt(140,y(v)+9,25,v,secondary,520,"end")).join("");
  const dot=r=>{
    const top=r.countRank<=10, other=r.rateRank<=10,marked=top||other;
    return `<circle data-article="${r.index}" cx="${x(r.countRank)}" cy="${y(r.rateRank)}" r="${marked?8:4.6}" fill="${top?blue:other?orange:"#809bb4"}" opacity="${marked?1:0.52}" stroke="${marked?"white":"none"}" stroke-width="1.5"/>`;
  };
  const plot=pts.filter(r=>r.countRank>10&&r.rateRank>10).concat(pts.filter(r=>r.countRank<=10||r.rateRank<=10)).map(dot).join("");
  const body=txt(76,278,26,t("每千次曝光收藏数排名 ↓","Rank by bookmarks per 1,000 views ↓"),navy,620)
    +grid+plot+txt(562,771,27,t("累计收藏排名 →","Rank by total bookmarks →"),navy,620,"middle")
    +box(1040,277,484,459,"#eff5fc",24)
    +box(1082,323,18,18,blue,9)+txt(1117,342,28,t("累计收藏第一名","Most bookmarks"),blue,680)
    +txt(1080,425,68,"#"+a.rateRank,navy,730)
    +txt(1082,470,27,t("按每千次曝光收藏数排名","by bookmarks per 1,000 views"),secondary)
    +rule(1082,508,1482,508)
    +box(1082,549,18,18,orange,9)+txt(1117,568,28,t("每千次曝光收藏数第一名","Highest rate"),orange,680)
    +txt(1080,652,68,"#"+b.countRank,navy,730)
    +txt(1082,698,27,t("按累计收藏排名","by total bookmarks"),secondary);
  const title=t("两份收藏前十榜，没有一篇重合","Two bookmark rankings, no overlap in the top ten");
  const sub=t(`${n} 篇 X 长文，每个点代表一篇。蓝色标记累计收藏前十，橙色标记每千次曝光收藏数前十。`,
    `Each dot is one of ${n} X Articles. Blue marks the top ten by total bookmarks, orange the top ten by rate.`);
  const foot=t("两个坐标都从第一名开始。并列时按固定数据表行号排序。","Ranks start at 1. Fixed CSV row numbers break ties.");
  return {path:ratesPath,key:"x-article-bookmark-rankings-"+sample.date,
    alt:t(`${n} 篇 X 长文的收藏排名散点图。累计收藏第一名按每千次曝光收藏数排第 ${a.rateRank}，后一个榜单的第一名按累计收藏排第 ${b.countRank}。`,
      `Ranks of ${n} X Articles. The most bookmarked post ranked ${a.rateRank} by bookmarks per 1,000 views. The rate leader ranked ${b.countRank} by total bookmarks.`),
    caption:t(`在 ${sample.date} 的样本中，累计收藏前十的文章换算成每千次曝光收藏数，最高排第 ${strongestRate}。反过来，按每千次曝光收藏数排前十的文章，累计收藏最高排第 ${strongestCount}。`,
      `In the ${sample.date} sample, the ten most bookmarked articles ranked no higher than ${strongestRate} by bookmarks per 1,000 views. The top ten by rate ranked no higher than ${strongestCount} by total bookmarks.`),
    svg:svg({title,sub,foot,body,en,date:sample.date})};
}

function agePlot(age,en,t){
  const old=age.older, ages=[["up",old.up,teal,t("净增","Gained")],["flat",old.flat,"#6d829b",t("持平","Unchanged")],
    ["down",old.down,orange,t("净减","Lost")]];
  const excluded=old.leaders.length;
  const remain=old.n-excluded, loss=old.top-old.net;
  const blocks=ages.flatMap(([k,n,color])=>Array.from({length:n},()=>[k,color]));
  const dots=blocks.map(([k,color],i)=>{
    const cx=110+(i%20)*38, cy=285+Math.floor(i/20)*34;
    return `<circle data-change="${k}" cx="${cx}" cy="${cy}" r="12.8" fill="${k==="flat"?"#fcfdff":color}" stroke="${color}" stroke-width="2.5"/>`;
  }).join("");
  const labels=ages.map(([k,n,color,name],i)=>{
    const y=342+126*i;
    return `<circle cx="979" cy="${y-12}" r="13" fill="${k==="flat"?"#fcfdff":color}" stroke="${color}" stroke-width="3"/>`+
      txt(1015,y,30,name,navy,590)+txt(1359,y+3,46,n,color,710,"end")+
      txt(1510,y,29,(100*n/old.n).toFixed(1)+"%",secondary,520,"end")+
      (i<2?rule(961,y+49,1514,y+49):"");
  }).join("");
  const finding=t(`两篇合计净增 ${num(old.top)} 次，其余 ${remain} 篇合计净减 ${num(loss)} 次。`,
    `Two posts gained ${num(old.top)} bookmarks combined. The other ${remain} lost ${num(loss)} in total.`);
  const body=dots+labels+box(76,707,1448,71,"#e5f3f1",15)+txt(107,754,32,finding,navy,630);
  const title=t(`${old.n} 篇旧文中，${old.down} 篇的收藏数减少了`,
      `${old.down} of ${old.n} older X Articles lost bookmarks`);
  const sub=t(`每个点代表一篇发布至少 90 天的长文。整组累计收藏仍然净增 ${num(old.net)} 次。`,
    `Each dot is an article at least 90 days old. The group still gained ${num(old.net)} bookmarks in total.`);
  const foot=t(`选自 ${age.all.n} 篇连续采样的长文，按 12 月 29 日计算文龄。`,`From a fixed set of ${age.all.n} posts. Age measured on Dec 29.`);
  return {path:agePath,key:"x-articles-after-90-days-2026-12-29",
    alt:t(`${old.n} 篇至少发布 90 天的 X 长文中，${old.up} 篇收藏数增加，${old.flat} 篇持平，${old.down} 篇减少。`,
      `Of ${old.n} X Articles at least 90 days old, ${old.up} gained bookmarks, ${old.flat} were unchanged and ${old.down} lost bookmarks.`),
    caption:t("对比 2026 年 12 月 25 日和 29 日的两次采样。","Comparing December 25 and 29, 2026. ")+finding,
    svg:svg({title,sub,foot,body,en,date:"2026-12-25 – 12-29"})};
}

function titlesPlot(tools,en,t){
  const [c,x,both]=tools.groups;
  const series=[["Claude Code",c,blue],["Codex",x,teal]];
  const panel=(left,title,field,max,format)=>{
    const label=txt(left+34,325,32,title,navy,660);
    const bars=series.map(([name,row,c],i)=>{
      const top=409+i*166, v=row[field];
      return txt(left+36,top,30,name,c,620)+txt(left+661,top,39,format(v),navy,710,"end")+
        box(left+36,top+27,625,49,"#dce7f3",7)+box(left+36,top+27,round(625*v/max),49,c,7);
    }).join("");
    return box(left,257,698,454,"#eff5fb",22)+label+bars;
  };
  const body=panel(76,t("累计收藏中位数","Median bookmarks"),"bookmarks",6000,num)
    +panel(826,t("每千次曝光收藏数中位数","Median per 1,000 views"),"rate",8,v=>v.toFixed(2))
    +txt(76,767,29,t(`原题只提 Claude Code 的有 ${c.total} 篇，只提 Codex 的有 ${x.total} 篇。另 ${both.total} 篇同时提及两者，未画入图中。`,
      `Titles mention only Claude Code (n = ${c.total}) or only Codex (n = ${x.total}). ${both.total} naming both are excluded.`),secondary,540);
  const title=t("Claude Code 和 Codex，哪组文章被收藏更多？","Claude Code and Codex in X Article titles");
  const sub=t("按累计收藏比较，Claude Code 组更高。按每千次曝光的收藏数比较，Codex 组更高。",
    "The group with more bookmarks per post had fewer bookmarks per 1,000 views.");
  const foot=t("比较的是收录文章，不能用来衡量工具性能或用户规模。","Selected posts only. This comparison measures reader activity.");
  return {path:toolPath,key:"claude-code-vs-codex-bookmarks-"+tools.date,
    alt:t(`Claude Code 组和 Codex 组的累计收藏中位数分别为 ${num(c.bookmarks)} 和 ${num(x.bookmarks)}，每千次曝光收藏数中位数分别为 ${c.rate.toFixed(2)} 和 ${x.rate.toFixed(2)}。`,
      `Claude Code and Codex posts had median totals of ${num(c.bookmarks)} and ${num(x.bookmarks)} bookmarks and median rates of ${c.rate.toFixed(2)} and ${x.rate.toFixed(2)} per 1,000 views.`),
    caption:t(`在 ${tools.date} 的样本中，${c.total} 篇标题只提 Claude Code，${x.total} 篇只提 Codex。图中排除了同时提及二者的 ${both.total} 篇。两个面板使用不同单位。`,
      `Among posts sampled on ${tools.date}, ${c.total} titles named only Claude Code and ${x.total} only Codex. The graphic excludes ${both.total} naming both. The two panels use different units.`),
    svg:svg({title,sub,foot,body,en,date:tools.date})};
}

export function studyFigures({baseline,age,toolReport},en){
  const t=(zh,eng)=>en?eng:zh;
  return [rankPlot(baseline,en,t),agePlot(age,en,t),titlesPlot(toolReport,en,t)]
    .map(info=>({...info,file:"assets/"+info.key+t("-zh","-en")+".png"}));
}
