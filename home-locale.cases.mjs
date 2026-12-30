import test from "node:test";
import assert from "node:assert/strict";
import { languagePolicy } from "./home-locale.mjs";
const { prefersChinese, redirect, select } = languagePolicy();
test("English default and the first supported browser preference only", () => {
  for (const s of [
    "zh",
    "zh-TW,zh;q=0.9,en;q=0.8",
    "ZH-Hant-HK",
    "zh_Hans_CN",
    "zh-CN,en-US",
    "zh-MO",
    "cmn-Hans-CN",
    "yue-HK",
    "en;q=0.3, zh-Hant;q=0.8",
    "en;q=0, zh;q=1",
  ]) {
    assert.equal(prefersChinese(s), true, s);
  }
  for (const s of [
    "",
    null,
    undefined,
    "en",
    "en-US,zh-CN;q=0.9",
    "fr,zh-HK;q=0.9",
    "en,zh",
    "zh;q=0",
    "zh;q=0.1, en-US",
    "zh;q=oops",
    "en-ZH",
    "zhack",
    "*",
    "*;q=1,zh;q=0.1",
    "en;q=1,zh;q=1",
  ]) {
    assert.equal(prefersChinese(s), false, String(s));
  }
});
test("Manual session preference overrides detection and ignores unrelated cookies", () => {
  assert.equal(prefersChinese("zh", "xde-locale=en; xde-choice=yes"), false);
  assert.equal(prefersChinese("en", "test=10; xde-locale=zh"), true);
  assert.equal(prefersChinese("en", "axde-locale=zh"), false);
  assert.equal(prefersChinese("en", "xde-locale=zhblah"), false);
  assert.equal(prefersChinese("zh", "other=xde-locale=en"), true);
});
function browser(path, langs, blocked = false) {
  let cookies = "";
  const dest = [],
    document = { documentElement: { dataset: {} } };
  Object.defineProperty(document, "cookie", {
    get() {
      if (blocked) throw Error("Cookies off");
      return cookies.split(";")[0];
    },
    set(v) {
      if (blocked) throw Error("Cookies off");
      cookies = v;
    },
  });
  return {
    location: {
      pathname: path,
      hostname: "articles.xdecocoon.com",
      search: "?utm_source=demo&v=%E4%B8%AD",
      hash: "#sort=hot&q=%E8%8C%A7&trend=123",
      replace: (x) => dest.push(x),
    },
    document,
    navigator: { languages: langs, language: langs?.[0] || "en" },
    dest,
    stored: () => cookies,
  };
}
test("Chinese visitors change only the homepage and keep the whole fragment and query", () => {
  const w = browser("/", ["zh-Hant", "en"]);
  assert.equal(redirect(w), true);
  assert.deepEqual(w.dest, [
    "/zh/?utm_source=demo&v=%E4%B8%AD#sort=hot&q=%E8%8C%A7&trend=123",
  ]);
  assert.equal(w.stored(), "");
  assert.equal(w.document.documentElement.dataset.localeRedirect, "1");
  for (const path of [
    "/zh/",
    "/zh",
    "/en/",
    "/articles/5/",
    "/admin",
    "/latest/",
    "/tools/",
    "/en/reading-lists/",
    "/privacy.html",
    "/api/articles",
  ]) {
    const a = browser(path, ["zh-CN"]);
    assert.equal(redirect(a), false);
    assert.deepEqual(a.dest, []);
  }
  assert.equal(redirect(browser("/", ["en-US", "zh-CN"])), false);
  const local = browser("/library/", ["zh-HK"]);
  assert.equal(redirect(local, "/library/"), true);
  assert.ok(local.dest[0].startsWith("/library/zh/"));
  const fallback = browser("/index.html", []);
  fallback.navigator.language = "zh-CN";
  assert.equal(redirect(fallback), true);
});
test("A manual switch works if cookie storage is denied. Only a language is shared across product sites", () => {
  const w = browser("/", ["zh"]);
  assert.equal(select("en", w), "/");
  assert.ok(w.stored().includes("Domain=xdecocoon.com; Secure"));
  assert.match(w.stored(), /^xde-locale=en; Path=\/; SameSite=Lax/);
  assert.ok(!w.stored().includes("Max-Age"));
  assert.equal(redirect(w), false);
  assert.equal(select("zh", w), "/zh/");
  assert.equal(redirect(w), true);
  const isolated = browser("/", ["zh-CN"], true);
  assert.equal(select("en", isolated), "/en/");
  assert.equal(select("zh", isolated), "/zh/");
  assert.equal(redirect(isolated), true);
  const localhost = browser("/", ["en"]);
  localhost.location.hostname = "127.0.0.1";
  select("zh", localhost);
  assert.ok(!localhost.stored().includes("Domain="));
});
