// Atom lists recent additions to the public archive. The full sitemap still
// covers all pages. Each entry's stable ID is the localized canonical URL.
export const feedLimit = 50;
function xml(value) {
  return String(value)
    .replace(
      /[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu,
      "",
    )
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
export function articleFeed({ items, base, home = base, app, icon, pages, lang, topic, displayTitle = a => a.title }) {
  const en = lang === "en";
  const when = (time) =>
    new Date(time * 1000).toISOString().replace(".000Z", "Z");
  const added = (a) =>
    Number.isSafeInteger(a.added) && a.added > 0 ? a.added : a.sampled;
  const ordered = [...items]
    .sort((a, b) => added(b) - added(a) || b.id.localeCompare(a.id))
    .slice(0, feedLimit);
  if (!ordered.length) throw Error("Cannot publish an empty archive");
  let changed = 0;
  const entries = ordered.map((a) => {
    const url = base + "articles/" + a.id + "/";
    if (!Object.hasOwn(pages, url))
      throw Error("Missing localized article in feed");
    const last = pages[url][1];
    const updated = Math.max(
      added(a),
      a.sampled,
      last ? Date.parse(last) / 1000 : 0,
    );
    changed = Math.max(changed, updated);
    const english = en && !!a.summaryEn;
    const note = english ? a.summaryEn : a.summary;
    const original = "https://x.com/" + a.handle + "/status/" + a.id;
    return [
      "<entry>",
      "<id>" + xml(url) + "</id>",
      "<title>" + xml(displayTitle(a)) + "</title>",
      '<link rel="alternate" type="text/html" href="' + xml(url) + '"/>',
      '<link rel="related" type="text/html" href="' + xml(original) + '"/>',
      "<published>" + when(added(a)) + "</published>",
      "<updated>" + when(updated) + "</updated>",
      ...a.tags.map((tag) => '<category term="' + xml(topic(tag)) + '"/>'),
      '<summary type="text" xml:lang="' +
        (english ? "en" : "zh-CN") +
        '">' +
        xml("@" + a.handle + " · " + note) +
        "</summary>",
      "</entry>",
    ].join("\n");
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="' + lang + '">',
    "<id>" + xml(base) + "feed.xml</id>",
    "<icon>" + xml(icon) + "</icon>",
    "<title>" +
      xml(en ? "New X Articles in xdeCocoon" : "X破茧 · 最新收录的 X 长文") +
      "</title>",
    '<link rel="self" type="application/atom+xml" href="' +
      xml(base) +
      'feed.xml"/>',
    '<link rel="alternate" type="text/html" href="' + xml(home) + '"/>',
    "<author><name>xdeCocoon</name><uri>" + xml(app) + "/</uri></author>",
    "<subtitle>" +
      xml(
        en
          ? "New additions with bilingual reading notes. The related links go to the original authors on X."
          : "按本站收录时间排列。摘要由 X破茧整理，相关链接指向作者在 X 的原文。",
      ) +
      "</subtitle>",
    "<updated>" + when(changed) + "</updated>",
    ...entries,
    "</feed>",
    "",
  ].join("\n");
}
