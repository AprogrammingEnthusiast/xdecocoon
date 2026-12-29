// One-off rendering of the fixed study graphics. The Pages build needs
// neither a browser nor Playwright. Pass a browser executable as argument 1.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { ageStudy } from "./age-study.mjs";
import { toolStudy } from "./tool-study.mjs";
import { fixedRates } from "./rates.mjs";
import { studyFigures } from "./study-figures.mjs";

const {chromium}=await import(process.argv[3]?pathToFileURL(resolve(process.argv[3])).href:"playwright-core");
const read=key=>readFileSync(new URL("research/2026-12-"+key+".csv",import.meta.url),"utf8");
const baseline=fixedRates(read("28-rates"));
const studies={baseline,age:ageStudy(read("29-age"),read("27")),toolReport:toolStudy(read("28-tools"),baseline)};
const browser=await chromium.launch({headless:true,executablePath:process.argv[2],
  args:["--disable-background-networking","--disable-sync","--no-first-run"]});
const sha=data=>createHash("sha256").update(data).digest("hex");
const result=[], hashes={};
try{
  const page=await browser.newPage({viewport:{width:1600,height:900},deviceScaleFactor:1});
  await page.route("**/*",r=>r.abort());
  for(const en of [true,false]){
    for(const plot of studyFigures(studies,en)){
      await page.setContent('<!doctype html><meta charset="utf-8"><style>body{margin:0}svg{display:block}</style>'+plot.svg);
      await page.evaluate(()=>document.fonts.ready);
      const errors=await page.evaluate(()=>{
        const texts=[...document.querySelectorAll("text")].map(el=>({label:el.textContent,box:el.getBoundingClientRect()}));
        const issues=[];
        for(const [i,{label,box:a}] of texts.entries()){
          if(a.left<25||a.right>1575||a.top<15||a.bottom>885)issues.push("Boundary "+label);
          for(const {box:b,label:name} of texts.slice(0,i)){
            if(a.left<b.right && a.top<b.bottom && a.right>b.left && a.bottom>b.top)issues.push("Overlap "+label+" / "+name);
          }
        }
        return issues;
      });
      if(errors.length)throw Error(plot.file+" "+errors.join(" | "));
      const image=await page.screenshot({type:"png"});
      hashes[plot.file]={source:sha(plot.svg),png:sha(image)};
      result.push([plot.file,image]);
    }
  }
  for(const [file,data] of result){
    writeFileSync(new URL(file,import.meta.url),data);
    console.log(file,data.length);
  }
  writeFileSync(new URL("./research/figure-hashes.json",import.meta.url),JSON.stringify(hashes,null,2)+"\n");
}finally{await browser.close()}
