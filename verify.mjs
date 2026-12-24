import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
const urls = new Set(
  [
    ...readFileSync("_dist/sitemap.xml", "utf8").matchAll(
      /<loc>([^<]+)<\/loc>/g,
    ),
  ].map((m) => m[1]),
);
const root = (
  process.env.SITE_URL || "https://aprogrammingenthusiast.github.io/xdecocoon/"
).replace(/\/*$/, "/");
const files = readdirSync("_dist", { recursive: true }).filter((f) =>
  f.endsWith("index.html"),
);
assert.equal(files.length, urls.size);
for (const file of files) {
  const html = readFileSync("_dist/" + file, "utf8");
  const schema = JSON.parse(
    html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1],
  );
  const url = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
  assert(
    urls.has(url) &&
      schema.url === url &&
      decodeURIComponent(url.slice(root.length)) + "index.html" === file,
  );
  assert(
    html.includes('name="description"') &&
      html.includes("<h1>") &&
      html.includes('hreflang="en"') &&
      html.includes('hreflang="zh-CN"'),
  );
  for (const [, dest] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (!dest.startsWith(root)) continue;
    const path = decodeURIComponent(dest.slice(root.length));
    assert(
      existsSync("_dist/" + path + (dest.endsWith("/") ? "index.html" : "")),
      dest,
    );
  }
}
console.log(
  "Verified canonical links, navigation, assets and schema for " +
    files.length +
    " pages",
);
