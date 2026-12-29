import { cutoffs, compareRanks, snapshot } from "./rank-compare.mjs";

export function rankingChart(table, lang) {
  const rows = snapshot(table);
  const t = (zh, en) => (lang === "en" ? en : zh);
  const ink = "#102840",
    sub = "#405b75",
    blue = "#026caf",
    green = "#007d75";
  const text = (
    x,
    y,
    size,
    value,
    color = ink,
    weight = 600,
    align = "start",
  ) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${align}">${value}</text>`;
  const rect = (x, y, w, h, c, r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
  const body = cutoffs
    .map((min, i) => {
      const d = compareRanks(rows, 50, min),
        y = 329 + 90 * i;
      const color = min === 1000000 ? green : blue;
      const cells = Array.from({ length: 50 }, (_, k) =>
        rect(
          544 + 17 * k,
          y - 36,
          13,
          44,
          k < d.shared.length ? color : "#d4e2ed",
          3,
        ),
      ).join("");
      return (
        (min === 1000000 ? rect(55, y - 64, 1490, 90, "#e4f6f1", 12) : "") +
        text(
          82,
          y,
          37,
          min ? min.toLocaleString("en-US") : t("不限", "Any"),
          ink,
          550,
        ) +
        text(449, y, 38, d.size, ink, 700, "end") +
        cells +
        text(1460, y + 2, 48, d.shared.length, color, 700, "end") +
        text(1470, y, 26, "/ 50", sub, 500)
      );
    })
    .join("");
  return `<svg width="1600" height="900" viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg" font-family="Arial,Hiragino Sans GB,Heiti SC,sans-serif">
  ${rect(0, 0, 1600, 900, "#fbfdff")}
  ${rect(80, 44, 32, 10, blue, 4)}${rect(80, 62, 20, 10, green, 4)}
  ${text(133, 70, 28, t("X破茧   /   数据研究", "xdeCocoon   /   Research"), blue, 700)}
  ${text(1522, 70, 27, "2026-12-29   ·   UTC+8", sub, 500, "end")}
  ${text(76, 145, 54, t("同一批 935 篇 X 长文，两份前 50 榜单零重合", "935 X Articles. Two top 50 lists. No overlap."), ink, 700)}
  ${text(80, 199, 31, t("按累计收藏和每千次曝光收藏数分别排名，提高曝光门槛后再比较。", "Rank by total bookmarks and by bookmarks per 1,000 views. Then raise the view threshold."), sub, 500)}
  ${text(82, 263, 26, t("最低曝光", "Min. views"), sub)}
  ${text(449, 263, 26, t("样本篇数", "Eligible posts"), sub, 600, "end")}
  ${text(544, 263, 26, t("两榜都有的文章，每格一篇", "Posts on both lists, one block per article"), sub)}
  ${body}
  ${rect(78, 756, 1444, 2, "#c1d5e4")}
  ${text(80, 807, 27, t("样本限于 X破茧收录的长文。门槛越高，50 篇占样本的比例越大。", "Higher thresholds leave fewer eligible posts. A list of 50 then covers a larger share of the pool."), ink, 600)}
  ${text(80, 859, 25, t("来源为 X破茧的公开读数，经 FxEmbed 采样。排名不代表文章质量。", "Selected public posts via FxEmbed. Rankings do not measure quality."), sub, 500)}
  ${text(1524, 859, 26, "articles.xdecocoon.com", blue, 700, "end")}
  </svg>`;
}
