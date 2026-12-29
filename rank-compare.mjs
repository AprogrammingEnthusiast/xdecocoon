// Shared by the static report and its optional in-browser filters.
// All ranks use unrounded counts, with CSV row number breaking ties.
export const cutoffs = [0, 200000, 500000, 1000000, 2000000];
export const sizes = [10, 20, 50];
export function snapshot(text) {
  const [header, ...lines] = text.trim().split(/\r?\n/);
  if (header !== "row,bookmarks,views" || lines.length !== 935)
    throw Error("Unexpected ranking snapshot");
  return lines.map((line, i) => {
    const [index, bookmarks, views] = line.split(",").map(Number);
    if (
      index !== i + 1 ||
      line !== [index, bookmarks, views].join(",") ||
      !Number.isSafeInteger(bookmarks) ||
      bookmarks < 0 ||
      !Number.isSafeInteger(views) ||
      views <= 0
    )
      throw Error("Invalid comparison at row " + (i + 1));
    return { index, bookmarks, views };
  });
}
export function compareRanks(rows, limit, min) {
  const subset = rows
    .filter((r) => r.views >= min && r.views > 0)
    .map((r) => ({ ...r }));
  if (subset.length < limit)
    return { size: subset.length, shared: null, byTotal: [], byRate: [] };
  const totals = subset.sort(
    (a, b) => b.bookmarks - a.bookmarks || a.index - b.index,
  );
  totals.forEach((row, i) => {
    row.totalRank = i + 1;
  });
  const byTotal = totals.slice(0, limit);
  const rates = subset.sort((a, b) => {
    const delta =
      BigInt(b.bookmarks) * BigInt(a.views) -
      BigInt(a.bookmarks) * BigInt(b.views);
    return delta > 0n ? 1 : delta < 0n ? -1 : a.index - b.index;
  });
  rates.forEach((row, i) => {
    row.rateRank = i + 1;
  });
  const byRate = rates.slice(0, limit);
  return {
    size: subset.length,
    byTotal,
    byRate,
    shared: byRate.filter((r) => r.totalRank <= limit),
  };
}
export function readChoice(hash) {
  const match = hash.match(
    /^#compare\/(fixed|live)\/(10|20|50)\/(0|200000|500000|1000000|2000000)(?:\/(only|rate|total|both))?$/,
  );
  if (!match) return null;
  return {
    source: match[1],
    limit: Number(match[2]),
    min: Number(match[3]),
    ...(match[4] ? { group: match[4] } : {}),
  };
}
function setup(root) {
  const el = (id) => document.getElementById("rank-" + id);
  const data = JSON.parse(el("data").textContent);
  const t = (zh, en) => (document.documentElement.lang === "en" ? en : zh);
  const txt = (tag, value) => {
    const a = document.createElement(tag);
    a.textContent = value;
    return a;
  };
  const num = (n) => n.toLocaleString("en-US");
  const rates = el("rate"),
    totals = el("total"),
    common = el("shared");
  const source = el("source"),
    limit = el("limit"),
    min = el("min"),
    format = el("format");
  let selected = "";
  function update(save) {
    const group = data[source.value];
    const k = Number(limit.value),
      threshold = Number(min.value);
    const d = compareRanks(group.rows, k, threshold);
    const hash =
      "#compare/" +
      source.value +
      "/" +
      k +
      "/" +
      threshold +
      "/" +
      format.value;
    if (save) history.replaceState(null, "", hash);
    selected = location.origin + location.pathname + hash;
    el("url").value = selected;
    el("url").hidden = true;
    el("feedback").textContent = "";
    const alt = document.querySelector("header a[hreflang]");
    if (alt) alt.hash = hash;
    const empty = d.shared === null;
    el("share").disabled = empty;
    el("graph").hidden = empty;
    el("controls").hidden = empty;
    el("list").replaceChildren();
    el("more").hidden = true;
    el("build").hidden = true;
    el("origin").textContent =
      group.date +
      " · " +
      num(d.size) +
      t(" 篇符合条件", " qualifying articles") +
      (source.value === "live"
        ? t(" · 当前数据会更新", " · live results can change")
        : t(" · 固定匿名样本", " · fixed, anonymous sample"));
    if (empty) {
      el("score").textContent = t(
        "样本不足，请减少榜单篇数或放宽曝光下限。",
        "Too few posts. Choose a shorter list or lower the view minimum.",
      );
      return;
    }
    const same = d.shared.length,
      unique = k - same;
    el("score").textContent = t(
      `两份前 ${k} 榜单有 ${same} 篇重合`,
      `${same} of the top ${k} appear on both lists`,
    );
    for (const [bar, value, label] of [
      [totals, unique, t("仅累计榜", "Total only")],
      [common, same, t("两榜都有", "Both")],
      [rates, unique, t("仅收藏率榜", "Rate only")],
    ]) {
      bar.querySelector("b").textContent = num(value);
      bar.querySelector("i").style.width = (100 * value) / k + "%";
      bar.querySelector("span").textContent = label;
    }
    const rows =
      format.value === "only"
        ? d.byRate.filter((r) => r.totalRank > k)
        : format.value === "both"
          ? d.shared
          : format.value === "total"
            ? d.byTotal
            : d.byRate;
    let shown = 0;
    const list = el("list");
    if (!rows.length)
      list.append(
        txt("li", t("这组筛选条件下没有文章。", "No articles in this group.")),
      );
    const append = (focus) => {
      let first;
      for (const row of rows.slice(shown, shown + 5)) {
        const item = txt("li", ""),
          heading = txt(
            row.id ? "a" : "strong",
            row.title || t("数据行 ", "CSV row ") + row.index,
          );
        heading.dir = "auto";
        if (row.id)
          heading.href = root.dataset.base + "articles/" + row.id + "/";
        item.append(heading);
        const rate = ((row.bookmarks * 1000) / row.views).toFixed(2);
        item.append(
          txt(
            "small",
            t(
              `累计第 ${row.totalRank} · 收藏率第 ${row.rateRank} · ${num(row.bookmarks)} 收藏 / ${num(row.views)} 曝光 · 每千次 ${rate}`,
              `Total #${row.totalRank} · Rate #${row.rateRank} · ${num(row.bookmarks)} bookmarks / ${num(row.views)} views · ${rate} per 1,000`,
            ),
          ),
        );
        first ??= item;
        list.append(item);
        shown++;
      }
      el("more").hidden = shown >= rows.length;
      if (first && focus) {
        first.tabIndex = -1;
        first.focus();
      }
    };
    append(false);
    el("more").onclick = () => append(true);
    if (source.value === "live" && rows.length) {
      const ids = rows.slice(0, 5).map((a) => a.id);
      el("build").href =
        root.dataset.app + "reading-lists/#posts=" + ids.join(",");
      el("build").textContent = t(
        "用前 " + ids.length + " 篇建书单",
        "Build a list from the first " + ids.length,
      );
      el("build").hidden = false;
    }
  }
  function restore() {
    const choice = readChoice(location.hash);
    if (choice && data[choice.source]) {
      source.value = choice.source;
      limit.value = choice.limit;
      min.value = choice.min;
      format.value = choice.group || "rate";
    }
    update(false);
    if (choice || location.hash === "#compare")
      root.scrollIntoView({ block: "start" });
  }
  for (const field of [source, limit, min, format])
    field.addEventListener("change", () => update(true));
  el("share").onclick = async () => {
    try {
      await navigator.clipboard.writeText(selected);
      el("feedback").textContent = t(
        "已复制对照链接",
        "Comparison link copied",
      );
    } catch {
      el("url").hidden = false;
      el("url").focus();
      el("url").select();
      el("feedback").textContent = t("请手动复制", "Copy the selected link");
    }
  };
  el("interactive").hidden = false;
  window.addEventListener("hashchange", () => {
    if (readChoice(location.hash)) restore();
  });
  restore();
}
if (typeof document !== "undefined" && document.getElementById("compare"))
  setup(document.getElementById("compare"));
