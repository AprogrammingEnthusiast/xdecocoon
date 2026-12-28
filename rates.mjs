import { dayAt, samples } from "./analysis.mjs";

export const ratesPath = "research/bookmarks-per-1000-views/";
export const ratesCSV = "data/bookmarks-per-1000-views.csv";
export const fixedCSV = "data/2026-12-28-rates.csv";
export const fixedDate = "2026-12-28";

function describe(rows) {
  const sorted = rows.map(r => r.rate).sort((a, b) => a - b);
  // Inclusive linear interpolation, equivalent to PERCENTILE.INC.
  const percentile = (p) => {
    const pos = (rows.length - 1) * p;
    const lo = Math.floor(pos);
    return sorted[lo] + (sorted[Math.ceil(pos)] - sorted[lo]) * (pos - lo);
  };
  const bookmarks = rows.reduce((n, r) => n + r.bookmarks, 0);
  const views = rows.reduce((n, r) => n + r.views, 0);
  if (![bookmarks, views].every(Number.isSafeInteger)) throw Error("Counters out of range");
  return {
    total: rows.length,
    authors: new Set(rows.map(r => r.author)).size,
    bookmarks, views, pooled: 1000 * bookmarks / views,
    low: percentile(0.25), middle: percentile(0.5), high: percentile(0.75),
  };
}

function summarize(rows, date, omitted) {
  const all = describe(rows);
  const byViews = rows.slice().sort((a,b) => b.views - a.views || a.index - b.index);
  const byCount = rows.slice().sort((a,b) => b.bookmarks - a.bookmarks || a.index - b.index);
  const byRate = rows.slice().sort((a,b) => b.rate - a.rate || a.index - b.index);
  const mostSaved = new Set(byCount.slice(0,10).map(r => r.index));
  const grouped = new Map();
  for (const row of rows) {
    for (const tag of new Set(row.article?.tags || [])) {
      const group = grouped.get(tag) || [];
      group.push(row);
      grouped.set(tag, group);
    }
  }
  const groups = [...grouped].filter(([, values]) => values.length >= 10)
    .map(([topic, values]) => ({ topic, ...describe(values) }))
    .filter(g => g.authors >= 3)
    .sort((a,b) => b.total - a.total || a.topic.localeCompare(b.topic, "en"));
  return {
    ...all, date, rows, omitted, groups,
    intersection: rows.length >= 10
      ? byRate.slice(0,10).filter(r => mostSaved.has(r.index)).length
      : null,
    topViewShare: rows.length >= 10
      ? byViews.slice(0,10).reduce((n,r) => n + r.views, 0) / all.views
      : null,
    pooledAfterTop: rows.length > 10 ? describe(byViews.slice(10)).pooled : null,
  };
}

// Never carry a later count back to an earlier refresh.
export function bookmarkRates(items, full) {
  if (!Number.isSafeInteger(full) || full <= 0) return null;
  const date = dayAt(full);
  const unique = new Map(items.map(article => [article.id, article]));
  const rows = [];
  for (const id of [...unique.keys()].sort()) {
    const article = unique.get(id);
    const entry = samples(article).find(v => v[0] === date);
    if (!entry || entry[2] <= 0) continue;
    const [, bookmarks, views] = entry;
    rows.push({
      index: rows.length + 1, article, author: article.handle.toLowerCase(),
      bookmarks, views, rate: 1000 * bookmarks / views,
    });
  }
  return rows.length ? summarize(rows, date, unique.size - rows.length) : null;
}

export function fixedRates(csv) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  if (header !== "row,author_group,bookmarks,views" || !lines.length)
    throw Error("Unexpected fixed table");
  const rows = lines.map((line, i) => {
    const values = line.split(",");
    if (values.length !== 4 || !values.every(s => /^\d+$/.test(s) && Number.isSafeInteger(+s)))
      throw Error("Expected four nonnegative integers");
    const [index, author, bookmarks, views] = values.map(Number);
    if (index !== i + 1 || !author || !views) throw Error("Incomplete observations");
    return { index, author, bookmarks, views, rate: 1000 * bookmarks / views };
  });
  return summarize(rows, fixedDate, 0);
}

// Only absolute URLs for text fields. Keeping the long post ID inside a URL
// prevents a spreadsheet from rounding it to fifteen digits.
export function rateTable(sample, site, topic, xurl) {
  const table = ["row,date_utc8,x_post,bookmarks,views,bookmarks_per_1000_views,topics"];
  for (const row of sample.rows) {
    const topics = [...new Set(row.article.tags)].map(tag => site + topic(tag));
    const links = [xurl(row.article), ...topics];
    if (links.some(s => !/^https:\/\/[^\s",|]+$/.test(s))) throw Error("Expected absolute URLs");
    table.push([row.index, sample.date, links[0], row.bookmarks, row.views,
      row.rate.toFixed(6), topics.join("|")].join(","));
  }
  return table.join("\n") + "\n";
}
