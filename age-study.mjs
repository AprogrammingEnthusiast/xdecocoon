import { median } from "./analysis.mjs";

export const agePath = "research/do-older-x-articles-gain-bookmarks/";
export const ageCSV = "data/2026-12-25-to-29-age.csv";
const columns = [
  "entry", "author_group", "age_days_20261229",
  ...["bookmarks", "views"].flatMap(key => [25,26,27,28,29].map(day => key + "_202612" + day)),
  "net_bookmarks",
];

export function ageSummary(rows, first = 0, last = 4) {
  const sorted = rows.map(r => ({ ...r, net: r.counts[last] - r.counts[first] }))
    .sort((a,b) => b.net - a.net || a.id - b.id);
  const gains = sorted.filter(r => r.net > 0);
  const leaders = gains.slice(0,2);
  const sum = group => group.reduce((total,r) => total + r.net, 0);
  const top = sum(leaders);
  const positive = sum(gains);
  const net = sum(sorted);
  if (![positive, top, net].every(Number.isSafeInteger)) throw Error("Study counts out of range");
  return {
    n: rows.length, authors: new Set(rows.map(r=>r.author)).size,
    up: gains.length, flat: sorted.filter(r=>r.net===0).length,
    down: sorted.filter(r=>r.net<0).length,
    median: median(sorted.map(r=>r.net)),
    net, positive, top, leaders, share: positive ? 100 * top / positive : null,
  };
}

// The fixed sample keeps the December 25–27 row numbers. Check the original
// six counters, then use the same row for all comparisons and age cutoffs.
export function ageStudy(csv, earlier) {
  const [head,...lines] = csv.trim().split(/\r?\n/);
  const panel = earlier.trim().split(/\r?\n/).slice(1);
  if (head !== columns.join(",") || panel.length !== 478 || lines.length !== panel.length)
    throw Error("Incorrect five-day study sample or header");
  const authors = new Set();
  const rows = lines.map((line,i) => {
    const parts = line.split(",");
    const values = parts.map(Number);
    const [id,author,age] = values;
    const counts = values.slice(3,8);
    const views = values.slice(8,13);
    const old = panel[i].split(",").slice(0,7);
    const ref = [id,...counts.slice(0,3),...views.slice(0,3)].join(",");
    if (id !== i+1 || parts.length !== columns.length || ref !== old.join(",") ||
        !values.every((v,k)=>Number.isSafeInteger(v) && String(v)===parts[k] && (k===13 || v>=0)) ||
        author < 1 || author > authors.size+1 || age < 4 ||
        counts[4]-counts[0] !== values[13]) throw Error("Invalid five-day observation " + (i+1));
    authors.add(author);
    return { id,author,age,counts,views };
  });
  const old = rows.filter(r=>r.age>=90);
  const older = ageSummary(old);
  const leadingAuthors = new Set(older.leaders.map(r=>r.author));
  return {
    rows, older, all: ageSummary(rows),
    younger: ageSummary(rows.filter(r=>r.age<90)),
    withoutWriters: ageSummary(old.filter(r=>!leadingAuthors.has(r.author))),
    cutoffs: [60,90,120].map(days=>({days,...ageSummary(rows.filter(r=>r.age>=days))})),
    intervals: [0,1,2,3].map(i=>ageSummary(old,i,i+1)),
  };
}
