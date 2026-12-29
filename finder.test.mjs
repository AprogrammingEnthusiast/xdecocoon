import { test } from "node:test";
import assert from "node:assert/strict";
import { indexRows, find, prepare, encodeIndex } from "./finder.mjs";

const raw = [
  [
    "2030303030303030305",
    "G_01",
    "2026-02-03",
    "两天读懂 GitHub",
    "A Two-Day Guide to GitHub",
    3000,
  ],
  [
    "2030303030303030306",
    "alan",
    "2026-02-04",
    "Git 与 GitHub",
    "Git vs GitHub",
    2000,
  ],
  [
    "2030303030303030307",
    "G_01",
    "2026-02-05",
    "Hello world",
    "如何上手 Git",
    1000,
  ],
].map(([id, handle, date, title, alt, bookmarks]) => ({
  id,
  handle,
  date,
  title,
  alt,
  bookmarks,
  privateNotes: "never send",
  avatar: "ignore",
  summary: "omit",
}));
const make = (source = raw) => indexRows(source, (a) => a.alt);
const rows = make();
const match = (filters) => find(rows, prepare(filters)).map((x) => x.id);
const [first, second, third] = raw.map((x) => x.id);

test("Search title, translation and handle in either script without leaking unrelated feed fields", () => {
  assert.deepEqual(match({ q: "ＧｉＴＨｕｂ" }), [first, second]);
  assert.deepEqual(match({ q: "两天 github" }), [first]);
  assert.deepEqual(match({ q: "guide github", author: " @g_01 " }), [first]);
  assert.deepEqual(match({ q: "GITHUB", author: "g" }), []);
  const local = indexRows(
    raw,
    (a) => a.title,
    (a) => a.alt,
  );
  assert.deepEqual(
    find(local, prepare({ q: "Two-Day" })).map((x) => x.id),
    [first],
  );
  assert.deepEqual(match({ q: "@G_01" }), [first, third]);
  assert.deepEqual(match({ q: "()[]" }), []);
  assert.deepEqual(match({ q: "  " }), [first, second, third]);
  assert.ok(!/never send|omit|ignore/.test(encodeIndex(rows)));
});
test("Use the archive's original publication date, inclusive through, exact minimum and stable order", () => {
  assert.deepEqual(
    match({ start: "2026-02-04", end: "2026-02-04", min: "2000" }),
    [second],
  );
  assert.deepEqual(match({ end: "2026-02-04", min: "2001" }), [first]);
  assert.deepEqual(match({ sort: "newest", min: "2000" }), [second, first]);
  assert.deepEqual(match({ sort: "newest", start: "2026-02-04" }), [
    third,
    second,
  ]);
  assert.deepEqual(match({ end: "2025-12-31" }), []);
  assert.deepEqual(match({}), [first, second, third]);
});
test("The X handoff exposes its precise query, excludes local-only thresholds and rolls over calendar dates", () => {
  const input = {
    q: "C++ & AI",
    author: "@Dev_7",
    start: "2024-02-29",
    end: "2024-02-29",
    min: "2000",
  };
  const { request, remote } = prepare(input);
  assert.equal(
    request,
    "C++ & AI from:Dev_7 since:2024-02-29 until:2024-03-01",
  );
  assert.equal(new URL(remote).origin, "https://x.com");
  assert.equal(new URL(remote).pathname, "/search");
  assert.equal(new URL(remote).searchParams.get("q"), request);
  assert.equal(prepare({ end: "2026-12-31" }).request, "until:2027-01-01");
  assert.equal(prepare({ min: "3000" }).remote, "");
  assert.equal(prepare({ q: "  " }).remote, "");
});
test("Invalid ranges and accounts never produce a misleading X link", () => {
  for (const [input, reason] of [
    [{ author: "@one OR two" }, "author"],
    [{ author: "user/1" }, "author"],
    [{ author: "x".repeat(16) }, "author"],
    [{ start: "2026-02-30" }, "date"],
    [{ end: "9999-12-31" }, "date"],
    [{ start: "today" }, "date"],
    [{ start: "2026-05-04", end: "2026-05-03" }, "range"],
    [{ min: "-1" }, "min"],
    [{ min: "1.25" }, "min"],
    [{ min: "1e2" }, "min"],
    [{ min: "9007199254740993" }, "min"],
  ]) {
    const query = prepare(input);
    assert.equal(query.error, reason);
    assert.ok(!query.remote);
    assert.deepEqual(find(rows, query), []);
  }
});
test("Untrusted titles survive the inline data block as text and never end the element", () => {
  const title = "</script><img src=x onerror='test'> & \u2028";
  const display = make([{ ...raw[0], alt: title }]);
  const blob = encodeIndex(display);
  assert.ok(!/[<>&\u2028\u2029]/.test(blob));
  assert.deepEqual(JSON.parse(blob), display);
  assert.equal(display[0].title, title);
  assert.throws(() => make([{ ...raw[0], id: "../../other" }]));
  assert.throws(() => make([{ ...raw[0], handle: "bad/url" }]));
});

test("An old X or Twitter URL resolves only its exact public ID without sending the query string anywhere", () => {
  const ids = raw.map((a, i) => ({
    ...a,
    articleId: String(9000000000000000000n + BigInt(i)),
    name: "Alex Reed",
  }));
  const rows = make(ids);
  for (const [q, want] of [
    ["https://x.com/user/status/" + first + "?s=20&ref=private", first],
    ["twitter.com/i/web/status/" + third, third],
    ["https://x.com/i/article/9000000000000000001", second],
    ['"' + second + '"', second],
    ["9000000000000000002", third],
  ]) {
    const f = prepare({ q });
    assert.equal(f.remote, "");
    assert.equal(f.request, "");
    assert.deepEqual(
      find(rows, f).map((a) => a.id),
      [want],
    );
  }
  for (const q of [
    "https://outside.invalid/status/" + first,
    "https://x.com.attacker.invalid/alan/status/" + second,
    "https://x.com/settings#private",
  ]) {
    assert.equal(prepare({ q }).error, "link");
    assert.ok(!prepare({ q }).remote);
  }
});
test("Quoted phrases, excluded words, punctuation variants and names match public articles", () => {
  const titles = make([
    {
      ...raw[0],
      alt: "I'm 38. If You're in Your 20's or 30's, Read This.",
      name: "Tim Denning",
    },
    { ...raw[1], alt: "Claude Code with GitHub", name: "Adrian Punk" },
    { ...raw[2], alt: "Claude for Code Review" },
  ]);
  const run = (q) => find(titles, prepare({ q })).map((a) => a.id);
  assert.deepEqual(run("“claude code”"), [second]);
  assert.deepEqual(run("claude -github"), [third]);
  assert.deepEqual(run('"claude code" "github"'), [second]);
  assert.deepEqual(run('claude -"code review"'), [second]);
  assert.deepEqual(run("i am 38 if you are in your 20s or 30s read this"), [
    first,
  ]);
  assert.deepEqual(run("im 38 tim denning"), [first]);
  assert.deepEqual(run("adrian punk"), [second]);
  assert.deepEqual(run("“Claude code” adrian"), [second]);
  assert.equal(prepare({ q: '"unfinished' }).error, "quotes");
});
test("X date operators match the same archive filters, forbid contradictory data and preserve query semantics", () => {
  const query = "from:G_01 since:2026-02-03 until:2026-02-05";
  assert.deepEqual(match({ q: query }), [first]);
  assert.deepEqual(match({ q: '"git" from:alan -python' }), [second]);
  assert.equal(prepare({ q: query }).request, query);
  assert.equal(
    prepare({ q: "from:G_01 Git", author: "@g_01" }).request,
    "Git from:g_01",
  );
  for (const input of [
    { q: "from:bad/name" },
    { q: "since:2026-02-30" },
    { q: "from:alan", author: "other" },
    { q: "until:2026-02-06", end: "2026-02-06" },
    { q: "since:2026-05-01 until:2026-05-01" },
  ]) {
    assert.ok(prepare(input).error);
    assert.ok(!prepare(input).remote);
  }
});

test("Unquoted Latin search tolerates missing accents without altering the spelling sent to X", () => {
  const rows = make([
    { ...raw[0], alt: "A beginner’s café", name: "João Lima" },
  ]);
  const f = prepare({ q: "cafe joao" });
  assert.deepEqual(
    find(rows, f).map((r) => r.id),
    [first],
  );
  assert.equal(f.request, "cafe joao");
  assert.deepEqual(find(rows, prepare({ q: '"cafe"' })), []);
});
test("A raw article ID resolves independently of post ID while pasted links with spaces stay local", () => {
  assert.ok(
    !prepare({ q: "topic https://x.com/alan/status/123?t=private" }).remote,
  );
  assert.equal(
    prepare({ q: "https://x.com/i/article/123?tag=private" }).request,
    "",
  );
});
