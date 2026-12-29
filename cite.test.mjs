import test from "node:test";
import assert from "node:assert/strict";
import {readLink, citationRows, identify, manualSource, reference, ris, csl} from "./cite.mjs";
import {encodeIndex} from "./finder.mjs";

const row={id:"2010751592346030461",articleId:"2010742786430021632",
  handle:"thedankoe",date:"2026-01-13",name:"DAN KOE",title:"How to fix your entire life in 1 day"};
const link="https://x.com/thedankoe/status/"+row.id;
const records=citationRows([row]);

test("Finds original posts by post or article ID without trusting the pasted byline",()=>{
  const inputs=[link+"?s=20&t=sensitive#fragment","mobile.twitter.com/old_name/status/"+row.id,
    "https://twitter.com/i/web/status/"+row.id,"x.com/i/status/"+row.id,
    "https://x.com/i/article/"+row.articleId,"www.x.com/thedankoe/article/"+row.articleId,
    "https://twitter.com/old/statuses/"+row.id+"/photo/1"];
  for(const input of inputs){
    const src=identify(records,readLink(input));
    assert.equal(src.url,link,input);
    assert.equal(src.title,row.title);
    assert.equal(src.day,row.date);
    assert.equal(src.author,row.name);
    assert.equal(src.by,row.handle);
    assert.equal(src.id,"x-"+row.id);
  }
  assert.equal(identify(records,readLink("https://x.com/i/article/"+row.id)),null);
  assert.equal(identify(records,readLink("https://x.com/i/status/"+row.articleId)),null);
});
test("Ambiguous shared article IDs require a link to the original post",()=>{
  const rows=citationRows([row,{...row,id:"12345"}]);
  assert.equal(identify(rows,readLink("x.com/i/article/"+row.articleId)),null);
  assert.equal(identify(rows,readLink(link)).url,link);
});
test("Rejects unrelated, malformed and credentialed URLs instead of guessing",()=>{
  for(const value of ["","https://example.com?q="+link,"https://x.com.evil.invalid/a/status/23",
    "https://x.com@evil.invalid/a/status/5","https://user:pwd@x.com/a/status/23",
    "javascript:alert(1)","https://x.com/../../a/status/123","https://x.com/a",
    "https://x.com/a/status/10evil","https://x.com/a/status/0","https://x.com/a/status/23?x=ok\nbad",
    "https://x.com/i/article/00123","https://t.co/shortlink","x.com:9443/h/status/8","x.com/notme/likes/922"]){
    assert.equal(readLink(value),null,value);
  }
});
test("A non-archived citation requires reader-supplied metadata and never fabricates the X post ID",()=>{
  const info=readLink("https://x.com/i/article/99?ref_src=abc");
  const input={title:"  自己的标题  ",name:"研发团队",handle:"@writer",date:"2024-02-29"};
  assert.equal(manualSource(info,{...input,title:""}),null);
  assert.equal(manualSource(info,{...input,date:"2025-02-29"}),null);
  assert.equal(manualSource(info,{...input,handle:"@not a name"}),null);
  assert.equal(manualSource(info,{...input,date:"0000-00-00"}),null);
  const a=manualSource(info,input);
  assert.equal(a.title,"自己的标题");
  assert.equal(a.url,"https://x.com/i/article/99");
  assert.equal(a.id,"x-article-99");
  const b=manualSource(readLink("twitter.com/user/status/61?t=private"),{...input,name:"",handle:"@user"});
  assert.equal(b.url,"https://x.com/user/status/61");
  assert.equal(b.author,"@user");
  assert.ok(!reference(b,false).includes("@user (@user)"));
});
test("RIS and CSL-JSON keep the real title, UTC+8 publication day, literal display name and source",()=>{
  const a=identify(records,readLink(link));
  for(const en of [true,false]){
    const text=reference(a,en);
    for(const required of [row.title,row.date,row.name,"@"+row.handle,link])assert.ok(text.includes(required));
    assert.doesNotMatch(text,/xdeCocoon|archive|bookmark|摘要/);
  }
  const lines=ris(a).split("\r\n");
  for(const field of ["TY  - ELEC","TI  - "+row.title,"AU  - DAN KOE","T2  - X","DA  - 2026/01/13/","UR  - "+link,"ER  - "])assert.ok(lines.includes(field),field);
  const [v]=csl(a);
  assert.deepEqual(v.author,[{literal:"DAN KOE"}]);
  assert.deepEqual(v.issued,{"date-parts":[[2026,1,13]]});
  assert.equal(v.URL,link);
  assert.equal(v.title,row.title);
  assert.equal(v.type,"webpage");
  assert.equal(v["container-title"],"X");
});
test("Single-line data prevents injected RIS records and script-closing text stays data",()=>{
  const evil={...row,name:"A\r\nTY  - JOUR",title:"</script><img src=x>\u2028ER  - fake"};
  const rows=citationRows([evil]);
  assert.ok(!encodeIndex(rows).includes("<"));
  assert.deepEqual(JSON.parse(encodeIndex(rows)),rows);
  const b=identify(rows,readLink(link));
  assert.equal(ris(b).match(/^TY  -/gm).length,1);
  assert.equal(ris(b).match(/^ER  -/gm).length,1);
});
