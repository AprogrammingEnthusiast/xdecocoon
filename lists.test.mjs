import {test} from "node:test";
import {strict as assert} from "node:assert";
import {readFileSync} from "node:fs";
import {ageStudy} from "./age-study.mjs";
import {dailyLists} from "./lists.mjs";

const read = name => readFileSync(new URL("./research/"+name,import.meta.url),"utf8");
const {rows} = ageStudy(read("2026-12-29-age.csv"),read("2026-12-27.csv"));

test("Four lists of equal length distinguish new entries from new authors", () => {
  const x = dailyLists(rows);
  assert.deepEqual(x.overlap,[2,1,2,3]);
  for (const [key,posts,writers,first,kept] of [
    ["total",11,10,[10,0,0,1],9],
    ["mix",15,15,[10,1,3,1],6],
    ["gain",18,18,[10,4,2,2],3],
  ]) {
    const s=x[key];
    assert.equal(s.entries,posts);
    assert.equal(s.authors,writers);
    assert.equal(s.stayed,kept);
    assert.deepEqual(s.days.map(d=>d.filter(v=>v.first).length),first);
    for(const day of s.days)assert.equal(new Set(day.map(v=>v.id)).size,10);
  }
  assert.equal(x.gainOnly,14);
  assert.equal(x.otherWriters,14);
  assert.deepEqual(x.mix.days[3].map(v=>v.id),[1,2,3,4,5,12,7,319,69,117]);
  assert.deepEqual(x.gain.days[1].map(v=>v.id),[3,51,12,126,136,56,69,33,319,125]);
  assert.deepEqual(x.gain.days[2].map(v=>v.id),[319,7,12,136,69,169,56,1,126,125]);
  assert.deepEqual(x.gain.days[3].filter(v=>v.first).map(v=>v.id),[117,76]);
  assert.deepEqual(x,dailyLists(rows.toReversed()));
});

test("An entry returning after a gap is a repeat, even if it missed yesterday", () => {
  const a=dailyLists(rows);
  assert.ok(a.gain.days[0].find(v=>v.id===7).first);
  assert.equal(a.gain.days[1].some(v=>v.id===7),false);
  assert.equal(a.gain.days[2].find(v=>v.id===7).first,false);
  assert.equal(a.total.days[3].find(v=>v.id===12).first,true);
});

test("Unrounded integer scores, stable ties, distinct slots and signed changes", () => {
  const sample=[
    {id:3,author:1,counts:[9,8,7,6,5]},
    {id:2,author:2,counts:[5,4,4,5,3]},
    {id:1,author:1,counts:[5,4,4,4,4]},
  ];
  const x=dailyLists(sample,2);
  assert.deepEqual(x.total.days[0].map(v=>v.id),[3,1]);
  assert.deepEqual(x.gain.days[0].map(v=>v.id),[1,2]);
  assert.deepEqual(x.gain.days[3].map(v=>v.id),[1,3]);
  assert.deepEqual(x.mix.days[0].map(v=>v.id),[3,1]);
  assert.equal(x.mix.days[0].length,2);
  assert.throws(()=>dailyLists([...sample,sample[0]],2));
  assert.throws(()=>dailyLists(sample,4));
  assert.throws(()=>dailyLists(sample,1));
  assert.throws(()=>dailyLists([{...sample[0],counts:[9,8,6]},sample[1]],2));
});
