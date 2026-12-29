import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { ageStudy } from "./age-study.mjs";
import { toolStudy } from "./tool-study.mjs";
import { fixedRates } from "./rates.mjs";
import { studyFigures, ranks } from "./study-figures.mjs";

const read=file=>readFileSync(new URL(file,import.meta.url));
const content=name=>read("./research/2026-12-"+name+".csv").toString();
const baseline=fixedRates(content("28-rates"));
const age=ageStudy(content("29-age"),content("27"));
const toolReport=toolStudy(content("28-tools"),baseline);
const studies={baseline,age,toolReport};
const digest=x=>createHash("sha256").update(x).digest("hex");

test("A point is one paired record and ties are resolved using fixed CSV row numbers",()=>{
  const records=ranks(baseline.rows);
  const winners=records.filter(p=>p.countRank<=10 || p.rateRank<=10);
  assert.equal(records.length,884);
  assert.equal(winners.length,20);
  assert.equal(winners.find(p=>p.countRank===1).rateRank,800);
  assert.equal(winners.find(p=>p.rateRank===1).countRank,374);
  assert.equal(Math.min(...winners.filter(x=>x.countRank<=10).map(x=>x.rateRank)),303);
  assert.equal(Math.min(...winners.filter(x=>x.rateRank<=10).map(x=>x.countRank)),128);
  assert.deepEqual(ranks([{index:3,rate:2,bookmarks:3},{index:1,rate:2,bookmarks:3}]).map(v=>v.rateRank),[2,1]);
});

test("Chart annotations explain the groups, exclusions and changing denominator",()=>{
  for(const en of [true,false]){
    const charts=studyFigures(studies,en);
    assert.equal(charts.length,3);
    const [rate,older,tools]=charts;
    assert.equal(rate.svg.match(/data-article="/g).length,884);
    assert.ok(rate.alt.includes("884")&&rate.alt.includes("800")&&rate.alt.includes("374"));
    assert.equal(older.svg.match(/data-change="up"/g).length,52);
    assert.equal(older.svg.match(/data-change="flat"/g).length,30);
    assert.equal(older.svg.match(/data-change="down"/g).length,141);
    assert.ok(older.alt.includes("223")&&older.caption.includes("12,557")&&older.caption.includes("79"));
    for(const reading of ["5,072","2,159","6.33","7.20"])assert.ok(tools.alt.includes(reading));
    assert.ok(tools.caption.includes("43")&&tools.caption.includes("16")&&tools.caption.includes("4"));
    for(const plot of charts){
      assert.ok(plot.file.endsWith(en?"-en.png":"-zh.png"));
      assert.match(plot.svg,/^<svg .*width="1600" height="900"/);
      assert.doesNotMatch(plot.svg,/<(?:script|image|foreignObject)\b/i);
    }
  }
});
test("Published PNG dimensions and fingerprints match the source graphics",()=>{
  const manifest=JSON.parse(read("./research/figure-hashes.json"));
  assert.equal(Object.keys(manifest).length,6);
  for(const en of [false,true]){
    for(const plot of studyFigures(studies,en)){
      const data=read("./"+plot.file);
      assert.equal(data.toString("hex",0,8),"89504e470d0a1a0a");
      assert.equal(data.readUInt32BE(16),1600);
      assert.equal(data.readUInt32BE(20),900);
      assert.deepEqual(manifest[plot.file],{source:digest(plot.svg),png:digest(data)});
    }
  }
});
