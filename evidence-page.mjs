// Link each observation to the source that measured it. The X Articles
// below are readings for discussion and have a separate citation list.
export function habitEvidence(t, e) {
  const readings = [
    {
      name: "Lally et al. (2010)",
      paper: "How are habits formed? Modelling habit formation in the real world",
      url: "https://onlinelibrary.wiley.com/doi/abs/10.1002/ejsp.674",
      label: t("问卷记录了 84 天，为什么会出现 254 天？", "How can an 84-day study yield a 254-day estimate?"),
      text: t(
        "96 位志愿者选定一个与吃、喝或活动有关的日常行为，在相同情境下重复，并报告做起来有多自然。研究者能给 62 人拟合曲线，其中 39 人拟合较好。他们估算每个人到达各自曲线上限 95% 所需的时间。部分估计超过观察期，所以 254 天是模型外推值。",
        "The 96 volunteers picked a daily eating, drinking or activity behavior and rated how automatically they performed it in a consistent setting. Researchers fitted curves for 62 people, with good fits for 39. They estimated time to 95% of each person’s plateau. A 254-day estimate extends beyond the observation period."
      ),
    },
    {
      name: "Singh et al. (2024)",
      paper: "Time to Form a Habit: A Systematic Review and Meta-Analysis of Health Behaviour Habit Formation and Its Determinants",
      url: "https://www.mdpi.com/2227-9032/12/23/2488",
      label: t("66 天适用于所有习惯吗？", "Does 66 days apply to every habit?"),
      text: t(
        "2024 年一篇系统综述纳入 20 项研究，只有 4 项直接报告了形成习惯所需的时间。综述将 66 天列为 Lally 团队研究的中位数。其他研究的行为和衡量标准不同，仅据此无法给个人规定截止日。",
        "A 2024 review included 20 studies, of which only four directly reported time to habit formation. The review identifies 66 days as the median in Lally’s study. The behaviors and measures varied, so these results give no individual deadline."
      ),
    },
    {
      name: "Woollett & Maguire (2011)",
      paper: "Acquiring “the Knowledge” of London’s Layout Drives Structural Brain Changes",
      url: "https://pubmed.ncbi.nlm.nih.gov/22169537/",
      label: t("伦敦出租车司机的研究又测了什么？", "What did the London taxi study measure?"),
      text: t(
        "研究者跟踪了学习伦敦道路的出租车学员。在取得资格的学员中，他们观察到海马后部灰质体积增加。这是与特定空间学习任务有关的成像结果。把每天打开一篇文章和这样的变化联系起来，还缺直接证据。",
        "Researchers followed trainees learning London’s street layout. In those who qualified, scans showed increased gray matter volume in the posterior hippocampus. The finding concerns a specific spatial learning task. It gives no direct evidence about a daily reading routine."
      ),
    },
  ];
  const setup = `<section class="reading evidence" id="evidence"><h2>${t("三项研究，逐条核对", "Check each claim against the evidence")}</h2>${readings.map(row =>
    `<h3>${e(row.label)}</h3><p>${e(row.text)} <a href="${row.url}" title="${e(row.paper)}">${e(row.name)} ↗</a></p>`
  ).join("")}</section>`;
  return { setup, schema: {
    isBasedOn: readings.map(({paper, url}) => ({"@type":"ScholarlyArticle", name: paper, url})),
  }};
}
