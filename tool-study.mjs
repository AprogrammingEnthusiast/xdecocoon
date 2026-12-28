import { median } from "./analysis.mjs";

export const toolSlug = "claude-code-vs-codex";
export const toolPath = "guides/" + toolSlug + "/";
export const toolCSV = "data/2026-12-28-tools.csv";

// Apply only to the source title, before translating or adding editorial text.
// Adjacent Chinese characters are word boundaries for these two ASCII names.
export function titleGroup(title) {
  const claude = /(?<![a-z])claude[ -]*code(?![a-z])/i.test(title);
  const codex = /(?<![a-z])codex(?![a-z])/i.test(title);
  return claude ? (codex ? "both" : "claude_code") : codex ? "codex" : null;
}

// Generate once from the archived public snapshot. The saved labels contain
// no post IDs, names or titles, even when a source subsequently disappears.
export function studyLabels(snapshot, baseline) {
  const records = ["row,tool_group,han_title"];
  if (snapshot.date !== baseline.date || snapshot.total !== baseline.total)
    throw Error("Tool study requires the same date and population");
  const authors = new Map(), ids = new Set();
  for (const row of snapshot.rows) {
    const original = baseline.rows[row.index - 1];
    if (!authors.has(row.author)) {
      if (ids.has(original.author)) throw Error("Inconsistent author grouping");
      authors.set(row.author, original.author);
      ids.add(original.author);
    }
    if (row.bookmarks !== original.bookmarks || row.views !== original.views ||
        authors.get(row.author) !== original.author)
      throw Error("Observed row does not match the fixed data");
    const name = titleGroup(row.article.title);
    if (!name) continue;
    const han = Number(/\p{Script=Han}/u.test(row.article.title));
    records.push([row.index, name, han].join(","));
  }
  return records.join("\n") + "\n";
}

export function toolStudy(labels, baseline) {
  const [head, ...lines] = labels.trim().split(/\r?\n/);
  if (head !== "row,tool_group,han_title") throw Error("Unexpected label header");
  let last = 0;
  const rows = lines.map(line => {
    const match = /^([1-9]\d*),(both|codex|claude_code),([01])$/.exec(line);
    if (!match) throw Error("Invalid group or flag");
    const index = Number(match[1]);
    const item = baseline.rows[index - 1];
    if (index <= last || item?.index !== index) throw Error("Invalid or repeated study row");
    last = index;
    return {...item, name: match[2], han: Number(match[3])};
  });
  const groups = ["claude_code", "codex", "both"].map(name => {
    const subset = rows.filter(r => r.name === name);
    if (!subset.length) throw Error("Empty tool group");
    const authors = new Map();
    for (const r of subset) {
      const rates = authors.get(r.author) || [];
      rates.push(r.rate);
      authors.set(r.author, rates);
    }
    const sets = [...authors.values()];
    return {
      name, total: subset.length, han: subset.filter(r => r.han).length,
      authors: authors.size, major: Math.max(...sets.map(a => a.length)),
      bookmarks: median(subset.map(r => r.bookmarks)),
      rate: median(subset.map(r => r.rate)), authorRate: median(sets.map(median)),
    };
  });
  const csv = ["row,tool_group,han_title,author_group,bookmarks,views",
    ...rows.map(r => [r.index, r.name, r.han, r.author, r.bookmarks, r.views].join(",")),
  ].join("\r\n") + "\r\n";
  return { base: baseline.total, date: baseline.date, rows, groups, csv };
}
