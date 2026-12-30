import { languagePolicy } from "./home-locale.mjs";

// GitHub Pages serves complete English and Chinese HTML. Only the homepage
// runs this small first-party script, before styles, images, and analytics.
function install(w, base, policy) {
  if (policy.redirect(w, base)) return;
  w.document.addEventListener("click", (e) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.shiftKey
    )
      return;
    const link = e.target.closest?.("a[data-home-locale]");
    const target = link?.dataset.homeLocale;
    if (target !== "zh" && target !== "en") return;
    e.preventDefault();
    const path = policy.select(target, w, base);
    w.location.assign(path + w.location.search + w.location.hash);
  });
}
export function homeScript(site) {
  const base = new URL(site).pathname;
  if (!/^\/(?:[a-zA-Z0-9._-]+\/)*$/.test(base))
    throw Error("Invalid archive prefix");
  return (
    "(" +
    install.toString() +
    ")(window," +
    JSON.stringify(base) +
    ",(" +
    languagePolicy.toString() +
    ")());"
  );
}
