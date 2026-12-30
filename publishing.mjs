import { translations } from "./reading-titles.mjs";
import { readingNotes } from "./reading-notes.mjs";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";

export const digest = (value) =>
  createHash("sha256").update(value).digest("hex");
export const timestamp = (date) => date.toISOString().replace(/\.\d{3}Z$/, "Z");

// Split the already sorted list by position, so ties crossing a page boundary
// stay discoverable on both pages. A one-entry last page has a single count.
export function bookmarkRanges(rows, size) {
  if (!Number.isSafeInteger(size) || size < 1)
    throw new RangeError("Expected a positive page size");
  const ranges = [];
  for (let start = 0; start < rows.length; start += size) {
    const end = Math.min(rows.length, start + size);
    ranges.push({
      from: start + 1,
      to: end,
      high: rows[start].bookmarks,
      low: rows[end - 1].bookmarks,
    });
  }
  return ranges;
}
// The CDN can serve the old manifest beside the new history while
// Pages propagates a deployment. Re-read both before omitting timestamps.
export async function matchingHistory(read, pause = wait) {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await pause(5000);
    const prior = await read("archive-index.json");
    if (!prior.pageHistory) return {};
    const record = await read("page-history.json");
    if (prior.revision && record.revision === prior.revision && record.pages)
      return record;
  }
  throw Error("Archive versions differ");
}
export async function readPrevious(site) {
  if (process.env.ARCHIVE_PREVIOUS && !process.env.GITHUB_ACTIONS)
    return JSON.parse(readFileSync(process.env.ARCHIVE_PREVIOUS, "utf8"));
  if (!process.env.GITHUB_ACTIONS) return {};
  const read = async (file) => {
    const response = await fetch(site + file, {
      signal: AbortSignal.timeout(15000),
      redirect: "error",
      headers: { "Cache-Control": "no-cache" },
    });
    if (!response.ok) throw Error("Archive returned " + response.status);
    return response.json();
  };
  try {
    return await matchingHistory(read);
  } catch {
    // Do not present a failed metadata fetch as an edit to every page.
    // Prefer the latest public entries even if some timestamps must be omitted.
    console.warn(
      "Previous archive history unavailable. Suppressing unverified dates.",
    );
    return { unavailable: true };
  }
}
export function pageRecord(previous, url, content, now) {
  const hash = digest(content);
  const prev = previous.pages?.[url];
  const valid = (t) =>
    typeof t === "string" &&
    /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(t) &&
    Number.isFinite(Date.parse(t)) &&
    timestamp(new Date(t)) === t &&
    t <= now;
  // Compare the reader-facing text, links, metadata and numbers. Header,
  // deployment, translation of other pages and stylesheet changes are ignored.
  if (previous.unavailable) return [hash, null];
  if (prev?.[0] === hash) return [hash, valid(prev[1]) ? prev[1] : null];
  return [hash, now];
}
export function coverThumbnail(source) {
  const parts = /^https:\/\/pbs\.twimg\.com\/media\/([\w-]+)\.(jpg|png)$/.exec(
    source,
  );
  if (!parts) return source;
  const [, id, format] = parts;
  return (
    "https://pbs.twimg.com/media/" + id + "?format=" + format + "&name=small"
  );
}
// A change to the delivery size of the same cover isn't an editorial update.
// Compare image identity, preserving content changes and actual replacements.
export function editorialContent(value) {
  if (typeof value !== "string") return value;
  // Our generated link labels restate the adjacent title and destination.
  // Both are already hashed; do not redate an entire catalog for this change.
  return value
    .replaceAll('<div class="by"><a rel="author" ', '<div class="by"><a ')
    .replace(
      /<img alt="(?:查看《[^"]*》的摘要与趋势|View the summary and trends for “[^"]*”)" width="640"/g,
      '<img alt="" width="640"',
    )
    .replace(
      /(src="https:\/\/pbs\.twimg\.com\/media\/[\w-]+)\?format=(jpg|png)&amp;name=small"/g,
      '$1.$2"',
    );
}
// Topics are ordered by size. Keep the established label for the largest
// collection and qualify colliding translations with the original topic.
export function topicNames(keys, translate) {
  const seen = new Set();
  const names = new Map();
  for (const key of keys) {
    const name = translate(key);
    const folded = name.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
    names.set(key, seen.has(folded) ? name + " (" + key + ")" : name);
    seen.add(folded);
  }
  return (key) => names.get(key) ?? translate(key);
}
export function excerpt(value, max) {
  const s = String(value).trim().replace(/\s+/gu, " ");
  const chars = Array.from(s);
  if (chars.length <= max) return s;
  let piece = chars.slice(0, max - 1).join("");
  const sentence = piece.match(/^([\s\S]*?[。！？]|[\s\S]*?[.!?](?=\s))/u)?.[1];
  if (sentence && Array.from(sentence).length > max * 0.64) return sentence;
  const cut = piece.replace(/\s+[^\s]*$/u, "");
  if (cut.length >= max * 0.78) piece = cut;
  return piece.replace(/[,，、:：;；\s-]+$/u, "") + "…";
}

// Never interrupt a reading title just to fit our brand. This is a budget
// for optional suffixes, not a prediction of any search result's width.
export function articleName(heading, credit, brand, summaryLabel = "") {
  const room = s => Array.from(s.replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu, "xx")).length <= 82;
  const withName = !credit || heading.includes(credit) ? heading : heading + " · " + credit;
  const title = room(withName) ? withName : heading;
  const branded = title + " | " + brand;
  if (room(branded)) return branded;
  // A long source title can crowd out both localized brands. Tell the reader
  // what is available in this language without inventing a translated title.
  return summaryLabel ? heading + " · " + summaryLabel : title;
}

export function readerCopy(a, en) {
  const copy = readingNotes.get(a.id);
  const approved = copy && copy[0].toLowerCase() === a.handle.toLowerCase();
  const pair = approved && copy[1] === "both" ? copy[2] : null;
  const target = en ? "en" : "zh";
  const localized = approved && copy[1] === target;
  const label = !copy && translations.get(a.id);
  const translation = label && label[0] === target &&
    digest(a.handle.toLowerCase() + "\n" + a.title).slice(0, 20) === label[1]
      ? label[2] : "";
  const sourceInHan = /\p{Script=Han}/u.test(a.title);
  const summaryLabel = approved || translation || (sourceInHan !== en) ? ""
    : en ? (a.summaryEn ? "English summary" : "Chinese summary") : (a.summary ? "中文摘要" : "");
  return {
    heading: pair ? pair[en ? "en" : "zh"] : localized ? copy[2] : translation || a.title,
    summaryLabel,
    originalLanguage: pair ? pair.originalLanguage : (localized || translation) ? (en ? "zh-CN" : "en") : "",
    note: approved ? copy[en ? 4 : 3] || "" : "",
    byline: a.handle.toLowerCase() === "thedankoe" && approved ? "Dan Koe" : a.name,
  };
}

// Public links to another version by the same X account. Only use pairs
// checked against both originals. Neither publication inherits the other's metrics.
const editions = [
  ["maximlevoshin", "2134111191274328459", "2134527099234865417"],
  ["eianlu", "2118317430665613741", "2118687582355865848"],
];
export function otherEdition(a, byId) {
  const handle = a.handle.toLowerCase();
  for (const [author, first, second] of editions) {
    if (author !== handle || (a.id !== first && a.id !== second)) continue;
    const alternate = byId.get(a.id === first ? second : first);
    if (alternate?.handle.toLowerCase() === handle) return alternate;
  }
  return null;
}
