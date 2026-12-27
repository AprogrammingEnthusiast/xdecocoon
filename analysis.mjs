// This module operates only on public archive input. Snapshot dates are
// Beijing calendar days, not fixed-length intervals between observations.
const validCount = (n) => Number.isSafeInteger(n) && n >= 0;
export function dayAt(epoch) {
  return new Date(epoch * 1000 + 8 * 3600 * 1000).toISOString().slice(0, 10);
}
export function previousDay(day) {
  if (!/^\d{4}-\d\d-\d\d$/.test(day)) return null;
  const end = Date.parse(day + "T00:00:00Z");
  return Number.isFinite(end) &&
    new Date(end).toISOString().slice(0, 10) === day
    ? new Date(end - 86400000).toISOString().slice(0, 10)
    : null;
}
export function median(numbers) {
  const values = numbers.filter(Number.isFinite).sort((a, b) => a - b);
  const i = Math.floor(values.length / 2);
  return values.length ? (values[i] + values[values.length - 1 - i]) / 2 : null;
}
export function samples(article) {
  const latest = dayAt(article.sampled);
  const byDay = new Map();
  for (const row of article.mini ?? []) {
    if (!Array.isArray(row)) continue;
    const [day, b, v] = row;
    if (!previousDay(day) || day > latest || !validCount(b) || !validCount(v))
      continue;
    if (day === latest && (b !== article.bookmarks || v !== article.views))
      continue;
    byDay.set(day, [day, b, v]);
  }
  return [...byDay.values()].sort((a, b) => a[0].localeCompare(b[0]));
}
export function compare(rows) {
  if (!rows.length) return null;
  const ids = new Set();
  const all = rows.map(({ id, values, article }) => {
    if (!id || ids.has(id) || values.length !== 4 || !values.every(validCount))
      throw Error(
        "A comparison needs distinct entries with four nonnegative counts",
      );
    ids.add(id);
    const [before, after, viewsBefore, viewsAfter] = values;
    return {
      id,
      article,
      before,
      after,
      viewsBefore,
      viewsAfter,
      delta: after - before,
    };
  });
  const overall = (a, b) => b.after - a.after || (a.id < b.id ? -1 : 1);
  const cumulative = all.slice().sort(overall);
  const change = all.slice().sort((a, b) => b.delta - a.delta || overall(a, b));
  const rising = change.filter((a) => a.delta > 0);
  const top = change.slice(0, 10);
  const cohort = new Set(cumulative.slice(0, 10));
  return {
    total: all.length,
    change,
    cumulative,
    top,
    rising: rising.length,
    flat: change.filter((a) => a.delta === 0).length,
    falling: change.filter((a) => a.delta < 0).length,
    positiveSum: rising.reduce((n, a) => n + a.delta, 0),
    median: median(change.map((a) => a.delta)),
    intersection:
      all.length >= 10 ? top.filter((a) => cohort.has(a)).length : null,
  };
}
// Entry numbers are stable across both datasets. The follow-up never fills
// missing rows from the rolling feed or changes the first study's sample.
export function followUp(csv, study) {
  const [fields, ...lines] = csv.trim().split(/\r?\n/);
  const columns = fields.split(",");
  if (
    fields !==
      "entry,bookmarks_20261225,bookmarks_20261226,bookmarks_20261227,views_20261225,views_20261226,views_20261227,seconds_26_to_27" ||
    lines.length !== study.pairs.length
  )
    throw Error("Unexpected follow-up data");
  const seconds = [];
  const rows = lines.map((line, i) => {
    const [entry, a, b, c, d, e, f, elapsed] = line.split(",").map(Number);
    if (
      !/^\d+(,\d+){7}$/.test(line) ||
      entry !== i + 1 ||
      ![a, b, d, e].every((n, j) => n === study.pairs[i][j]) ||
      !validCount(elapsed) ||
      !elapsed
    )
      throw Error("Follow-up does not match original entry " + (i + 1));
    seconds.push(elapsed);
    return { id: String(entry), values: [b, c, e, f] };
  });
  const earlier = compare(
    study.pairs.map((values, i) => ({ id: String(i + 1), values })),
  );
  const later = compare(rows);
  const entrants = (a, b) => {
    const ids = new Set(a.slice(0, 10).map((r) => r.id));
    return b.slice(0, 10).filter((r) => !ids.has(r.id));
  };
  const newLeaders = entrants(earlier.top, later.top);
  return {
    columns,
    later,
    newLeaders,
    totalRetained: later.top.length - entrants(earlier.cumulative, later.cumulative).length,
    gainRetained: later.top.length - newLeaders.length,
    minSeconds: Math.min(...seconds),
    maxSeconds: Math.max(...seconds),
  };
}

export function daily(items, full) {
  const completed = Number.isSafeInteger(full) && full > 0 ? dayAt(full) : null;
  const byDay = new Map();
  for (const article of items) {
    const valid = samples(article);
    for (let i = 1; i < valid.length; i++) {
      const [to, b, v] = valid[i],
        [from, b0, v0] = valid[i - 1];
      if (previousDay(to) !== from || (completed && to > completed)) continue;
      if (!byDay.has(to)) byDay.set(to, []);
      byDay.get(to).push({ id: article.id, article, values: [b0, b, v0, v] });
    }
  }
  const to = [...byDay.keys()].sort().at(-1);
  if (!to) return null;
  return {
    ...compare(byDay.get(to)),
    to,
    from: previousDay(to),
    complete: !!completed,
  };
}
// Reuse daily()'s validated pairs and sort order. This avoids assigning
// missing observations a zero or comparing different days across topics.
export function topicChanges(report) {
  const summaries = new Map();
  if (!report?.complete) return summaries;
  for (const row of report.change) {
    for (const tag of new Set(row.article.tags)) {
      if (!summaries.has(tag))
        summaries.set(tag, { total: 0, rising: 0, leader: null, ties: 0 });
      const group = summaries.get(tag);
      group.total++;
      if (row.delta <= 0) continue;
      group.rising++;
      group.leader ??= row;
      if (row.delta === group.leader.delta) group.ties++;
    }
  }
  for (const [tag, group] of summaries)
    if (group.total < 2) summaries.delete(tag);
  return summaries;
}

export function groupStats(rows) {
  const authors = new Set(),
    dates = [];
  let newest = rows[0];
  for (const a of rows) {
    authors.add(a.handle.toLowerCase());
    if (a.created > newest.created) newest = a;
    dates.push(dayAt(a.sampled));
  }
  dates.sort();
  return {
    size: rows.length,
    authors: authors.size,
    newest,
    from: dates[0],
    to: dates.at(-1),
    median: median(rows.map((a) => a.bookmarks)),
    views: median(rows.map((a) => a.views)),
  };
}
export function ranks(rows) {
  const map = new Map();
  let previous = null,
    rank;
  for (const [i, a] of [...rows]
    .sort((a, b) => b.bookmarks - a.bookmarks)
    .entries()) {
    if (a.bookmarks !== previous) rank = i + 1;
    previous = a.bookmarks;
    map.set(a.id, rank);
  }
  return map;
}
// Link on rare shared labels and distinctive title terms first, then on
// publication date. Avoid sending all related links to the same largest posts.
function tokens(title) {
  return new Set(
    title
      .toLowerCase()
      .match(/[a-z][a-z0-9+.-]{2,}|[\p{Script=Han}]{2,4}/gu)
      ?.filter(
        (k) =>
          ![
            "the",
            "and",
            "for",
            "with",
            "how",
            "you",
            "from",
            "your",
            "that",
            "this",
            "what",
            "why",
            "guide",
          ].includes(k),
      ) || [],
  );
}
export function relatedIndex(items, groups) {
  const frequency = new Map(groups.map(([k, rows]) => [k, rows.length]));
  const tags = new Map(items.map((a) => [a.id, new Set(a.tags)]));
  const terms = new Map(items.map((a) => [a.id, tokens(a.title)]));
  const byTag = new Map(groups);
  return (a, count = 3) => {
    const alternatives = new Set(a.tags.flatMap((k) => byTag.get(k) || []));
    alternatives.delete(a);
    const rating = (b) => {
      let score = 0;
      for (const k of a.tags)
        if (tags.get(b.id).has(k))
          score += 1 + Math.log(1 + items.length / frequency.get(k));
      for (const k of terms.get(a.id)) if (terms.get(b.id).has(k)) score += 2;
      if (a.handle.toLowerCase() === b.handle.toLowerCase()) score += 0.75;
      return score;
    };
    return [...alternatives]
      .map((b) => [b, rating(b)])
      .sort(
        ([b, l], [c, r]) =>
          r - l ||
          Math.abs(a.created - b.created) - Math.abs(a.created - c.created) ||
          b.id.localeCompare(c.id),
      )
      .slice(0, count)
      .map(([b]) => b);
  };
}
