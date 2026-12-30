import { test } from "node:test";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { homeScript } from "./archive-language.mjs";

function render(path, lang = "zh-CN", cookie = "", blocked = false) {
  const calls = [],
    listeners = {};
  const document = {
    documentElement: { dataset: {} },
    addEventListener: (type, cb) => (listeners[type] = cb),
  };
  Object.defineProperty(document, "cookie", {
    get() {
      if (blocked) throw Error("off");
      return cookie;
    },
    set(v) {
      if (blocked) throw Error("off");
      cookie = v;
    },
  });
  const w = {
    document,
    location: {
      hostname: "articles.xdecocoon.com",
      pathname: path,
      search: "?utm_source=x",
      hash: "#chapter",
      replace: (u) => calls.push(["replace", u]),
      assign: (u) => calls.push(["assign", u]),
    },
    navigator: { languages: [lang] },
  };
  const site = "https://example.org/archive/";
  const js = homeScript(site);
  assert.doesNotMatch(js, /<\/script/i);
  runInNewContext(js, { window: w });
  return {
    calls,
    cookie: () => cookie,
    click(target, metaKey = false) {
      const a = { dataset: { homeLocale: target } };
      listeners.click({
        preventDefault() {},
        target: { closest: () => a },
        button: 0,
        metaKey,
      });
    },
  };
}
test("Static English root redirects only the preferred Chinese locale with query and anchor intact", () => {
  assert.deepEqual(render("/archive/").calls, [
    ["replace", "/archive/zh/?utm_source=x#chapter"],
  ]);
  for (const k of ["/archive/zh/", "/archive/en/", "/archive/other/"])
    assert.deepEqual(render(k).calls, []);
  assert.deepEqual(render("/archive/", "zh-CN", "xde-locale=en").calls, []);
  assert.deepEqual(render("/archive/", "en").calls, []);
  assert.deepEqual(render("/archive/", "zh-CN", "", true).calls, [
    ["replace", "/archive/zh/?utm_source=x#chapter"],
  ]);
});
test("Static homepage language switches are explicit, reversible and usable with blocked cookies", () => {
  const k = render("/archive/zh/");
  k.click("en", true);
  assert.deepEqual(k.calls, []);
  k.click("en");
  assert.deepEqual(k.calls, [["assign", "/archive/?utm_source=x#chapter"]]);
  assert.match(k.cookie(), /^xde-locale=en;/);
  const off = render("/archive/zh/", "zh", "", true);
  off.click("en");
  assert.deepEqual(off.calls, [
    ["assign", "/archive/en/?utm_source=x#chapter"],
  ]);
  const zh = render("/archive/", "en");
  zh.click("zh");
  assert.deepEqual(zh.calls, [["assign", "/archive/zh/?utm_source=x#chapter"]]);
  assert.match(zh.cookie(), /^xde-locale=zh;/);
});
