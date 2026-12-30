// This self-contained policy runs on the main server, in the React client and
// in the static archive's homepage. Never retain language headers or IDs.
export function languagePolicy() {
  const stored = (cookie) =>
    /(?:^|;\s*)xde-locale=(zh|en)(?:;|$)/.exec(cookie || "")?.[1];
  function prefersChinese(accept, cookie = "") {
    const manual = stored(cookie);
    if (manual) return manual === "zh";
    let best = "",
      weight = 0;
    for (const part of String(accept || "").split(",")) {
      const [name, ...params] = part.trim().split(/\s*;\s*/);
      if (!/^(?:\*|[a-z]{1,8}(?:[-_][a-z0-9]{1,8})*)$/i.test(name)) continue;
      const q = params.find((a) => /^q\s*=/i.test(a));
      const quality = q ? Number(q.split("=")[1]) : 1;
      if (quality > weight && quality <= 1) {
        best = name;
        weight = quality;
      }
    }
    return /^(?:zh|cmn|yue)(?:[-_]|$)/i.test(best);
  }
  function redirect(w, base = "/") {
    const { location, navigator, document } = w;
    if (location.pathname !== base && location.pathname !== base + "index.html")
      return false;
    let cookie;
    try {
      cookie = document.cookie;
    } catch {}
    const preferred = navigator.languages?.[0] || navigator.language || "";
    if (!prefersChinese(preferred, cookie)) return false;
    document.documentElement.dataset.localeRedirect = "1";
    location.replace(base + "zh/" + location.search + location.hash);
    return true;
  }
  function select(target, w, base = "/") {
    const language = target === "zh" ? "zh" : "en";
    // This functional session preference is set only by the language button.
    // /en/ stays explicit when storage is blocked, avoiding a redirect loop.
    const shared = ["xdecocoon.com", "articles.xdecocoon.com"].includes(
      w.location.hostname,
    );
    let saved = false;
    try {
      w.document.cookie =
        "xde-locale=" +
        language +
        "; Path=/; SameSite=Lax" +
        (shared ? "; Domain=xdecocoon.com; Secure" : "");
      saved = stored(w.document.cookie) === language;
    } catch {}
    return base + (language === "zh" ? "zh/" : saved ? "" : "en/");
  }
  return { prefersChinese, redirect, select };
}
