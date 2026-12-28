// Use the validated five-day sample and its public row numbers, never today's feed.
export function dailyLists(rows, size = 10) {
  if (!Number.isInteger(size) || size < 2 || size % 2 || rows.length < size ||
      new Set(rows.map(v=>v.id)).size !== rows.length ||
      rows.some(v=>v.counts.length !== 5 || !v.counts.every(Number.isSafeInteger)))
    throw Error("Need distinct five-day entries and a valid even list size");
  const order = score => rows.toSorted((a,b) => score(b) - score(a) || a.id - b.id);
  const rankings = [1,2,3,4].map(i => {
    const total = order(v=>v.counts[i]).slice(0,size);
    const gain = order(v=>v.counts[i]-v.counts[i-1]).slice(0,size);
    const fixed = total.slice(0,size/2);
    const mix = fixed.concat(gain.filter(v=>!fixed.includes(v))).slice(0,size);
    return {total,gain,mix};
  });
  function summarize(key) {
    const posts=new Set(),writers=new Set();
    const days=rankings.map(r => r[key].map(({id,author}) => {
      const first=!posts.has(id);
      posts.add(id);
      writers.add(author);
      return {id,first};
    }));
    const stayed=days[0].filter(v=>days.every(d=>d.some(x=>x.id===v.id))).length;
    return {days, entries:posts.size, authors:writers.size, stayed};
  }
  const uniqueToGain = col => {
    const from = key => new Set(rankings.flatMap(r=>r[key].map(v=>v[col])));
    const total=from("total");
    return [...from("gain")].filter(v=>!total.has(v)).length;
  };
  return {
    total:summarize("total"), mix:summarize("mix"), gain:summarize("gain"),
    overlap:rankings.map(r=>r.gain.filter(v=>r.total.includes(v)).length),
    gainOnly:uniqueToGain("id"), otherWriters:uniqueToGain("author"),
  };
}
