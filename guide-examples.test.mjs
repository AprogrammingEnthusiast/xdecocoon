import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { practiceNote } from "./practice-notes.mjs";
import { readingGuides } from "./guide.mjs";

const relevant = ["codex-skills", "claude-code-subagents", "openclaw-vs-claude-code"];
const archive = "https://archive.example/";
const t = (_, en) => en;
const e = String;
const note = (key, lang = t) => practiceNote(key,{ t:lang, e, base:archive, site:archive });

test("The GitHub download exercise uses the published CSV, including a negative change", () => {
  const raw = readFileSync(new URL("./research/2026-12-29-age.csv", import.meta.url), "utf8");
  const [header, ...rows] = raw.trim().split(/\r?\n/).map(line => line.split(","));
  assert.equal(rows.length, 478);
  for (const language of [t, zh => zh]) {
    const card = note("how-to-use-github", language);
    assert.ok(card, "the file guide needs a worked example");
    const links = card.schema.isBasedOn.map(ref => ref.url);
    assert.ok(links.some(url => /^https:\/\/github\.com\/AprogrammingEnthusiast\/xdecocoon\/blob\/[0-9a-f]{40}\/research\/2026-12-29-age\.csv$/.test(url)));
    assert.ok(links.every(url => card.html.includes('href="' + url + '"')));
    assert.ok(card.html.includes('download href="' + archive + 'data/2026-12-25-to-29-age.csv"'));
    const sample = [...card.html.matchAll(/<th scope="row">(\d+)<\/th><td>([\d,]+)<\/td><td>([\d,]+)<\/td><td>([+−\d,]+)<\/td>/g)];
    assert.ok(sample.length >= 2);
    const signs = new Set();
    for (const [,id,start,end,gain] of sample) {
      const row = rows.find(line => line[0] === id);
      const number = key => Number(row[header.indexOf(key)]);
      const change = number("bookmarks_20261229") - number("bookmarks_20261225");
      assert.equal(start, number("bookmarks_20261225").toLocaleString("en-US"));
      assert.equal(end, number("bookmarks_20261229").toLocaleString("en-US"));
      assert.equal(gain, (change < 0 ? "−" : "+") + Math.abs(change).toLocaleString("en-US"));
      signs.add(Math.sign(change));
    }
    assert.ok(signs.has(-1) && signs.has(1));
  }
});

test("A reader can move between downloading and collaboration without reviving withdrawn X links", () => {
  const id = "2113525221374488901";
  for (const language of [t, zh => zh]) {
    const guideSet = handle => readingGuides(handle ? new Map([[id,{id,handle}]]) : new Map(), language);
    for (const [handle, expected] of [["goan999999",1],["someone_else",0],[null,0]]) {
      const list = guideSet(handle);
      const file = list.find(g => g.slug === "how-to-use-github");
      assert.ok(file, "missing download guide");
      assert.equal(file.sources.filter(x => x.article.id === id).length,expected);
      const git = list.find(g => g.slug === "git-vs-github");
      assert.ok(file.related.some(link => link.path === git.path));
      assert.ok(git.related.some(link => link.path === file.path));
    }
  }
});

test("The two independent practice rounds reproduce the dated CSV counts and changes", () => {
  const raw=readFileSync(new URL("./research/2026-12-29-age.csv",import.meta.url),"utf8");
  const rows=raw.trim().split("\n").slice(1).map(line=>line.split(","));
  for (const lang of [t,zh=>zh]) {
    const exercise=note("learning-by-doing",lang);
    const cells=[...exercise.html.matchAll(/<th scope="row">(\d+)<\/th><td>([\d,]+)<\/td><td>([\d,]+)<\/td>/g)];
    assert.equal(cells.length,4);
    const deltas=cells.map(([,id,x,y],i)=>{
      const row=rows.find(r=>r[0]===id);
      const start=i<2?3:6;
      const a=Number(row[start]), b=Number(row[start+1]);
      assert.equal(x,a.toLocaleString("en-US"));
      assert.equal(y,b.toLocaleString("en-US"));
      return b-a;
    });
    assert.deepEqual(deltas,[-19,1556,-13,0]);
    assert.equal((exercise.html.match(/<details class="answer">/g)||[]).length,2);
    assert.match(exercise.html,/2026-12-25-to-29-age\.csv/);
    assert.ok(exercise.schema.isBasedOn.some(ref=>ref["@type"]==="ScholarlyArticle"));
  }
});

test("Service projection and article links require the same publicly available original", () => {
  const id="2028111088449896826";
  const topic="how-to-make-money-with-claude";
  const xurl=({handle,id})=>"https://x.com/"+handle+"/status/"+id;
  for(const handle of ["ideabrowser","another_writer",null]){
    const map=handle?new Map([[id,{id,handle}]]):new Map();
    const g=readingGuides(map,t).find(x=>x.slug===topic);
    const exercise=practiceNote(topic,{t,e,site:archive,base:archive,sources:g.sources,xurl});
    if(handle!=="ideabrowser"){
      assert.equal(g.sources.length,0);
      assert.ok(!exercise);
      continue;
    }
    assert.equal(exercise.schema.isBasedOn[0].url,xurl(map.get(id)));
    assert.match(exercise.html,/\$120,000 a month/);
    assert.match(exercise.html,/\$100,000/);
  }
});

test("Garry Tan’s harness article only contributes a source when its byline matches", () => {
  const id = "2042925773300908103";
  for (const lang of [t, x => x]) {
    const sources = handle => readingGuides(new Map([[id, {id,handle}]]),lang)
      .find(g=>g.slug==="agent-harness").sources;
    assert.deepEqual(sources("other"),[]);
    assert.equal(sources("GarryTan").length,1);
    assert.match(sources("garrytan")[0].why,/Markdown/);
  }
});

test("A localized guide never credits a different account even when the ID exists", () => {
  for(const [slug,id,handle] of [
    ["learning-by-doing","2094075106096009695","0xHvdes"],
    ["claude-code-best-practices","2080710971228918066","trq212"],
  ]){
    const from=name=>readingGuides(new Map([[id,{id,handle:name}]]),t).find(g=>g.slug===slug);
    assert.equal(from("different").sources.length,0);
    assert.equal(from(handle.toUpperCase()).sources.length,1);
    assert.equal(from(handle).related.length,2);
    const en=note(slug),zh=note(slug,x=>x);
    assert.notEqual(en.html,zh.html);
    for(const version of [en,zh]){
      assert.match(version.html,/<details class="answer"><summary>/);
      assert.match(version.html,/<caption>/);
      for(const ref of version.schema.isBasedOn)
        assert.ok(version.html.includes('href="'+ref.url+'"'));
    }
  }
});

test("Three decision guides use distinct exercises and reference public sources in both editions", () => {
  for (const lang of [t, zh=>zh]) {
    const all = readingGuides(new Map(),lang);
    for (const slug of relevant) {
      assert.ok(all.find(g=>g.slug===slug), slug);
      const example=note(slug,lang);
      assert.ok(example?.html.includes("<caption>"));
      assert.ok(example.schema.isBasedOn.length>0);
      for (const ref of example.schema.isBasedOn)
        assert.ok(example.html.includes('href="'+ref.url+'"'));
      assert.ok(all.some(g=>g.related.some(x=>x.slug===slug)));
    }
  }
});

test("Codex skill uses the published age sample and flags blank inputs", () => {
  const raw=readFileSync(new URL("./research/2026-12-29-age.csv",import.meta.url),"utf8");
  const rows=raw.trim().split("\n").slice(1).map(s=>s.split(","));
  const html=note("codex-skills")?.html||"";
  for(const i of [7,1]){
    const row=rows[i-1];
    assert.ok(html.includes([row[0],row[3],row[7]].join(",")));
    assert.ok(html.includes("+"+Number(row[13]).toLocaleString("en-US")));
  }
  assert.match(html,/\.agents\/skills\/audit-bookmark-changes\/SKILL\.md/);
  assert.match(html,/\$audit-bookmark-changes/);
  assert.match(html,/demo,42,\n/);
  assert.match(html,/missing/i);
});

test("The Claude Code example is a scoped reader and the comparison distinguishes return paths", () => {
  const agent=note("claude-code-subagents")?.html||"";
  assert.match(agent, /tools: Read, Grep, Glob\n/);
  assert.match(agent,/\.claude\/agents\/check-guide-links\.md/);
  assert.match(agent,/#methd/);
  assert.match(agent,/#method/);
  const choice=note("openclaw-vs-claude-code")?.html||"";
  for(const s of ["Gateway","request-17","books.csv","docs.openclaw.ai","code.claude.com"])assert.ok(choice.includes(s),s);
});
