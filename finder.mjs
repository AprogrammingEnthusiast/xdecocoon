import { readLink } from "./cite.mjs";
// Shared by the static build and the optional, local-only search in readers' browsers.
const account = /^[A-Za-z0-9_]{1,15}$/;
const normalize = (text) =>
  text.normalize("NFKC").toLowerCase().trim().replace(/\s+/gu, " ");
const validDay = (day) => {
  if (
    !/^\d{4}-\d\d-\d\d$/.test(day) ||
    day < "0001-01-01" ||
    day > "9998-12-31"
  )
    return false;
  const date = new Date(day + "T00:00:00Z");
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === day;
};

export function indexRows(items, heading, alternate = (a) => a.title) {
  return items.map((a) => {
    if (
      !/^\d{1,24}$/.test(a.id) ||
      !account.test(a.handle) ||
      !validDay(a.date) ||
      !Number.isSafeInteger(a.bookmarks) ||
      a.bookmarks < 0
    )
      throw Error("Invalid public search record");
    const title = heading(a),
      other = alternate(a);
    // Only public bylines, identifiers, titles, publication dates and bookmark counts.
    return {
      id: a.id,
      by: a.handle,
      day: a.date,
      title,
      saves: a.bookmarks,
      ...(typeof a.name === "string" && a.name.trim()
        ? { name: a.name.trim() }
        : {}),
      ...(/^[1-9]\d{0,23}$/.test(a.articleId)
        ? { articleId: String(a.articleId) }
        : {}),
      ...(title === a.title ? {} : { original: a.title }),
      ...(other !== title && other !== a.title ? { other } : {}),
    };
  });
}

export function encodeIndex(value) {
  return JSON.stringify(value).replace(
    /[<>&\u2028\u2029]/gu,
    (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"),
  );
}

const shift = (day, n) =>
  new Date(Date.parse(day + "T00:00:00Z") + n * 86400000)
    .toISOString()
    .slice(0, 10);
const fold = (text) =>
  normalize(text)
    .normalize("NFD")
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .normalize("NFC")
    .replace(/\bi['’]?m\b/g, "i am")
    .replace(/\byou['’]re\b/g, "you are")
    .replace(/['’‘]/gu, "")
    .replace(/[.,!?;:，。！？、_—–-]+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
const idPattern = /^[1-9]\d{14,23}$/;
export function prepare({
  q = "",
  author = "",
  start = "",
  end = "",
  min = "",
  sort = "",
} = {}) {
  q = q.trim().replace(/\s+/gu, " ").replace(/[“”]/gu, '"');
  author = author.trim();
  if (author && !/^@?[A-Za-z0-9_]{1,15}$/.test(author))
    return { error: "author" };
  author = author.replace(/^@/, "");
  if ((start && !validDay(start)) || (end && !validDay(end)))
    return { error: "date" };
  if (min !== "" && (!/^\d+$/.test(min) || !Number.isSafeInteger(Number(min))))
    return { error: "min" };
  // Pasted post links and article IDs are local lookups only. Never pass
  // their tracking parameters or fragments to a web search or the archive.
  const link = readLink(q);
  if (
    !link &&
    /(?:https?:\/\/|(?:^|\s)(?:(?:www|mobile|m)\.)?(?:x|twitter)\.com\/)/i.test(
      q,
    )
  )
    return { error: "link" };
  const raw = [],
    terms = [],
    exclude = [];
  if (!link) {
    if ((q.match(/"/g) || []).length % 2) return { error: "quotes" };
    for (const token of q.match(/-?"[^"]*"|[^\s"]+/gu) || []) {
      const op = token.match(/^(from|since|until):(.*)$/i);
      if (op) {
        const name = op[1].toLowerCase(),
          value = op[2];
        if (name === "from") {
          if (!/^@?\w{1,15}$/.test(value)) return { error: "operator" };
          const next = value.replace(/^@/, "");
          if (author && author.toLowerCase() !== next.toLowerCase())
            return { error: "conflict" };
          author = author || next;
        } else {
          if (!validDay(value)) return { error: "operator" };
          if (name === "since") {
            if (start && start !== value) return { error: "conflict" };
            start = value;
          } else {
            const day = shift(value, -1);
            if (!validDay(day)) return { error: "operator" };
            if (end && end !== day) return { error: "conflict" };
            end = day;
          }
        }
        continue;
      }
      const negative = token[0] === "-" && token.length > 1;
      const body = negative ? token.slice(1) : token;
      const phrase = body.startsWith('"'),
        value = normalize(phrase ? body.slice(1, -1) : body);
      if (!value) return { error: "quotes" };
      raw.push(token);
      (negative ? exclude : terms).push({ value, phrase });
    }
  }
  if (start && end && start > end) return { error: "range" };
  const local = !!link || terms.some((term) => idPattern.test(term.value));
  const request = local
    ? ""
    : [
        ...raw,
        author && "from:" + author,
        start && "since:" + start,
        end && "until:" + shift(end, 1),
      ]
        .filter(Boolean)
        .join(" ");
  const remote = request
    ? "https://x.com/search?q=" +
      encodeURIComponent(request) +
      "&src=typed_query"
    : "";
  return {
    terms,
    exclude,
    link,
    author: author.toLowerCase(),
    start,
    end,
    min: Number(min),
    sort,
    request,
    remote,
    local,
  };
}

const preparedRows = new WeakMap();
function searchFields(row) {
  let data = preparedRows.get(row);
  if (!data) {
    const fields = [row.title, row.original, row.other, row.name, "@" + row.by]
      .filter(Boolean)
      .map(normalize);
    data = { fields, folded: fields.map(fold) };
    preparedRows.set(row, data);
  }
  return data;
}

export function find(rows, filters) {
  if (filters.error) return [];
  const { terms, exclude, author, start, end, min, sort, link } = filters;
  const loose = terms.filter(
    (term) => !term.phrase && !idPattern.test(term.value),
  );
  const required = terms.filter((term) => !loose.includes(term));
  const words = fold(loose.map((t) => t.value).join(" "))
    .split(" ")
    .filter(Boolean);
  const matches = rows.filter((row) => {
    if (
      (author && row.by.toLowerCase() !== author) ||
      (start && row.day < start) ||
      (end && row.day > end) ||
      row.saves < min
    )
      return false;
    if (link)
      return (link.type === "article" ? row.articleId : row.id) === link.key;
    if (!terms.length && !exclude.length) return true;
    const { fields, folded } = searchFields(row);
    const exact = ({ value }) =>
      idPattern.test(value)
        ? row.id === value || row.articleId === value
        : fields.some((s) => s.includes(value));
    if (exclude.some(exact) || !required.every(exact)) return false;
    if (!loose.length || loose.every(exact)) return true;
    if (loose.some((t) => !fold(t.value) && !exact(t))) return false;
    return (
      words.length > 0 &&
      words.every((word) => folded.some((s) => s.includes(word)))
    );
  });
  if (sort === "newest") matches.sort((a, b) => b.day.localeCompare(a.day));
  return matches;
}

function enableFinder() {
  const el = (id) => document.getElementById(id);
  const form = el("finder-form");
  const rows = JSON.parse(el("finder-data").textContent);
  const english = document.documentElement.lang === "en";
  const t = (cn, en) => (english ? en : cn);
  const list = el("find-list"),
    count = el("find-count"),
    more = el("find-more");
  const alert = el("find-error"),
    away = el("find-away"),
    handoff = el("find-handoff");
  const copy = el("copy-query");
  const copyLabel = t("复制查询", "Copy query");
  const messages = {
    quotes: t(
      "请补全短语两侧的双引号。",
      "Close both ends of a phrase with double quotes.",
    ),
    operator: t(
      "请检查 from 账号及 since、until 日期，日期格式为 YYYY-MM-DD。",
      "Check the handle in from or use YYYY-MM-DD for since and until.",
    ),
    conflict: t(
      "搜索语句与筛选条件冲突，请只保留一组。",
      "The query and fields disagree. Keep just one set of filters.",
    ),
    link: t(
      "请粘贴一条有效的 X 或 Twitter 原帖链接。",
      "Paste a single valid X or Twitter post link.",
    ),
    author: t(
      "请填一个账号，例如 @username。",
      "Enter one account, such as @username.",
    ),
    date: t(
      "请检查日期，使用完整的年、月、日。",
      "Enter a valid day, month and year.",
    ),
    range: t(
      "结束日期应在开始日期当天或之后。",
      "The end date cannot be earlier than the start date.",
    ),
    min: t(
      "最低收藏数请填非负整数。",
      "Use a whole number of bookmarks, zero or more.",
    ),
  };
  const num = (n) => n.toLocaleString("en-US");
  const make = (tag, value) => {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  };
  const handles = [...new Set(rows.map((row) => row.by))].sort((a, b) =>
    a.localeCompare(b),
  );
  for (const handle of handles)
    el("finder-authors").append(new Option("@" + handle, "@" + handle));
  let hits = [],
    shown = 0;
  function appendPage(focus = false) {
    const chunk = hits.slice(shown, shown + 8);
    let first;
    for (const row of chunk) {
      const li = document.createElement("li"),
        box = document.createElement("div");
      const article = make("a", row.title);
      article.href = list.dataset.base + "articles/" + row.id + "/";
      first ??= article;
      const by = make(
        "small",
        (row.name && row.name !== "@" + row.by ? row.name + " · " : "") +
          "@" +
          row.by +
          " · ",
      );
      const day = make("time", row.day);
      day.dateTime = row.day;
      by.append(day);
      box.append(article, by);
      const total = make(
        "span",
        num(row.saves) +
          t(" 收藏", row.saves === 1 ? " bookmark" : " bookmarks"),
      );
      // Only a public post ID crosses hosts. Search inputs and any parameters
      // on pasted links stay in this browser.
      if (list.dataset.main && /^[1-9]\d{0,23}$/.test(row.id)) {
        const link = document.createElement("a");
        link.className = "find-live";
        link.href = list.dataset.main + "trends/" + row.id + "/";
        const title = t("查看趋势", "View history");
        link.setAttribute("aria-label", title + " · " + row.title);
        link.append(total, make("span", title + " ↗"));
        li.append(box, link);
      } else {
        li.append(box, total);
      }
      list.append(li);
    }
    shown += chunk.length;
    more.hidden = shown >= hits.length;
    if (focus) first?.focus();
  }
  function update() {
    const conditions = prepare(Object.fromEntries(new FormData(form)));
    if (
      form.elements.start.validity.badInput ||
      form.elements.end.validity.badInput
    )
      conditions.error = "date";
    const error = conditions.error;
    alert.hidden = !error;
    alert.textContent = messages[error] || "";
    if (copy) copy.textContent = copyLabel;
    form.elements.q.setAttribute(
      "aria-invalid",
      String(
        ["link", "quotes", "conflict", "operator"].includes(error) ||
          !!(error === "range" && /since:|until:/i.test(form.elements.q.value)),
      ),
    );
    for (const field of ["author", "min", "start", "end"]) {
      const invalid =
        field === error ||
        (["start", "end"].includes(field) && ["date", "range"].includes(error));
      form.elements[field].setAttribute("aria-invalid", String(invalid));
    }
    handoff.hidden = !!error || !conditions.remote;
    away.removeAttribute("href");
    el("find-query").textContent = handoff.hidden ? "" : conditions.request;
    if (!handoff.hidden) away.href = conditions.remote;
    hits = find(rows, conditions);
    if (
      !error &&
      (conditions.link ||
        conditions.terms.length ||
        conditions.exclude.length ||
        conditions.author ||
        conditions.start ||
        conditions.end ||
        conditions.min)
    )
      document.dispatchEvent(
        new CustomEvent("xde-action", { detail: "search" }),
      );
    count.textContent = error
      ? t("请检查搜索条件", "Check the filters")
      : t(
          "找到 " + num(hits.length) + " 篇长文",
          num(hits.length) + (hits.length === 1 ? " article" : " articles"),
        );
    el("find-empty").hidden = !!error || hits.length > 0;
    shown = 0;
    list.replaceChildren();
    appendPage();
  }
  let timer;
  const flush = () => {
    clearTimeout(timer);
    update();
  };
  form.addEventListener("input", () => {
    // Never leave an older external destination available while typing.
    away.removeAttribute("href");
    handoff.hidden = true;
    clearTimeout(timer);
    timer = setTimeout(update, 120);
  });
  form.addEventListener("change", flush);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    flush();
    (form.querySelector('[aria-invalid="true"]') || count).focus();
  });
  // A real reset button can run a microtask before native controls clear.
  // Set all fields together so the list and the X link match immediately.
  form.addEventListener("reset", (event) => {
    event.preventDefault();
    for (const input of form.querySelectorAll("input")) input.value = "";
    form.elements.sort.selectedIndex = 0;
    flush();
  });
  function example(button) {
    form.reset();
    const fields = form.elements;
    fields.q.value = button.dataset.keyword || "";
    fields.author.value = button.dataset.by ? "@" + button.dataset.by : "";
    fields.start.value = fields.end.value = button.dataset.day || "";
    flush();
    if (button.id === "find-example") fields.author.focus();
    else if (button.closest(".find-help")) fields.q.focus();
  }
  for (const button of document.querySelectorAll(
    "[data-keyword],button[data-by]",
  )) {
    button.hidden = false;
    button.addEventListener("click", () => example(button));
  }
  if (copy)
    copy.addEventListener("click", async () => {
      const value = el("find-query").textContent;
      if (!value || handoff.hidden) return;
      try {
        await navigator.clipboard.writeText(value);
        if (el("find-query").textContent === value)
          copy.textContent = t("已复制", "Copied");
      } catch {
        const selection = window.getSelection();
        selection?.selectAllChildren(el("find-query"));
        copy.textContent = t("请手动复制", "Copy selected text");
      }
    });
  more.addEventListener("click", () => appendPage(true));
  flush();
  form.hidden = false;
  el("find-example").hidden = false;
}

if (typeof document !== "undefined" && document.getElementById("finder-form"))
  enableFinder();
