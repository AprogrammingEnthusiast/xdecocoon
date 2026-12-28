import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ageStudy, ageSummary } from "./age-study.mjs";

const read = file => readFileSync(new URL("./research/" + file, import.meta.url), "utf8");
const csv = read("2026-12-29-age.csv");
const panel = read("2026-12-27.csv");

test("The five-day panel retains all 478 original entries, including zeroes and decreases", () => {
  const s = ageStudy(csv, panel);
  assert.equal(s.rows.length, 478);
  assert.equal(s.rows.filter(r => r.age === 90).length, 1);
  assert.equal(s.younger.n + s.older.n, s.rows.length);
  assert.equal(s.younger.n, 255);
  assert.equal(s.younger.up, 158);
  assert.equal(s.younger.median, 5);
  const { n, authors, up, flat, down, median, positive, top, net } = s.older;
  assert.deepEqual([n, authors, up, flat, down, median], [223, 51, 52, 30, 141, -1]);
  assert.deepEqual([positive, top, net, net-top], [13444, 12557, 12478, -79]);
  assert.equal(s.older.share.toFixed(1), "93.4");
  assert.deepEqual(s.older.leaders.map(r => [r.id, r.age, r.net]), [[7,143,7597],[1,350,4960]]);
  assert.deepEqual(s.cutoffs.map(r => [r.days,r.n,r.up,r.share.toFixed(1)]), [
    [60,261,68,"82.5"], [90,223,52,"93.4"], [120,182,39,"94.8"],
  ]);
  assert.deepEqual(s.intervals.map(r=>[r.up, r.positive]), [[53,664],[34,1131],[46,4080],[44,7984]]);
  assert.deepEqual([s.withoutWriters.n,s.withoutWriters.up,s.withoutWriters.net], [202,45,91]);
});

test("The positive sum counts only positive endpoint changes, even when a post dipped first", () => {
  const x = [
    {id:1, author:1, counts:[6,1,5,2,7]},
    {id:2, author:2, counts:[9,7,5,5,6]},
    {id:3, author:1, counts:[0,0,0,0,0]},
  ];
  assert.equal(ageSummary(x).positive, 1);
  assert.equal(ageSummary(x).net, -2);
  assert.equal(ageSummary(x).share, 100);
  assert.equal(ageSummary(x,0,1).share, null);
  assert.equal(ageSummary(x,0,1).positive, 0);
});

test("Incomplete, relabeled or inconsistent study rows do not ship", () => {
  const rows = csv.trim().split("\n");
  assert.throws(()=>ageStudy(rows.slice(0,-1).join("\n"), panel));
  for (const [column,value] of [[0,2],[1,0],[2,-1],[3,0],[7,""],[10,0],[13,12]]) {
    const line = rows[1].split(",");
    line[column] = String(value);
    assert.throws(()=>ageStudy(csv.replace(rows[1],line.join(",")), panel));
  }
  assert.throws(()=>ageStudy(csv, panel.replace("1479764", "1479763")));
});
