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
